import React, { useState, useEffect, useMemo } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { hasAnyPermission } from '../utils/permissions';
import {
  Search, LayoutDashboard, User, Building2, Layers,
  Users, LayoutTemplate, BarChart3,
  Settings, FileText, LifeBuoy, Server,
  MonitorPlay, BookOpen, BrainCircuit, LayoutList,
  LogOut, ChevronDown, ChevronLeft, Sparkles, Zap, Bell, X, Puzzle, CreditCard, Wallet, Plug,
  Megaphone, Headset, Landmark, ShieldCheck, ShoppingBag
} from 'lucide-react';

const navSections = [
  {
    label: 'PLATFORM',
    items: [
      { to: '/', icon: LayoutDashboard, label: 'Dashboard', color: '#fb923c', bg: 'rgba(251,146,60,0.15)' },
      { to: '/profile', icon: User, label: 'My Profile', color: '#f472b6', bg: 'rgba(244,114,182,0.15)' },
      { to: '/schools', icon: Building2, label: 'Schools', perms: ['tenants.view', 'tenants'], color: '#818cf8', bg: 'rgba(129,140,248,0.15)' },
      { to: '/plans', icon: Layers, label: 'Plans', perms: ['plans.view', 'plans'], color: '#2dd4bf', bg: 'rgba(45,212,191,0.15)' },
      { to: '/plan-addons', icon: Puzzle, label: 'Plan Add-ons', perms: ['plans.view', 'plans'], color: '#fb923c', bg: 'rgba(251,146,60,0.15)' },
      { to: '/team', icon: Users, label: 'Team', perms: ['team.members.manage', 'team'], color: '#f472b6', bg: 'rgba(244,114,182,0.15)' },
      { to: '/roles-permissions', icon: ShieldCheck, label: 'Roles & Permissions', perms: ['team.roles.manage', 'roles.manage', 'settings.roles.manage'], color: '#a855f7', bg: 'rgba(168,85,247,0.15)' },
      { to: '/payments', icon: CreditCard, label: 'Payments', perms: ['billing.payments.view', 'billing'], color: '#4ade80', bg: 'rgba(74,222,128,0.15)' },
      { to: '/license-orders', icon: ShoppingBag, label: 'License Orders', badge: 'GST Ready', perms: ['billing.license_orders.manage', 'billing'], color: '#f59e0b', bg: 'rgba(245,158,11,0.15)' },
      { to: '/templates', icon: LayoutTemplate, label: 'Templates', perms: ['website.templates.manage', 'website'], color: '#c084fc', bg: 'rgba(192,132,252,0.15)' },
      {
        icon: BarChart3, label: 'Reports', color: '#60a5fa', bg: 'rgba(96,165,250,0.15)',
        children: [
          { to: '/reports/schools-usage', label: 'Schools Usage', perms: ['tenants.view', 'tenants'] },
          { to: '/reports/fee-collections', label: 'Fee Collections', perms: ['billing.payments.view', 'billing'] },
          { to: '/reports/login-logs', label: 'Login Logs', perms: ['server', 'settings.audit.view'] },
          { to: '/reports/communications', label: 'Communications', perms: ['comms.reports.view', 'comms'] }
        ]
      },
      {
        icon: Landmark, label: 'Billing & Gateways', color: '#22d3ee', bg: 'rgba(34,211,238,0.15)',
        children: [
          { to: '/payment-gateways', label: 'Payment Gateways', perms: ['billing.gateways.manage', 'billing'] },
          { to: '/comms/wallets', label: 'Wallet Oversight', perms: ['comms.wallets.manage', 'comms'] },
          { to: '/sms-gateways', label: 'SMS Gateways', perms: ['comms.meta_dlt.manage', 'comms'] },
          { to: '/comms/rate-cards', label: 'Rate Cards', perms: ['comms.rates.manage', 'comms'] }
        ]
      },
      { to: '/support', icon: Headset, label: 'Support Tickets', perms: ['support.tickets.view', 'support'], color: '#9333ea', bg: 'rgba(147,51,234,0.15)' },
      {
        icon: Server, label: 'Server & Health', color: '#06b6d4', bg: 'rgba(6,182,212,0.15)',
        children: [
          { to: '/server',           label: 'Live Telemetry & Health', perms: ['server'] },
          { to: '/cron-monitor',     label: 'Cron Monitor', perms: ['server'] },
          { to: '/infrastructure',   label: 'Infrastructure', perms: ['server'] }
        ]
      },
      {
        icon: ShieldCheck, label: 'Audit & Governance', color: '#f87171', bg: 'rgba(248,113,113,0.15)',
        children: [
          { to: '/audit-logs', label: 'Tamper-Proof Audit Logs', perms: ['settings.audit.view', 'server'] },
          { to: '/alerts', label: 'Alerts & Broadcasts', perms: ['comms', 'support'] },
          { to: '/notifications', label: 'Notifications Inbox' }
        ]
      },
      {
        icon: Settings, label: 'Settings', color: '#4ade80', bg: 'rgba(74,222,128,0.15)',
        children: [
          { to: '/settings-center', label: 'Settings Center', perms: ['settings'] },
          { to: '/settings-general', label: 'General', perms: ['settings'] },
          { to: '/settings-appearance', label: 'Appearance', perms: ['settings.branding.manage', 'settings'] },
          { to: '/settings-branding', label: 'App Branding', perms: ['settings.branding.manage', 'settings'] },
          { to: '/settings-registration', label: 'Registration & Security', perms: ['settings'] },
          { to: '/settings-subscriptions', label: 'Subscriptions', perms: ['billing', 'settings'] },
          { to: '/settings-whatsapp', label: 'WhatsApp Gateway', perms: ['comms', 'settings'] },
          { to: '/settings-mail-smtp', label: 'Mail / SMTP', perms: ['settings'] },
          { to: '/settings-telegram', label: 'Telegram Bot', perms: ['comms', 'settings'] }
        ]
      },
      { to: '/api-docs', icon: Plug, label: 'API Docs', perms: ['server', 'settings'], color: '#f87171', bg: 'rgba(248,113,113,0.15)' }
    ]
  },
  {
    label: 'WEBSITE',
    items: [
      { to: '/landing-templates', icon: Megaphone, label: 'Landing Templates', perms: ['website.templates.manage', 'website'], color: '#f472b6', bg: 'rgba(244,114,182,0.15)' }
    ]
  },
  {
    label: 'AI & CONTENT',
    items: [
      {
        icon: BookOpen, label: 'Knowledge Base', color: '#3b82f6', bg: 'rgba(59,130,246,0.15)',
        children: [
          { to: '/knowledge-base/articles', label: 'Articles', perms: ['website', 'support'] },
          { to: '/knowledge-base/categories', label: 'Categories', perms: ['website', 'support'] }
        ]
      },
      {
        icon: BrainCircuit, label: 'AI Management', color: '#22c55e', bg: 'rgba(34,197,94,0.15)',
        children: [
          { to: '/ai-analytics', label: 'Analytics', perms: ['settings', 'server'] },
          { to: '/settings-ai-mgmt', label: 'Configuration', perms: ['settings'] },
          { to: '/content-safety', label: 'Content Safety', perms: ['settings'] },
          { to: '/canvas-designer', label: 'Canvas Designer', perms: ['website'] },
          { to: '/app-distribution', label: 'App Distribution', perms: ['settings'] }
        ]
      },
      { to: '/onboarding-templates', icon: LayoutList, label: 'Onboarding Templates', perms: ['tenants', 'website'], color: '#eab308', bg: 'rgba(234,179,8,0.15)' }
    ]
  },
  {
    label: 'ACCOUNT',
    items: []
  }
];

