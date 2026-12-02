import React from 'react';
import { ShieldAlert, ArrowLeft, Home, Lock } from 'lucide-react';
import { getActiveUser, getUserRoleName } from '../utils/permissions';

export default function Unauthorized403({
  title = 'Access Restricted (403)',
  message = 'Your current role does not have permission to view or perform actions in this module.',
  requiredPermission = null,
  homePath = '/',
  onBack = null
}) {
  const user = getActiveUser();
  const roleName = getUserRoleName(user) || 'Restricted User';

  const handleGoHome = () => {
    if (typeof window !== 'undefined') {
      window.location.href = homePath;
    }
  };

  const handleGoBack = () => {
    if (typeof onBack === 'function') {
      onBack();
      return;
    }
    if (typeof window !== 'undefined' && window.history.length > 1) {
      window.history.back();
    } else {
      handleGoHome();
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center p-6">
      <div className="max-w-lg w-full bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-900/40 rounded-3xl shadow-xl p-8 text-center">
        <div className="mx-auto w-16 h-16 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800/50 flex items-center justify-center text-rose-600 mb-5">
          <ShieldAlert className="w-8 h-8" />
        </div>

        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300 mb-3">
          <Lock className="w-3.5 h-3.5" /> HTTP 403 Forbidden
        </span>

        <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
          {title}
        </h1>

        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-5">
          {message}
        </p>

        <div className="bg-slate-50 dark:bg-slate-800/70 rounded-2xl p-4 mb-6 text-left border border-slate-200/70 dark:border-slate-700/60 space-y-1.5 text-xs">
          <div className="flex justify-between gap-2">
            <span className="text-slate-500 font-medium">Assigned Role:</span>
            <span className="font-bold text-slate-800 dark:text-slate-200">{roleName}</span>
          </div>
          {requiredPermission && (
            <div className="flex justify-between gap-2">
              <span className="text-slate-500 font-medium">Required Permission:</span>
              <code className="font-mono font-semibold text-rose-600 dark:text-rose-400">
                {Array.isArray(requiredPermission) ? requiredPermission.join(' or ') : requiredPermission}
              </code>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={handleGoBack}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Go Back
          </button>
          <button
            type="button"
            onClick={handleGoHome}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-sm transition-colors"
          >
            <Home className="w-4 h-4" />
            Return to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
}
