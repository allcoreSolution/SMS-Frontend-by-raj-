// Canonical RBAC & Permission Engine (aligned with backend utils/permissionUtils.js)

export const ACTION_SYNONYMS = {
  view: ['view', 'read', 'list', 'get', 'due', 'logs', 'profile', 'reports', 'live', 'coverage', 'manage', 'entry', 'collect', 'assign', 'submit'],
  read: ['view', 'read', 'list', 'get', 'due', 'logs', 'profile', 'reports', 'coverage', 'manage', 'entry', 'collect', 'assign', 'submit'],
  create: ['create', 'add', 'submit', 'upload', 'register', 'assign', 'entry', 'collect', 'manage', 'schedule'],
  add: ['create', 'add', 'submit', 'upload', 'register', 'entry', 'collect', 'manage'],
  edit: ['edit', 'update', 'manage', 'setup', 'entry', 'collect', 'assign', 'status', 'remarks', 'reply'],
  update: ['edit', 'update', 'manage', 'setup', 'entry', 'collect', 'assign', 'status', 'remarks', 'reply'],
  delete: ['delete', 'remove', 'revert', 'exit', 'manage', 'close'],
  remove: ['delete', 'remove', 'revert', 'exit', 'manage', 'close'],
  manage: ['manage', 'edit', 'update', 'setup', 'entry', 'collect', 'assign', 'config'],
  approve: ['approve', 'approvals', 'review', 'manage', 'status'],
  export: ['export', 'download', 'print', 'reports', 'challans', 'admit_cards', 'report_cards', 'manage']
};

export const LEGACY_PERMISSION_MAP = {
  manage_finance: ['fees', 'accounts'],
  manage_roles: ['settings.roles', 'team.roles', 'roles'],
  view_students: ['students.view', 'students.read', 'students.list.view'],
  create_students: ['students.create', 'students.admission.create'],
  update_students: ['students.edit', 'students.profile.edit'],
  delete_students: ['students.delete', 'students.exit.manage'],
  view_staff: ['hr.view', 'hr.read', 'hr.staff.manage'],
  create_staff: ['hr.create', 'hr.staff.manage'],
  update_staff: ['hr.edit', 'hr.staff.manage'],
  delete_staff: ['hr.delete', 'hr.staff.manage'],
  send_whatsapp: ['communication', 'comms.meta_dlt.manage'],
  manage_whatsapp: ['communication', 'comms']
};

let panelStorageConfig = {
  userKeys: ['user', 'superadmin_user', 'sa_user', 'branch_admin_user', 'accountant_user'],
  tokenKeys: ['token', 'superadmin_token', 'branch_admin_token', 'accountant_token']
};

export function configurePanelAuthStorage({ userKeys, tokenKeys } = {}) {
  if (Array.isArray(userKeys) && userKeys.length > 0) {
    panelStorageConfig.userKeys = userKeys;
  }
  if (Array.isArray(tokenKeys) && tokenKeys.length > 0) {
    panelStorageConfig.tokenKeys = tokenKeys;
  }
}

