import { useCallback, useEffect, useRef } from 'react';
import { emitPermissionSyncBroadcast } from '../utils/permissions';

/**
 * Fetches live user + role + permissions from GET /auth/me and updates local/session storage
 * without stale authorization state.
 */
export async function syncUserPermissionsFromServer(
  apiClient,
  {
    userKey = 'user',
    tokenKey = 'token',
    mirrorToSession = true,
    onUserUpdated = null
  } = {}
) {
  if (!apiClient || typeof window === 'undefined') return null;

  const token = window.sessionStorage?.getItem(tokenKey) || window.localStorage?.getItem(tokenKey);
  if (!token || token.startsWith('demo-') || token.startsWith('demo_')) {
    return null;
  }

  try {
    const res = await apiClient.get('/auth/me');
    const serverUser = res?.data?.data || res?.data?.user || res?.data;
    if (!res?.data?.success || !serverUser || typeof serverUser !== 'object') {
      return null;
    }

    let existing = {};
    try {
      const raw = window.sessionStorage?.getItem(userKey) || window.localStorage?.getItem(userKey);
      if (raw) existing = JSON.parse(raw) || {};
    } catch { /* ignore */ }

    const roleName = typeof serverUser.role === 'object'
      ? (serverUser.role?.name || serverUser.roleName || existing.roleName)
      : (serverUser.roleName || serverUser.role || existing.role);

    const permissions = Array.isArray(serverUser.permissions)
      ? serverUser.permissions
      : (Array.isArray(serverUser.role?.permissions) ? serverUser.role.permissions : []);

    const scope = serverUser.roleScope || serverUser.scope || serverUser.role?.scope || existing.scope;

    const merged = {
      ...existing,
      ...serverUser,
      role: typeof existing.role === 'string' && typeof serverUser.role === 'object'
        ? (roleName || existing.role)
        : (serverUser.role || existing.role),
      roleName,
      roleDetails: serverUser.roleDetails || (typeof serverUser.role === 'object' ? serverUser.role : existing.roleDetails),
      scope,
      roleScope: scope,
      permissions
    };

    const serialized = JSON.stringify(merged);
    let prevSerialized = null;
    try { prevSerialized = window.localStorage?.getItem(userKey); } catch { /* ignore */ }
    if (prevSerialized === serialized) {
      return existing;
    }

    try { window.localStorage?.setItem(userKey, serialized); } catch { /* ignore */ }
    if (mirrorToSession) {
      try { window.sessionStorage?.setItem(userKey, serialized); } catch { /* ignore */ }
    }

    if (typeof onUserUpdated === 'function') {
      onUserUpdated(merged);
    }
    window.dispatchEvent(new CustomEvent('permissions_updated', { detail: { user: merged, source: 'server_me' } }));
    return merged;
  } catch (err) {
    if (err?.response?.status === 401) {
      return null;
    }
    return null;
  }
}

export function usePermissionSync(
  apiClient,
  {
    userKey = 'user',
    tokenKey = 'token',
    mirrorToSession = true,
    onUserUpdated = null,
    pollIntervalMs = 30000
  } = {}
) {
  const lastSyncRef = useRef(0);
  const onUpdateRef = useRef(onUserUpdated);
  onUpdateRef.current = onUserUpdated;

  const runSync = useCallback(async (force = false) => {
    const now = Date.now();
    if (!force && now - lastSyncRef.current < 4000) return null;
    lastSyncRef.current = now;
    return syncUserPermissionsFromServer(apiClient, {
      userKey,
      tokenKey,
      mirrorToSession,
      onUserUpdated: onUpdateRef.current
    });
  }, [apiClient, userKey, tokenKey, mirrorToSession]);

  useEffect(() => {
    runSync(true);

    const handleVisibilityOrFocus = () => {
      if (typeof document === 'undefined' || !document.hidden) {
        runSync(false);
      }
    };

    const handleStorage = (e) => {
      if (e.key === 'erp_rbac_version' || e.key === userKey) {
        runSync(true);
      }
    };

    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);
    window.addEventListener('storage', handleStorage);

    let channel = null;
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        channel = new BroadcastChannel('erp_rbac_sync');
        channel.onmessage = () => runSync(true);
      }
    } catch { /* ignore */ }

    const timer = pollIntervalMs > 0
      ? window.setInterval(() => runSync(false), pollIntervalMs)
      : null;

    return () => {
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
      window.removeEventListener('storage', handleStorage);
      if (channel) channel.close();
      if (timer) window.clearInterval(timer);
    };
  }, [runSync, pollIntervalMs, userKey]);

  return { refreshPermissions: () => runSync(true), broadcastUpdate: emitPermissionSyncBroadcast };
}