const NavItem = ({ item, onClose, isOpen, onToggle }) => {
  const location = useLocation();
  const isChildActive = item.children?.some(c => location.pathname === c.to || (c.to !== '/' && location.pathname.startsWith(c.to + '/')));

  if (item.children) {
    return (
      <li className="mb-0.5">
        <button
          type="button"
          onClick={onToggle}
          className={`w-full flex items-center justify-between px-3 py-2 -ml-3 relative transition-all duration-200 border-l-[3px] rounded-r-xl cursor-pointer ` +
            (isChildActive ? 'text-white shadow-xs font-bold' : 'text-slate-300 hover:text-white hover:bg-white/5 border-transparent')
          }
          style={isChildActive ? { backgroundColor: item.bg || 'rgba(255,92,10,0.15)', borderColor: item.color || '#ff5c0a' } : {}}
        >
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 flex items-center justify-center flex-shrink-0 relative z-10 pl-3">
              <item.icon className="w-4 h-4 pointer-events-none transition-colors" style={{ color: isChildActive ? (item.color || '#ff5c0a') : 'inherit', filter: isChildActive ? `drop-shadow(0 0 6px ${item.color || '#ff5c0a'}80)` : 'none' }} />
            </div>
            <span className={`text-[13px] tracking-wide relative z-10 pl-1 ${isChildActive ? 'font-bold text-white' : 'font-medium'}`}>{item.label}</span>
          </div>
          <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isOpen ? 'rotate-180 text-orange-400' : 'text-gray-400'}`} />
        </button>
        {isOpen && (
          <ul className="mt-1.5 mb-2 ml-11 space-y-1 pr-3">
            {item.children.map((child, i) => (
              <li key={i}>
                <NavLink to={child.to} onClick={onClose}
                  className={({ isActive }) =>
                    `flex items-center px-4 py-2 rounded-xl text-[12px] transition-all duration-200 cursor-pointer ` +
                    (isActive 
                      ? 'text-white font-bold bg-gradient-to-r from-orange-500/25 to-orange-500/10 shadow-[inset_0_1px_rgba(255,255,255,0.1)] border-l-2 border-orange-400' 
                      : 'text-gray-400 hover:text-white hover:bg-white/5 font-medium')
                  }
                >
                  {({ isActive }) => (
                    <>
                      <div className={`w-1.5 h-1.5 rounded-full mr-3 transition-colors ${isActive ? 'bg-orange-400 opacity-100' : 'opacity-0'}`} />
                      <span className="tracking-wide relative -left-1">{child.label}</span>
                    </>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
        )}
      </li>
    );
  }

  return (
    <li className="mb-0.5">
      <NavLink to={item.to} end={item.to === '/'} onClick={onClose}
        className={({ isActive }) =>
          `flex items-center gap-3 px-3 py-2 -ml-3 relative transition-all duration-200 border-l-[3px] rounded-r-xl cursor-pointer ` +
          (isActive 
            ? 'text-white shadow-xs font-bold' 
            : 'text-slate-300 hover:text-white hover:bg-white/5 border-transparent')
        }
        style={({ isActive }) => isActive ? { backgroundColor: item.bg || 'rgba(255,92,10,0.15)', borderColor: item.color || '#ff5c0a' } : {}}
      >
        {({ isActive }) => (
          <>
            <div className="w-7 h-7 flex items-center justify-center flex-shrink-0 relative z-10 pl-3">
              <item.icon className="w-4 h-4 pointer-events-none transition-colors" style={{ color: isActive ? (item.color || '#ff5c0a') : 'inherit', filter: isActive ? `drop-shadow(0 0 6px ${item.color || '#ff5c0a'}80)` : 'none' }} />
            </div>
            <span className={`text-[13px] tracking-wide relative z-10 pl-1 ${isActive ? 'font-bold text-white' : 'font-medium'}`}>{item.label}</span>
            {item.badge && (
              <span className="ml-auto mr-1 px-1.5 py-0.5 text-[10px] font-bold rounded-md bg-amber-500/20 text-amber-300 border border-amber-500/30">
                {item.badge}
              </span>
            )}
          </>
        )}
      </NavLink>
    </li>
  );
};

const Sidebar = ({ open, desktopOpen = true, mobileOpen = false, onClose, onToggleDesktop }) => {
  const location = useLocation();
  const [search, setSearch] = useState('');
  const [openSection, setOpenSection] = useState('PLATFORM');
  const [openSubmenu, setOpenSubmenu] = useState(null);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [logoError, setLogoError] = useState(false);

  const [platformInfo, setPlatformInfo] = useState(() => {
    try {
      const u = JSON.parse(localStorage.getItem('user') || localStorage.getItem('superadmin_user') || '{}');
      const savedSchool = localStorage.getItem('schoolName');
      const name = savedSchool || localStorage.getItem('platform_name') || u.organization || u.schoolName || 'ALL CORE SOLUTION';
      const shortName = savedSchool ? (localStorage.getItem('schoolShortName') || 'CAMPUS') : (localStorage.getItem('platform_badge') || 'SAAS');
      const logo = localStorage.getItem('platform_logo') || localStorage.getItem('schoolLogo') || u.logo || u.avatar || '';
      const ownerTitle = u.name || u.fullName || 'Raj Yadav (Super Admin)';
      return { name, shortName, logo, ownerTitle };
    } catch (_) {
      return { name: 'ALL CORE SOLUTION', shortName: 'SAAS', logo: '', ownerTitle: 'SuperAdmin Platform Owner' };
    }
  });

  const getInitials = (name) => {
    if (!name) return 'ACS';
    const clean = name.replace(/[^a-zA-Z0-9\s]/g, '').trim();
    const parts = clean.split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'ACS';
    if (parts.length === 1) return parts[0].slice(0, 3).toUpperCase();
    if (parts.length === 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return (parts[0][0] + parts[1][0] + parts[2][0]).toUpperCase();
  };

  useEffect(() => {
    const handleStorage = () => {
      try {
        const u = JSON.parse(localStorage.getItem('user') || localStorage.getItem('superadmin_user') || '{}');
        const savedSchool = localStorage.getItem('schoolName');
        const name = savedSchool || localStorage.getItem('platform_name') || u.organization || u.schoolName || 'ALL CORE SOLUTION';
        const shortName = savedSchool ? (localStorage.getItem('schoolShortName') || 'CAMPUS') : (localStorage.getItem('platform_badge') || 'SAAS');
        const logo = localStorage.getItem('platform_logo') || localStorage.getItem('schoolLogo') || u.logo || u.avatar || '';
        const ownerTitle = u.name || u.fullName || 'Raj Yadav (Super Admin)';
        setPlatformInfo({ name, shortName, logo, ownerTitle });
      } catch (_) {}
    };
    window.addEventListener('storage', handleStorage);
    window.addEventListener('user_profile_updated', handleStorage);
    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('user_profile_updated', handleStorage);
    };
  }, []);

  useEffect(() => {
    for (const section of navSections) {
      for (const item of section.items) {
        if (item.to && (location.pathname === item.to || (item.to !== '/' && location.pathname.startsWith(item.to + '/')))) {
          setOpenSection(section.label);
          setOpenSubmenu(null);
          return;
        }
        if (item.children && item.children.some(c => location.pathname === c.to || (c.to !== '/' && location.pathname.startsWith(c.to + '/')))) {
          setOpenSection(section.label);
          setOpenSubmenu(item.label);
          return;
        }
      }
    }
  }, [location.pathname]);

  const toggleSection = (label) => {
    setOpenSection(prev => prev === label ? null : label);
  };

  const toggleSubmenu = (label) => {
    setOpenSubmenu(prev => prev === label ? null : label);
  };

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const visibleSections = useMemo(() => {
    const canSee = (item) => {
      if (!item.perms || item.perms.length === 0) return true;
      return hasAnyPermission(user, item.perms);
    };

    return navSections
      .map((section) => {
        if (section.label.toUpperCase() === 'ACCOUNT') return section;
        const filteredItems = section.items
          .map((item) => {
            if (item.children) {
              const children = item.children.filter(canSee);
              return children.length > 0 ? { ...item, children } : null;
            }
            return canSee(item) ? item : null;
          })
          .filter(Boolean);
        return { ...section, items: filteredItems };
      })
      .filter((section) => section.label.toUpperCase() === 'ACCOUNT' || section.items.length > 0);
  }, [user]);

  const flatItems = visibleSections.flatMap(s => s.items).flatMap(item =>
    item.children
      ? item.children.map(c => ({ ...c, icon: item.icon, color: item.color, bg: item.bg }))
      : [item]
  );

  const filteredItems = search
    ? flatItems.filter(item => item.label?.toLowerCase().includes(search.toLowerCase()))
    : null;

  const isMobileVisible = mobileOpen ?? open;

  return (
    <aside
      className={`
        fixed left-0 top-0 h-screen w-64 z-50 flex flex-col overflow-hidden
        transition-transform duration-300 ease-in-out bg-[#131927] border-r border-[#1e2638] shadow-2xl
        ${isMobileVisible ? 'translate-x-0' : '-translate-x-full'}
        ${desktopOpen ? 'lg:translate-x-0' : 'lg:-translate-x-full'}
      `}
    >
      {/* Top glow */}
      <div className="absolute top-0 left-0 right-0 h-px" style={{ background: 'linear-gradient(90deg, transparent, rgba(255,92,10,0.6), transparent)' }} />

      {/* Brand Header */}
      <div className="h-14 flex items-center justify-between px-3.5 flex-shrink-0 border-b border-[#1e2638] bg-[#0f1420]/80 backdrop-blur-sm">
        <NavLink 
          to="/" 
          onClick={onClose}
          className="flex items-center gap-2.5 min-w-0 group cursor-pointer"
          title={`${platformInfo.name} - SuperAdmin Command Center`}
        >
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-amber-500 to-amber-600 text-slate-950 flex items-center justify-center font-black text-xs flex-shrink-0 shadow-md shadow-amber-500/20 ring-1 ring-amber-500/40 group-hover:scale-105 transition-transform overflow-hidden">
            {platformInfo.logo && !logoError ? (
              <img
                src={platformInfo.logo}
                alt={platformInfo.name}
                onError={() => setLogoError(true)}
                className="w-full h-full object-contain p-0.5"
              />
            ) : (
              <span className="font-mono text-slate-950 font-black uppercase">
                {getInitials(platformInfo.name)}
              </span>
            )}
          </div>
          <div className="min-w-0 flex flex-col justify-center">
            <div className="flex items-center gap-1.5">
              <span className="text-white font-black text-[13px] tracking-tight truncate leading-none group-hover:text-amber-400 transition-colors max-w-[135px]" title={platformInfo.name}>
                {platformInfo.name}
              </span>
              <span className="text-[8.5px] font-black px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-400 border border-amber-500/30 leading-none uppercase shrink-0">
                {platformInfo.shortName}
              </span>
            </div>
            <div className="flex items-center gap-1.5 mt-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shrink-0"></span>
              <span className="text-[10px] text-slate-400 font-semibold tracking-wide leading-none truncate max-w-[150px]">
                {platformInfo.ownerTitle} • SuperAdmin
              </span>
            </div>
          </div>
        </NavLink>

        {/* Action Toggle / Close Button */}
        <div className="flex items-center flex-shrink-0 ml-1">
          {/* Close button — mobile */}
          <button 
            onClick={onClose} 
            className="lg:hidden w-7 h-7 flex items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            title="Close Menu"
          >
            <X className="w-4 h-4" />
          </button>
          {/* Collapse button — desktop */}
          <button 
            onClick={onToggleDesktop || onClose} 
            className="hidden lg:flex w-7 h-7 items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            title="Collapse Sidebar"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="px-4 py-3 flex-shrink-0">
        <div className="relative">
          <Search className="absolute left-3 top-2.5 w-3.5 h-3.5 text-gray-400" />
          <input
            type="search"
            name="sidebar_search_menu"
            autoComplete="off"
            placeholder="Search menu..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full text-xs font-semibold text-gray-200 placeholder-gray-500 pl-8 pr-3 py-2 rounded-xl border border-white/10 focus:outline-none focus:border-orange-500/60 focus:ring-1 focus:ring-orange-500/30 transition-all bg-white/[0.04]"
          />
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 min-h-0 px-3 pb-3 overflow-y-auto" style={{ scrollbarWidth: 'none' }}>
        {filteredItems ? (
          <div className="mb-2">
            <p className="px-3 text-[10px] font-semibold text-gray-500 uppercase tracking-widest mb-2">Results</p>
            <ul className="space-y-0.5">
              {filteredItems.length > 0
                ? filteredItems.map((item, i) => item.to && <NavItem key={i} item={item} onClose={onClose} />)
                : <li className="px-3 py-2 text-xs text-gray-500">No results found</li>
              }
            </ul>
          </div>
        ) : (
          visibleSections.map((section, si) => {
            const isSectionOpen = !!search.trim() || openSection === section.label;
            return (
              <div key={si} className="mb-3">
                <button
                  type="button"
                  onClick={() => toggleSection(section.label)}
                  className="w-full flex items-center justify-between px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400/80 hover:text-white transition-colors cursor-pointer group rounded-lg hover:bg-white/5 my-0.5"
                >
                  <span className="flex items-center gap-2">
                    <span className={`w-1.5 h-1.5 rounded-full transition-colors ${isSectionOpen ? 'bg-[#ff5c0a]' : 'bg-slate-600 group-hover:bg-slate-400'}`} />
                    {section.label}
                  </span>
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-300 ${isSectionOpen ? 'rotate-180 text-orange-400' : 'text-slate-500 group-hover:text-slate-300'}`} />
                </button>
                <div className={`grid transition-all duration-300 ease-in-out ${isSectionOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0 overflow-hidden'}`}>
                  <div className="overflow-hidden">
                    {section.label.toUpperCase() === 'ACCOUNT' ? (
                      <ul className="space-y-0.5 pt-1">
                        <li>
                          <button onClick={handleLogout}
                            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-all duration-200 group">
                            <div className="w-7 h-7 rounded-lg flex items-center justify-center group-hover:bg-red-500/20 transition-colors">
                              <LogOut className="w-4 h-4" />
                            </div>
                            <span className="text-xs font-bold">Logout</span>
                          </button>
                        </li>
                      </ul>
                    ) : (
                      <ul className="space-y-0.5 pt-1">
                        {section.items.map((item, i) => (
                          <NavItem 
                            key={i} 
                            item={item} 
                            onClose={onClose} 
                            isOpen={openSubmenu === item.label || !!search.trim()}
                            onToggle={() => toggleSubmenu(item.label)}
                          />
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </nav>

      {/* Developer Branding & Attribution Footer - Fixed Permanently at Bottom */}
      <div className="shrink-0 p-3 border-t border-white/10 bg-[#0f172a] text-center z-10">
        <div className="bg-gradient-to-r from-slate-900/90 via-slate-800/60 to-slate-900/90 rounded-xl p-2.5 border border-white/10 shadow-xs hover:border-[#ff5c0a]/40 transition-colors">
          <p className="text-[11px] font-bold text-slate-300 tracking-wide mb-0.5">
            &copy; 2026 School ERP
          </p>
          <p className="text-[10px] font-medium text-slate-400 leading-tight">
            Developed by <span className="text-white font-bold">RAJ YADAV</span> <span className="bg-gradient-to-r from-orange-400 to-amber-300 bg-clip-text text-transparent font-bold">@ALLCORE SOLUTION</span>
          </p>
        </div>
      </div>

      {/* Bottom glow */}
      <div className="absolute bottom-0 left-0 right-0 h-px" style={{ background: 'linear-gradient(90deg, transparent, rgba(255,92,10,0.4), transparent)' }} />
    </aside>
  );
};

export default Sidebar;