export function getActiveUser(customUser = null) {
  if (customUser && typeof customUser === 'object') return customUser;
  if (typeof window === 'undefined') return null;

  for (const key of panelStorageConfig.userKeys) {
    try {
      const raw = window.sessionStorage?.getItem(key) || window.localStorage?.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch {
      // Ignore malformed storage entries
    }
  }
  return null;
}

export function getUserRoleName(user) {
  if (!user) return '';
  if (typeof user.role === 'object' && user.role !== null) {
    return String(user.role.name || user.roleName || '').trim();
  }
  return String(user.roleName || user.role || '').trim();
}

export function getUserScope(user) {
  if (!user) return '';
  if (typeof user.role === 'object' && user.role !== null && user.role.scope) {
    return String(user.role.scope).trim().toLowerCase();
  }
  return String(user.roleScope || user.scope || '').trim().toLowerCase();
}

export function normalizePermissions(user) {
  if (!user) return [];
  const raw = Array.isArray(user.permissions)
    ? user.permissions
    : (Array.isArray(user.role?.permissions) ? user.role.permissions : []);
  return raw
    .map((p) => String(p || '').trim().toLowerCase())
    .filter(Boolean);
}

/**
 * True ONLY for explicit platform-level SuperAdmin accounts.
 * Never checks username substring to avoid privilege escalation.
 */
export function isGlobalSuperAdmin(user) {
  if (!user) return false;
  const roleName = getUserRoleName(user).toLowerCase();
  const scope = getUserScope(user);
  const perms = normalizePermissions(user);
  const email = String(user.email || '').toLowerCase();

  if (roleName === 'superadmin' || roleName === 'super admin') return true;
  if (email === 'ryadavy498@gmail.com') return true;
  if (scope === 'superadmin' && (perms.includes('*') || perms.includes('all'))) return true;
  return false;
}

/**
 * True ONLY for Admin / Branch Admin / SuperAdmin or roles explicitly granted '*' / 'all'.
 * Empty permissions for Co-Admin, Staff, Teacher, Accountant, or custom roles return FALSE.
 */
export function isFullAdmin(user) {
  if (!user) return false;
  if (isGlobalSuperAdmin(user)) return true;
  const roleName = getUserRoleName(user).toLowerCase();
  const perms = normalizePermissions(user);
  if (perms.includes('*') || perms.includes('all')) return true;
  if (roleName === 'admin' || roleName === 'branchadmin' || roleName === 'branch admin') return true;
  return false;
}

export function hasPermission(user, moduleOrSlug, action = null) {
  const targetUser = user || getActiveUser();
  if (!targetUser || !moduleOrSlug) return false;
  if (isFullAdmin(targetUser)) return true;

  const perms = normalizePermissions(targetUser);
  if (perms.length === 0) return false;

  const target = String(moduleOrSlug).trim().toLowerCase();

  if (action) {
    const cleanMod = target.split('.')[0];
    const cleanAct = String(action).trim().toLowerCase();
    const actSynonyms = ACTION_SYNONYMS[cleanAct] || [cleanAct];

    if (
      perms.includes(cleanMod) ||
      perms.includes(`${cleanMod}.*`) ||
      perms.includes(`${cleanMod}.${cleanAct}`) ||
      perms.includes(`${cleanMod}.manage`)
    ) {
      return true;
    }

    if (target.includes('.')) {
      if (perms.includes(target) || perms.includes(`${target}.*`)) return true;
      for (const syn of actSynonyms) {
        if (perms.includes(`${target}.${syn}`)) return true;
        if (perms.includes(`${cleanMod}.${syn}`)) return true;
      }
      if ((cleanMod === 'fees' || cleanMod === 'accounts') && perms.includes('manage_finance')) {
        return true;
      }
      if ((cleanMod === 'roles' || cleanMod === 'settings') && perms.includes('manage_roles')) {
        return true;
      }
      return false;
    }

    if ((cleanMod === 'fees' || cleanMod === 'accounts') && perms.includes('manage_finance')) {
      return true;
    }
    if ((cleanMod === 'roles' || cleanMod === 'settings') && perms.includes('manage_roles')) {
      return true;
    }

    return perms.some((p) => {
      if (!p.startsWith(`${cleanMod}.`)) return false;
      const parts = p.split('.');
      const suffix = parts[parts.length - 1];
      const middle = parts.length > 2 ? parts[1] : '';
      return actSynonyms.includes(suffix) || actSynonyms.includes(middle);
    });
  }

  if (perms.includes(target)) return true;

  if (LEGACY_PERMISSION_MAP[target]) {
    if (LEGACY_PERMISSION_MAP[target].some((mapped) => hasPermission(targetUser, mapped))) {
      return true;
    }
  }

  if ((target.startsWith('fees.') || target === 'fees' || target.startsWith('accounts.') || target === 'accounts') && perms.includes('manage_finance')) {
    return true;
  }
  if (target.includes('roles') && perms.includes('manage_roles')) {
    return true;
  }

  if (target.includes('.')) {
    const parts = target.split('.');
    const mod = parts[0];
    if (perms.includes(mod) || perms.includes(`${mod}.*`)) return true;
    const lastSeg = parts[parts.length - 1];
    if (['view', 'read', 'create', 'add', 'edit', 'update', 'delete', 'remove', 'export'].includes(lastSeg)) {
      if (perms.includes(`${mod}.${lastSeg}`)) return true;
    }
    return false;
  }

  return perms.some((p) => p === target || p.startsWith(`${target}.`));
}

export function hasAnyPermission(user, requiredList = []) {
  const targetUser = user || getActiveUser();
  if (!targetUser) return false;
  if (isFullAdmin(targetUser)) return true;
  if (!Array.isArray(requiredList) || requiredList.length === 0) return true;
  return requiredList.some((perm) => (
    Array.isArray(perm) ? hasPermission(targetUser, perm[0], perm[1]) : hasPermission(targetUser, perm)
  ));
}

export function hasAllPermissions(user, requiredList = []) {
  const targetUser = user || getActiveUser();
  if (!targetUser) return false;
  if (isFullAdmin(targetUser)) return true;
  if (!Array.isArray(requiredList) || requiredList.length === 0) return true;
  return requiredList.every((perm) => (
    Array.isArray(perm) ? hasPermission(targetUser, perm[0], perm[1]) : hasPermission(targetUser, perm)
  ));
}

export function emitPermissionSyncBroadcast(detail = {}) {
  if (typeof window === 'undefined') return;
  try {
    window.dispatchEvent(new CustomEvent('permissions_updated', { detail }));
  } catch { /* ignore */ }
  try {
    window.localStorage?.setItem('erp_rbac_version', String(Date.now()));
  } catch { /* ignore */ }
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      const channel = new BroadcastChannel('erp_rbac_sync');
      channel.postMessage({ type: 'RBAC_UPDATED', timestamp: Date.now(), ...detail });
      channel.close();
    }
  } catch { /* ignore */ }
}

export function clearAllAuthCaches(extraKeys = []) {
  if (typeof window === 'undefined') return;
  const allKeys = new Set([
    ...panelStorageConfig.userKeys,
    ...panelStorageConfig.tokenKeys,
    'is_impersonated',
    'school_info',
    'schoolId',
    'schoolName',
    ...extraKeys
  ]);
  for (const key of allKeys) {
    try { window.localStorage?.removeItem(key); } catch { /* ignore */ }
    try { window.sessionStorage?.removeItem(key); } catch { /* ignore */ }
  }
}
