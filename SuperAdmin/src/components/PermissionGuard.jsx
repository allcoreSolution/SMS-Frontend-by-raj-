import React, { useEffect, useState } from 'react';
import Unauthorized403 from './Unauthorized403';
import {
  getActiveUser,
  getUserRoleName,
  hasAllPermissions,
  hasAnyPermission,
  hasPermission,
  isFullAdmin
} from '../utils/permissions';

export default function PermissionGuard({
  user = null,
  module = null,
  action = null,
  permissions = null,
  requireAll = false,
  roles = null,
  loading = false,
  inline = false,
  fallback = undefined,
  homePath = '/',
  children
}) {
  const [, setSyncTick] = useState(0);

  useEffect(() => {
    const bump = () => setSyncTick((t) => t + 1);
    window.addEventListener('permissions_updated', bump);
    window.addEventListener('storage', bump);
    return () => {
      window.removeEventListener('permissions_updated', bump);
      window.removeEventListener('storage', bump);
    };
  }, []);

  if (loading) {
    if (inline) return null;
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
      </div>
    );
  }

  const activeUser = getActiveUser(user);
  if (!activeUser) {
    return inline ? null : (fallback !== undefined ? fallback : <Unauthorized403 homePath={homePath} message="Your session is unavailable or expired. Please sign in again." />);
  }

  let allowed = true;

  // Optional explicit roles filter (strictly skipped for Admin/SuperAdmin if full admin)
  if (Array.isArray(roles) && roles.length > 0 && !isFullAdmin(activeUser)) {
    const roleLower = getUserRoleName(activeUser).toLowerCase();
    allowed = roles.map((r) => String(r).toLowerCase()).includes(roleLower);
  }

  if (allowed && module) {
    allowed = hasPermission(activeUser, module, action);
  }

  if (allowed && permissions) {
    const permList = Array.isArray(permissions) ? permissions : [permissions];
    allowed = requireAll
      ? hasAllPermissions(activeUser, permList)
      : hasAnyPermission(activeUser, permList);
  }

  if (allowed) {
    return <>{children}</>;
  }

  if (inline) {
    return fallback !== undefined ? fallback : null;
  }

  if (fallback !== undefined) {
    return fallback;
  }

  const reqLabel = module
    ? (action ? `${module}.${action}` : module)
    : permissions;

  return <Unauthorized403 requiredPermission={reqLabel} homePath={homePath} />;
}
