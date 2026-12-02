import React, { createContext, useContext, useState } from 'react';
import axiosInstance from '../api/axios';
import {
  clearAllAuthCaches,
  configurePanelAuthStorage,
  hasAllPermissions,
  hasAnyPermission,
  hasPermission as checkPermission
} from '../utils/permissions';
import { usePermissionSync } from '../hooks/usePermissionSync';

configurePanelAuthStorage({
  userKeys: ['sa_user', 'superadmin_user'],
  tokenKeys: ['superadmin_token']
});

const AuthContext = createContext(null);

const getUserFromStorage = () => {
  try {
    const token = sessionStorage.getItem('superadmin_token') || localStorage.getItem('superadmin_token');
    const saved = sessionStorage.getItem('sa_user') || localStorage.getItem('sa_user') || sessionStorage.getItem('superadmin_user') || localStorage.getItem('superadmin_user');
    if (!token || !saved) return null;
    const parsed = typeof saved === 'string' ? JSON.parse(saved) : saved;
    if (parsed) {
      const storedAvatar = sessionStorage.getItem('superadmin_user_avatar') || localStorage.getItem('superadmin_user_avatar');
      if (storedAvatar && !parsed.avatar) {
        parsed.avatar = storedAvatar;
      }
      if (!sessionStorage.getItem('superadmin_token')) {
        try {
          sessionStorage.setItem('superadmin_token', token);
          sessionStorage.setItem('sa_user', JSON.stringify(parsed));
        } catch (_) {}
      }
      return parsed;
    }
  } catch (e) {
    console.warn('Failed to parse user from storage:', e);
  }
  return null;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(getUserFromStorage);

  const { refreshPermissions } = usePermissionSync(axiosInstance, {
    userKey: 'sa_user',
    tokenKey: 'superadmin_token',
    mirrorToSession: true,
    onUserUpdated: (freshUser) => setUser(freshUser)
  });

  const login = async (email, password) => {
    try {
      clearAllAuthCaches(['superadmin_cached_roles', 'superadmin_cached_role_users']);
      const response = await axiosInstance.post('/auth/login', {
        email,
        username: email,
        password,
      });

      if (response.data && response.data.success) {
        const authData = response.data.data || response.data;
        const token = authData.token;
        if (!token) return false;

        const roleName = typeof authData.role === 'object'
          ? (authData.role?.name || authData.roleName || 'SuperAdmin')
          : (authData.roleName || authData.role || 'SuperAdmin');
        const permissions = Array.isArray(authData.permissions)
          ? authData.permissions
          : (Array.isArray(authData.role?.permissions) ? authData.role.permissions : []);
        const scope = authData.roleScope || authData.scope || authData.role?.scope || 'superadmin';

        const storedAvatar = localStorage.getItem('superadmin_user_avatar') || '';
        const userData = {
          id: authData._id || authData.id,
          _id: authData._id || authData.id,
          name: authData.username || authData.name || 'Super Admin',
          username: authData.username || authData.name,
          email: authData.email || email,
          role: roleName,
          roleName,
          roleDetails: authData.roleDetails || (typeof authData.role === 'object' ? authData.role : null),
          scope,
          roleScope: scope,
          permissions,
          avatar: (authData.avatar && authData.avatar.length < 50000 ? authData.avatar : '') || storedAvatar || '',
        };

        const safeAuthData = { ...authData, ...userData };
        if (safeAuthData.photo && safeAuthData.photo.length > 50000) {
          safeAuthData.photo = '';
        }
        if (safeAuthData.avatar && safeAuthData.avatar.length > 50000) {
          safeAuthData.avatar = '';
        }

        try {
          sessionStorage.setItem('sa_user', JSON.stringify(userData));
          sessionStorage.setItem('superadmin_token', token);
          sessionStorage.setItem('superadmin_user', JSON.stringify(safeAuthData));
          localStorage.setItem('sa_user', JSON.stringify(userData));
          localStorage.setItem('superadmin_token', token);
          localStorage.setItem('superadmin_user', JSON.stringify(safeAuthData));
        } catch (e) {
          console.warn('Storage setItem notice:', e);
        }

        setUser(userData);
        return true;
      }
      return false;
    } catch (err) {
      console.warn('SuperAdmin Login failed:', err?.response?.data?.message || err?.message);
      throw err;
    }
  };

  const loginDemo = (customUser = {}) => {
    clearAllAuthCaches();
    const demoUser = {
      id: 'superadmin_master_root_id',
      name: 'Raj Yadav (Super Admin)',
      email: 'ryadavy498@gmail.com',
      role: 'SuperAdmin',
      roleName: 'SuperAdmin',
      scope: 'superadmin',
      permissions: ['all'],
      avatar: '',
      ...customUser,
    };
    try {
      sessionStorage.setItem('sa_user', JSON.stringify(demoUser));
      sessionStorage.setItem('superadmin_token', 'demo-superadmin-token-authenticated');
      localStorage.setItem('sa_user', JSON.stringify(demoUser));
      localStorage.setItem('superadmin_token', 'demo-superadmin-token-authenticated');
    } catch (_) {}
    setUser(demoUser);
    return true;
  };

  const logout = () => {
    clearAllAuthCaches(['superadmin_user_avatar', 'superadmin_cached_roles', 'superadmin_cached_role_users']);
    setUser(null);
  };

  const updateUser = (data) => {
    setUser((prev) => {
      const updatedUser = { ...(prev || {}), ...data };
      if (data?.avatar !== undefined) {
        if (data.avatar) {
          localStorage.setItem('superadmin_user_avatar', data.avatar);
        } else {
          localStorage.removeItem('superadmin_user_avatar');
        }
      }
      try {
        localStorage.setItem('sa_user', JSON.stringify(updatedUser));
        sessionStorage.setItem('sa_user', JSON.stringify(updatedUser));
      } catch (e) {
        console.warn('Failed to update sa_user in localStorage', e);
      }
      return updatedUser;
    });
  };

  const isAuthenticated = () => {
    return !!(user || sessionStorage.getItem('superadmin_token') || localStorage.getItem('superadmin_token'));
  };

  return (
    <AuthContext.Provider value={{
      user,
      login,
      loginDemo,
      logout,
      updateUser,
      isAuthenticated,
      refreshPermissions,
      hasPermission: (mod, act) => checkPermission(user, mod, act),
      hasAnyPermission: (list) => hasAnyPermission(user, list),
      hasAllPermissions: (list) => hasAllPermissions(user, list)
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
