import React, { useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { clearAllAuthCaches } from '../utils/permissions';

const Logout = () => {
  useEffect(() => {
    clearAllAuthCaches([
      'active_school_id',
      'sms_school_roles_cache',
      'sms_school_role_users_cache',
      'school_erp_custom_name',
      'school_erp_user_avatar',
      'superadmin_user_avatar',
      'user_avatar',
      'accountant_user_avatar',
      'school_erp_profile_docs',
      'schoolInfo',
      'schoolLogo',
      'schoolShortName'
    ]);
    try { sessionStorage.clear(); } catch (_) {}

    // Hard refresh into login
    setTimeout(() => {
      window.location.href = '/login';
    }, 400);
  }, []);

  return (
    <div className="flex h-[80vh] items-center justify-center bg-transparent flex-col gap-4">
      <Loader2 className="w-10 h-10 animate-spin text-indigo-600" />
      <p className="text-slate-600 font-semibold uppercase tracking-widest text-sm">Signing out securely...</p>
    </div>
  );
};

export default Logout;
