import axiosInstance from './axios';
import branchLocalDb from './branchLocalDb';

const resolveBranchPortalUrl = (b) => {
  if (b.domain && !b.domain.includes('schoolerp.com') && (b.domain.startsWith('http://') || b.domain.startsWith('https://'))) {
    return b.domain;
  }
  const isProduction = typeof window !== 'undefined' && !['localhost', '127.0.0.1'].includes(window.location.hostname);
  const adminBase = isProduction
    ? (import.meta.env.VITE_ADMIN_URL || 'https://sms-frontend-by-raj-school-erp.onrender.com')
    : (import.meta.env.VITE_ADMIN_URL || 'http://localhost:5173');
  const branchId = b._id || b.id || b.code || b.branchCode || '';
  const branchName = b.name || b.branchName || 'School Campus';
  return `${adminBase.replace(/\/+$/, '')}/dashboard?schoolId=${encodeURIComponent(branchId)}&schoolName=${encodeURIComponent(branchName)}`;
};

const normalizeBranch = (b, index = 0) => {
  const students = Number(b.students) || 0;
  const staff = Number(b.staff) || 0;
  const classes = Number(b.classes) || 0;
  const attendance = b.attendance || '0%';
  const collectedRaw = Number(b.collectedRaw) || 0;
  const collected = b.collected ? String(b.collected).replace(/Ã[^0-9A-Za-z\s,.]+/g, '₹') : (collectedRaw > 0 ? ('₹' + collectedRaw.toLocaleString('en-IN')) : '₹0');

  return {
    id: b.id || b._id || `br_${index + 1}`,
    _id: b._id || b.id || `br_${index + 1}`,
    name: b.name || b.branchName || 'Campus Branch',
    code: b.code || b.branchCode || `BR-0${index + 1}`,
    email: b.email || b.contactEmail || 'admin@branch.edu',
    phone: b.phone || b.contactPhone || '+91 98765 00000',
    address: b.address || 'Central City Campus',
    principal: b.principal || b.principalName || 'Principal',
    plan: b.plan || b.subscriptionPlan || 'Basic Plan',
    students,
    staff,
    classes,
    attendance,
    collected,
    collectedRaw,
    rows: b.rows || '0',
    reg: b.reg || (b.createdAt ? new Date(b.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'),
    sub: b.sub || '',
    renews: b.renews || '—',
    status: b.status || (b.isActive === false ? 'Inactive' : 'Active'),
    domain: resolveBranchPortalUrl(b)
  };
};

export const branchAdminService = {
  // Dashboard & Schools Aggregates from Central MongoDB
  getDashboardStats: async () => {
    try {
      const res = await axiosInstance.get('/branches/dashboard-stats');
      if (res.data && res.data.success) {
        return res.data;
      }
    } catch (_) {}
    return { success: true, data: branchLocalDb.getDashboardStats ? branchLocalDb.getDashboardStats() : {} };
  },
  
  // Branches list from Central MongoDB
  getBranches: async () => {
    try {
      const res = await axiosInstance.get('/branches');
      if (res.data && res.data.success && Array.isArray(res.data.data) && res.data.data.length > 0) {
        const normalized = res.data.data.map(normalizeBranch);
        branchLocalDb.saveBranches(normalized);
        return { success: true, data: normalized };
      }
    } catch (_) {}
    
    const local = branchLocalDb.getBranches();
    return { success: true, data: local.map(normalizeBranch) };
  },

  // Create branch in Central MongoDB
  createBranch: async (branchData) => {
    try {
      const code = branchData.code || branchData.branchCode || `BR-${Math.floor(100 + Math.random() * 900)}`;
      const payload = {
        branchName: branchData.name || branchData.branchName,
        branchCode: code,
        address: branchData.address || 'Campus Address',
        contactEmail: branchData.email || branchData.contactEmail,
        contactPhone: branchData.phone || branchData.contactPhone,
        principalName: branchData.principal || branchData.principalName,
        subscriptionPlan: branchData.plan?.includes('Enterprise') ? 'Enterprise' : (branchData.plan?.includes('Pro') ? 'Pro' : 'Basic'),
        status: branchData.status || 'Active',
        students: Number(branchData.students) || 500,
        staff: Number(branchData.staff) || 35,
        attendance: branchData.attendance || '95%',
        collected: branchData.collected || '₹0.00'
      };
      const res = await axiosInstance.post('/branches', payload);

      if (res.data && res.data.success) {
        const normalized = normalizeBranch(res.data.data);
        branchLocalDb.addBranch(normalized);
        return { success: true, data: normalized };
      }
    } catch (e) {
      console.warn('API branch create notice:', e.message);
    }

    const created = branchLocalDb.addBranch(branchData);
    return { success: true, data: created };
  },

  // Update branch in Central MongoDB
  updateBranch: async (id, updates) => {
    try {
      const payload = {
        ...(updates.name && { branchName: updates.name }),
        ...(updates.code && { branchCode: updates.code }),
        ...(updates.address && { address: updates.address }),
        ...(updates.email && { contactEmail: updates.email }),
        ...(updates.phone && { contactPhone: updates.phone }),
        ...(updates.principal && { principalName: updates.principal }),
        ...(updates.status && { status: updates.status }),
        ...(updates.students !== undefined && { students: Number(updates.students) }),
        ...(updates.staff !== undefined && { staff: Number(updates.staff) }),
        ...(updates.attendance && { attendance: updates.attendance }),
        ...(updates.collected && { collected: updates.collected }),
        ...(updates.plan && { subscriptionPlan: updates.plan.includes('Enterprise') ? 'Enterprise' : (updates.plan.includes('Pro') ? 'Pro' : 'Basic') })
      };
      const res = await axiosInstance.put(`/branches/${id}`, payload);
      if (res.data && res.data.success) {
        branchLocalDb.updateBranch(id, updates);
        return res.data;
      }
    } catch (e) {
      console.warn('API branch update notice:', e.message);
    }
    const updated = branchLocalDb.updateBranch(id, updates);
    return { success: true, data: updated };
  },

  // Delete branch in Central MongoDB
  deleteBranch: async (id) => {
    try {
      await axiosInstance.delete(`/branches/${id}`);
    } catch (e) {
      console.warn('API branch delete notice:', e.message);
    }
    branchLocalDb.deleteBranch(id);
    return { success: true };
  },

  // Payments
  getPayments: async () => {
    try {
      const res = await axiosInstance.get('/all-transactions');
      if (res.data?.success && Array.isArray(res.data.data) && res.data.data.length > 0) {
        return res.data;
      }
    } catch (_) {}
    return { success: true, data: branchLocalDb.getPayments() };
  },

  // Templates from Central MongoDB
  getTemplates: async () => {
    try {
      const res = await axiosInstance.get('/branches/templates');
      if (res.data?.success && Array.isArray(res.data.data) && res.data.data.length > 0) {
        return res.data;
      }
    } catch (_) {}
    return { success: true, data: branchLocalDb.getTemplates() };
  },

  // Collections from Central MongoDB
  getCollections: async () => {
    try {
      const res = await axiosInstance.get('/branches/collections');
      if (res.data?.success && Array.isArray(res.data.data) && res.data.data.length > 0) {
        return res.data;
      }
    } catch (_) {}
    return { success: true, data: branchLocalDb.getCollections() };
  },

  // Finances (P&L: Revenue vs Expenses) from Central MongoDB
  getFinances: async () => {
    try {
      const res = await axiosInstance.get('/branches/finances');
      if (res.data?.success && res.data.data) {
        return res.data;
      }
    } catch (_) {}
    return { success: false };
  },

  // Attendance Trends from Central MongoDB
  getAttendanceTrends: async () => {
    try {
      const res = await axiosInstance.get('/branches/attendance-trends');
      if (res.data?.success && res.data.data) {
        return res.data;
      }
    } catch (_) {}
    return { success: false };
  },

  // Communications / Circulars from Central MongoDB
  getCommunications: async () => {
    try {
      const res = await axiosInstance.get('/branches/communications');
      if (res.data?.success && Array.isArray(res.data.data) && res.data.data.length > 0) {
        return res.data;
      }
    } catch (_) {}
    return { success: true, data: [] };
  },

  // Login Logs from Central MongoDB
  getLoginLogs: async () => {
    try {
      const res = await axiosInstance.get('/branches/login-logs');
      if (res.data?.success && Array.isArray(res.data.data) && res.data.data.length > 0) {
        return res.data;
      }
    } catch (_) {}
    return { success: true, data: branchLocalDb.getLoginLogs() };
  },

  // Roles & Permissions (Central Backend with Local Storage Fallback)
  getRoles: async () => {
    try {
      const res = await axiosInstance.get('/roles?scope=branch');
      if (res.data?.success && Array.isArray(res.data.data) && res.data.data.length > 0) {
        branchLocalDb.saveRoles(res.data.data);
        return { success: true, data: res.data.data };
      }
    } catch (_) {}
    return { success: true, data: branchLocalDb.getRoles() };
  },

  createRole: async (roleData) => {
    try {
      const res = await axiosInstance.post('/roles', { ...roleData, scope: 'branch' });
      if (res.data?.success && res.data.data) {
        const created = res.data.data;
        const local = branchLocalDb.getRoles();
        branchLocalDb.saveRoles([...local, created]);
        return { success: true, data: created };
      }
    } catch (e) {
      console.warn('API role creation fallback to local DB:', e.message);
    }
    const createdLocal = branchLocalDb.createRole(roleData);
    return { success: true, data: createdLocal };
  },

  updateRole: async (id, updates) => {
    try {
      const res = await axiosInstance.put(`/roles/${id}`, updates);
      if (res.data?.success && res.data.data) {
        branchLocalDb.updateRole(id, res.data.data);
        return { success: true, data: res.data.data };
      }
    } catch (e) {
      console.warn('API role update fallback to local DB:', e.message);
    }
    const updatedLocal = branchLocalDb.updateRole(id, updates);
    return { success: true, data: updatedLocal };
  },

  deleteRole: async (id) => {
    try {
      await axiosInstance.delete(`/roles/${id}`);
    } catch (e) {
      console.warn('API role delete fallback to local DB:', e.message);
    }
    branchLocalDb.deleteRole(id);
    return { success: true };
  },

  // Role Users / HQ Staff
  getRoleUsers: async (roleId = null) => {
    try {
      const res = await axiosInstance.get(roleId ? `/roles/users?role=${roleId}` : '/roles/users');
      if (res.data?.success && Array.isArray(res.data.data) && res.data.data.length > 0) {
        branchLocalDb.saveRoleUsers(res.data.data);
        return { success: true, data: res.data.data };
      }
    } catch (_) {}
    const users = branchLocalDb.getRoleUsers();
    const filtered = roleId ? users.filter(u => u.roleId === roleId || u.role?._id === roleId) : users;
    return { success: true, data: filtered };
  },

  addRoleUser: async (userData) => {
    try {
      const res = await axiosInstance.post('/roles/users', userData);
      if (res.data?.success && res.data.data) {
        const created = res.data.data;
        const local = branchLocalDb.getRoleUsers();
        branchLocalDb.saveRoleUsers([created, ...local]);
        return { success: true, data: created };
      }
    } catch (e) {
      console.warn('API user create fallback to local DB:', e.message);
    }
    const createdLocal = branchLocalDb.createRoleUser(userData);
    return { success: true, data: createdLocal };
  },

  updateRoleUser: async (id, updates) => {
    try {
      const res = await axiosInstance.put(`/roles/users/${id}`, updates);
      if (res.data?.success && res.data.data) {
        branchLocalDb.updateRoleUser(id, res.data.data);
        return { success: true, data: res.data.data };
      }
    } catch (e) {
      console.warn('API user update fallback to local DB:', e.message);
    }
    const updatedLocal = branchLocalDb.updateRoleUser(id, updates);
    return { success: true, data: updatedLocal };
  },

  deleteRoleUser: async (id) => {
    try {
      await axiosInstance.delete(`/roles/users/${id}`);
    } catch (e) {
      console.warn('API user delete fallback to local DB:', e.message);
    }
    branchLocalDb.deleteRoleUser(id);
    return { success: true };
  }
};

export default branchAdminService;
