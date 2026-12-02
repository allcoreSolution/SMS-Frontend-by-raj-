import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Layout from './components/Layout';
import Login from './pages/Login';
import ForgotPassword from './pages/ForgotPassword';
import { AuthProvider, useAuth } from './context/AuthContext';
import PermissionGuard from './components/PermissionGuard';
import ScrollToTop from './components/ScrollToTop';
import { LanguageProvider } from './i18n/LanguageContext';
// Core Pages
import Dashboard from './pages/Dashboard';
import MyProfile from './pages/MyProfile';
import Notifications from './pages/Notifications';
import Reports from './pages/reports/Reports';

// Platform - Schools
import Schools from './pages/schools/Schools';
import AddSchool from './pages/schools/AddSchool';
import SchoolDetail from './pages/schools/SchoolDetail';
import SchoolAnalytics from './pages/schools/SchoolAnalytics';
import SchoolBackups from './pages/schools/SchoolBackups';
import SchoolDataExplorer from './pages/schools/SchoolDataExplorer';
import SchoolBillingProfile from './pages/schools/SchoolBillingProfile';
import SchoolSettingsEdit from './pages/schools/SchoolSettingsEdit';
import SchoolsReport from './pages/platform/SchoolsReport';
import AttendanceReport from './pages/platform/AttendanceReport';
import OnboardingTemplates from './pages/platform/OnboardingTemplates';
import NewOnboardingTemplate from './pages/platform/NewOnboardingTemplate';

// Platform - Billing
import Plans from './pages/plans/Plans';
import PlanAddons from './pages/plans/PlanAddons';
import Payments from './pages/payments/Payments';
import LicenseOrders from './pages/platform/LicenseOrders';
import PaymentGateways from './pages/billing/PaymentGateways';
import WalletOversight from './pages/comms/WalletOversight';
import RateCards from './pages/comms/RateCards';
import MetaDltConfig from './pages/comms/MetaDltConfig';
import CommsRates from './pages/billing/CommsRates';
import SMSGateways from './pages/billing/SMSGateways';
import SMSReport from './pages/billing/SMSReport';

// Platform - Team & Support
import Team from './pages/team/Team';
import RolesPermissions from './pages/admin/RolesPermissions';
import SupportTickets from './pages/SupportTickets';

// Platform - Reports & Settings
import LoginLogs from './pages/reports/LoginLogs';
import SchoolsUsage from './pages/reports/SchoolsUsage';
import FeeCollections from './pages/reports/FeeCollections';
import AttendanceTrends from './pages/reports/AttendanceTrends';
import EngagementAudit from './pages/reports/EngagementAudit';
import Communications from './pages/reports/Communications';

import SettingsCenter from './pages/settings/SettingsCenter';
import AppearanceSettings from './pages/settings/AppearanceSettings';
import AppBrandingSettings from './pages/settings/AppBrandingSettings';
import AcademicWordingSettings from './pages/settings/AcademicWordingSettings';
import DashboardThemesSettings from './pages/settings/DashboardThemesSettings';
import GeneralSettings from './pages/settings/GeneralSettings';
import RegistrationSettings from './pages/settings/RegistrationSettings';
import SubscriptionsSettings from './pages/settings/SubscriptionsSettings';
import AppDistributionSettings from './pages/settings/AppDistributionSettings';
import PaymentSettingsPage from './pages/settings/PaymentSettingsPage';
import PaymentGatewaysSettings from './pages/settings/PaymentGatewaysSettings';
import WhatsAppGatewaySettings from './pages/settings/WhatsAppGatewaySettings';
import SmsGatewaysSettings from './pages/settings/SmsGatewaysSettings';
import MailSmtpSettings from './pages/settings/MailSmtpSettings';
import PushNotificationsSettings from './pages/settings/PushNotificationsSettings';
import TelegramBotSettings from './pages/settings/TelegramBotSettings';
import NotificationTypesSettings from './pages/settings/NotificationTypesSettings';
import MetaDltConfigSettings from './pages/settings/MetaDltConfigSettings';
import CommsWalletSettings from './pages/settings/CommsWalletSettings';
import MenuBuilderSettings from './pages/settings/MenuBuilderSettings';
import AiManagementSettings from './pages/settings/AiManagementSettings';
import FaceVectorsSettings from './pages/settings/FaceVectorsSettings';
import ApiDocumentationSettings from './pages/settings/ApiDocumentationSettings';
import ServerHealthSettings from './pages/settings/ServerHealthSettings';
import SettingsPayments from './pages/settings/SettingsPayments';
import SettingsSms from './pages/settings/SettingsSms';
import SettingsNotifications from './pages/settings/SettingsNotifications';
import LoginPageDesignsSettings from './pages/settings/LoginPageDesignsSettings';
import ApiDocs from './pages/ApiDocs';
import Templates from './pages/Templates';

// Website
import LandingPage from './pages/website/LandingPage';
import LandingTemplates from './pages/website/LandingTemplates';
import WebsitePages from './pages/website/WebsitePages';
import WebsiteMenu from './pages/website/WebsiteMenu';
import Sitemap from './pages/website/Sitemap';
import VisualBuilder from './pages/website/VisualBuilder';
import FullTemplates from './pages/website/FullTemplates';
import PreviewSite from './pages/website/PreviewSite';

// Content & AI
import BlogPosts from './pages/content/BlogPosts';
import BlogCategories from './pages/content/BlogCategories';
import KnowledgeBase from './pages/content/KnowledgeBase';
import CanvasDesigner from './pages/content/CanvasDesigner';
import AIAnalytics from './pages/content/AIAnalytics';
import FaceVectors from './pages/content/FaceVectors';
import ContentSafety from './pages/content/ContentSafety';
import AppDistribution from './pages/content/AppDistribution';

// Server
import ServerHealth from './pages/server/ServerHealth';
import SoftwareUpdates from './pages/server/SoftwareUpdates';
import BackupCenter from './pages/server/BackupCenter';
import StorageCenter from './pages/server/StorageCenter';
import CronMonitor from './pages/server/CronMonitor';
import Infrastructure from './pages/server/Infrastructure';
import ServerSettings from './pages/server/ServerSettings';

// Admin
import MasterMenus from './pages/admin/MasterMenus';
import AlertsNotifications from './pages/admin/AlertsNotifications';
import LoginReport from './pages/admin/LoginReport';
import EngagementReport from './pages/admin/EngagementReport';
import ThemeEngine from './pages/admin/ThemeEngine';
import AuditLogs from './pages/admin/AuditLogs';

const NotFound = () => (
  <div className="flex flex-col items-center justify-center h-96 text-center">
    <div className="text-6xl mb-4">🔍</div>
    <h2 className="text-2xl font-bold text-gray-700 mb-2">Page Not Found</h2>
    <p className="text-gray-400 text-sm">The page you're looking for doesn't exist.</p>
  </div>
);

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  componentDidCatch(error, errorInfo) {
    console.error("SuperAdmin ErrorBoundary caught:", error, errorInfo);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 text-white text-center">
          <div className="w-16 h-16 rounded-2xl bg-orange-500/20 text-orange-400 flex items-center justify-center mb-4">
            <span className="text-3xl font-black">!</span>
          </div>
          <h2 className="text-xl font-black mb-2">Something went wrong</h2>
          <p className="text-slate-400 text-sm max-w-md mb-6">{this.state.error?.message || 'An unexpected runtime error occurred.'}</p>
          <button 
            onClick={() => { localStorage.clear(); sessionStorage.clear(); window.location.href = '/login'; }}
            className="px-5 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs uppercase tracking-wider cursor-pointer"
          >
            Clear Cache & Go to Login
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

const ProtectedRoute = ({ children }) => {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
};

function AppRoutes() {
  const { user } = useAuth();
  const location = useLocation();

  React.useEffect(() => {
    document.title = "SuperAdmin Platform | ALL CORE SOLUTION";
  }, [location.pathname]);

  const guard = (perms, element) => (
    <PermissionGuard user={user} permissions={perms} homePath="/">
      {element}
    </PermissionGuard>
  );

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/*" element={
        <ProtectedRoute>
          <Layout>
            <Routes>
              {/* Core */}
              <Route path="/" element={<Dashboard />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/profile" element={<MyProfile />} />
              <Route path="/notifications" element={<Notifications />} />

              {/* Schools — add before :id to avoid conflict */}
              <Route path="/schools" element={guard(['tenants.view', 'tenants'], <Schools />)} />
              <Route path="/schools/add" element={guard(['tenants.create', 'tenants'], <AddSchool />)} />
              <Route path="/schools/create" element={guard(['tenants.create', 'tenants'], <AddSchool />)} />
              <Route path="/schools/:id/analytics" element={guard(['tenants.view', 'tenants'], <SchoolAnalytics />)} />
              <Route path="/schools/:id/backups" element={guard(['tenants.edit', 'tenants'], <SchoolBackups />)} />
              <Route path="/schools/:id/explorer" element={guard(['tenants.view', 'tenants'], <SchoolDataExplorer />)} />
              <Route path="/schools/:id/billing-profile" element={guard(['billing', 'tenants.view'], <SchoolBillingProfile />)} />
              <Route path="/schools/:id/edit" element={guard(['tenants.edit', 'tenants'], <SchoolSettingsEdit />)} />
              <Route path="/schools/:id" element={guard(['tenants.view', 'tenants'], <SchoolDetail />)} />
              <Route path="/schools-report" element={guard(['tenants.view', 'tenants'], <SchoolsReport />)} />
              <Route path="/attendance-report" element={guard(['tenants.view', 'reports'], <AttendanceReport />)} />
              <Route path="/onboarding-templates" element={guard(['tenants', 'website'], <OnboardingTemplates />)} />
              <Route path="/onboarding-templates/new" element={guard(['tenants.create', 'website'], <NewOnboardingTemplate />)} />

              {/* Billing */}
              <Route path="/plans" element={guard(['plans.view', 'plans'], <Plans />)} />
              <Route path="/plan-addons" element={guard(['plans.view', 'plans'], <PlanAddons />)} />
              <Route path="/payments" element={guard(['billing.payments.view', 'billing'], <Payments />)} />
              <Route path="/license-orders" element={guard(['billing.license_orders.manage', 'billing'], <LicenseOrders />)} />
              <Route path="/purchase-enquiries" element={guard(['billing.license_orders.manage', 'billing'], <LicenseOrders />)} />
              <Route path="/payment-gateways" element={guard(['billing.gateways.manage', 'billing'], <PaymentGateways />)} />
              <Route path="/comms/wallets" element={guard(['comms.wallets.manage', 'comms'], <WalletOversight />)} />
              <Route path="/comms/rate-cards" element={guard(['comms.rates.manage', 'comms'], <RateCards />)} />
              <Route path="/comms/meta-dlt" element={guard(['comms.meta_dlt.manage', 'comms'], <MetaDltConfig />)} />
              <Route path="/comms-rates" element={guard(['comms.rates.manage', 'comms'], <CommsRates />)} />
              <Route path="/sms-gateways" element={guard(['comms.meta_dlt.manage', 'comms'], <SMSGateways />)} />
              <Route path="/sms-report" element={guard(['comms.reports.view', 'comms'], <SMSReport />)} />

              {/* Team & Support */}
              <Route path="/team" element={guard(['team.members.manage', 'team'], <Team />)} />
              <Route path="/roles-permissions" element={guard(['team.roles.manage', 'roles.manage', 'settings.roles.manage'], <RolesPermissions />)} />
              <Route path="/roles" element={<Navigate to="/roles-permissions" replace />} />
              <Route path="/support" element={guard(['support.tickets.view', 'support'], <SupportTickets />)} />

              {/* Reports & Settings */}
              <Route path="/reports" element={guard(['reports', 'tenants.view', 'billing.payments.view'], <Reports />)} />
              <Route path="/blog" element={<Navigate to="/blog/posts" replace />} />
              <Route path="/comms-wallet" element={<Navigate to="/comms/wallets" replace />} />
              <Route path="/settings-menu-builder" element={guard(['settings'], <MenuBuilderSettings />)} />
              <Route path="/reports/login-logs" element={guard(['server', 'settings.audit.view'], <LoginLogs />)} />
              <Route path="/reports/schools-usage" element={guard(['tenants.view', 'tenants'], <SchoolsUsage />)} />
              <Route path="/reports/fee-collections" element={guard(['billing.payments.view', 'billing'], <FeeCollections />)} />
              <Route path="/reports/attendance-trends" element={guard(['tenants.view', 'reports'], <AttendanceTrends />)} />
              <Route path="/reports/engagement-audit" element={guard(['settings.audit.view', 'reports'], <EngagementAudit />)} />
              <Route path="/reports/communications" element={guard(['comms.reports.view', 'comms'], <Communications />)} />
              <Route path="/settings-center" element={guard(['settings'], <SettingsCenter />)} />
              <Route path="/settings" element={<Navigate to="/settings-center" replace />} />
              <Route path="/settings-general" element={guard(['settings'], <GeneralSettings />)} />
              <Route path="/settings-menu" element={guard(['settings'], <MenuBuilderSettings />)} />
              <Route path="/menu-builder" element={guard(['settings'], <MenuBuilderSettings />)} />
              <Route path="/settings-payments" element={guard(['billing.gateways.manage', 'settings'], <PaymentGatewaysSettings />)} />
              <Route path="/settings-sms" element={guard(['comms', 'settings'], <SmsGatewaysSettings />)} />
              <Route path="/settings-notifications" element={guard(['settings'], <NotificationTypesSettings />)} />
              <Route path="/settings-login-designs" element={guard(['settings.branding.manage', 'settings'], <LoginPageDesignsSettings />)} />

              <Route path="/settings-appearance" element={guard(['settings.branding.manage', 'settings'], <AppearanceSettings />)} />
              <Route path="/theme" element={guard(['settings.branding.manage', 'settings'], <AppearanceSettings />)} />
              <Route path="/appearance" element={guard(['settings.branding.manage', 'settings'], <AppearanceSettings />)} />
              <Route path="/settings-branding" element={guard(['settings.branding.manage', 'settings'], <AppBrandingSettings />)} />
              <Route path="/settings-terminology" element={guard(['settings'], <AcademicWordingSettings />)} />
              <Route path="/settings-dashboard-themes" element={guard(['settings.branding.manage', 'settings'], <DashboardThemesSettings />)} />

              <Route path="/settings-registration" element={guard(['settings'], <RegistrationSettings />)} />
              <Route path="/settings-subscriptions" element={guard(['billing', 'settings'], <SubscriptionsSettings />)} />
              <Route path="/settings-app-distribution" element={guard(['settings'], <AppDistributionSettings />)} />
              <Route path="/settings-payment-settings" element={guard(['billing', 'settings'], <PaymentSettingsPage />)} />

              <Route path="/settings-payment-gateways" element={guard(['billing.gateways.manage', 'settings'], <PaymentGatewaysSettings />)} />
              <Route path="/gateways" element={guard(['billing.gateways.manage', 'settings'], <PaymentGatewaysSettings />)} />
              <Route path="/payment-gateways" element={guard(['billing.gateways.manage', 'billing'], <PaymentGatewaysSettings />)} />
              <Route path="/settings-whatsapp" element={guard(['comms', 'settings'], <WhatsAppGatewaySettings />)} />
              <Route path="/settings-sms-gateways" element={guard(['comms', 'settings'], <SmsGatewaysSettings />)} />
              <Route path="/sms-gateways" element={guard(['comms', 'settings'], <SmsGatewaysSettings />)} />
              <Route path="/settings-mail-smtp" element={guard(['settings'], <MailSmtpSettings />)} />
              <Route path="/settings-push-notif" element={guard(['settings'], <PushNotificationsSettings />)} />

              <Route path="/settings-telegram" element={guard(['comms', 'settings'], <TelegramBotSettings />)} />
              <Route path="/settings-notif-types" element={guard(['settings'], <NotificationTypesSettings />)} />
              <Route path="/notification-types" element={guard(['settings'], <NotificationTypesSettings />)} />
              <Route path="/settings-meta-dlt" element={guard(['comms.meta_dlt.manage', 'comms'], <MetaDltConfigSettings />)} />
              <Route path="/settings-comms-wallet" element={guard(['comms.wallets.manage', 'comms'], <CommsWalletSettings />)} />
              <Route path="/settings-comms-wallet/overview" element={<Navigate to="/settings-comms-wallet" replace />} />
              <Route path="/settings-comms-wallet/rate-cards" element={<Navigate to="/comms/rate-cards" replace />} />
              <Route path="/settings-comms-wallet/meta-dlt" element={<Navigate to="/settings-meta-dlt" replace />} />

              <Route path="/settings-ai-mgmt" element={guard(['settings'], <AiManagementSettings />)} />
              <Route path="/settings-face-vectors" element={guard(['settings'], <FaceVectorsSettings />)} />
              <Route path="/face-vectors" element={guard(['settings'], <FaceVectorsSettings />)} />
              <Route path="/settings-api-docs" element={guard(['server', 'settings'], <ApiDocumentationSettings />)} />
              <Route path="/settings-server-health" element={guard(['server'], <ServerHealthSettings />)} />

              <Route path="/api-docs" element={guard(['server', 'settings'], <ApiDocs />)} />
              <Route path="/templates" element={guard(['website.templates.manage', 'website'], <Templates />)} />
              <Route path="/templates/designer" element={guard(['website.templates.manage', 'website'], <CanvasDesigner />)} />
              <Route path="/templates/:id/edit" element={guard(['website.templates.manage', 'website'], <CanvasDesigner />)} />

              {/* Website */}
              <Route path="/landing-page" element={guard(['website'], <LandingPage />)} />
              <Route path="/landing-templates" element={guard(['website.templates.manage', 'website'], <LandingTemplates />)} />
              <Route path="/landing-page/templates" element={guard(['website.templates.manage', 'website'], <LandingTemplates />)} />
              <Route path="/landing-page/templates/:id/edit" element={guard(['website.templates.manage', 'website'], <LandingTemplates />)} />
              <Route path="/landing-page/templates/create" element={guard(['website.templates.manage', 'website'], <LandingTemplates />)} />
              <Route path="/website-pages" element={guard(['website.pages.manage', 'website'], <WebsitePages />)} />
              <Route path="/website-menu" element={guard(['website'], <WebsiteMenu />)} />
              <Route path="/sitemap" element={guard(['website'], <Sitemap />)} />
              <Route path="/landing-page/visual-builder" element={guard(['website.builder.manage', 'website'], <VisualBuilder />)} />
              <Route path="/landing-page/full-templates" element={guard(['website.templates.manage', 'website'], <FullTemplates />)} />
              <Route path="/landing-page/school-templates" element={<Navigate to="/landing-templates" replace />} />
              <Route path="/landing-page/preview" element={guard(['website'], <PreviewSite />)} />

              {/* Content & AI */}
              <Route path="/blog/posts" element={guard(['website', 'support'], <BlogPosts />)} />
              <Route path="/blog/categories" element={guard(['website', 'support'], <BlogCategories />)} />
              <Route path="/knowledge-base" element={guard(['website', 'support'], <KnowledgeBase />)} />
              <Route path="/knowledge-base/articles" element={guard(['website', 'support'], <KnowledgeBase />)} />
              <Route path="/knowledge-base/categories" element={guard(['website', 'support'], <KnowledgeBase />)} />
              <Route path="/canvas-designer" element={guard(['website'], <CanvasDesigner />)} />
              <Route path="/ai-analytics" element={guard(['settings', 'server'], <AIAnalytics />)} />
              <Route path="/content-safety" element={guard(['settings'], <ContentSafety />)} />
              <Route path="/app-distribution" element={guard(['settings'], <AppDistribution />)} />

              {/* Server */}
              <Route path="/server" element={guard(['server'], <ServerHealth />)} />
              <Route path="/software-updates" element={guard(['server'], <SoftwareUpdates />)} />
              <Route path="/backup-center" element={guard(['server'], <BackupCenter />)} />
              <Route path="/storage-center" element={guard(['server'], <StorageCenter />)} />
              <Route path="/server-settings" element={guard(['server', 'settings'], <ServerSettings />)} />
              <Route path="/cron-monitor" element={guard(['server'], <CronMonitor />)} />
              <Route path="/infrastructure" element={guard(['server'], <Infrastructure />)} />

              {/* Admin */}
              <Route path="/master-menus" element={guard(['settings'], <MasterMenus />)} />
              <Route path="/alerts" element={guard(['comms', 'support'], <AlertsNotifications />)} />
              <Route path="/audit-logs" element={guard(['settings.audit.view', 'server'], <AuditLogs />)} />
              <Route path="/login-report" element={guard(['server', 'settings.audit.view'], <LoginReport />)} />
              <Route path="/engagement-report" element={guard(['settings.audit.view', 'reports'], <EngagementReport />)} />
              <Route path="/theme-engine" element={guard(['settings.branding.manage', 'settings'], <ThemeEngine />)} />

              <Route path="*" element={<NotFound />} />
            </Routes>
          </Layout>
        </ProtectedRoute>
      } />
    </Routes>
  );
}

function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <BrowserRouter basename={import.meta.env.BASE_URL}>
          <ScrollToTop />
          <ErrorBoundary>
            <AppRoutes />
          </ErrorBoundary>
        </BrowserRouter>
      </AuthProvider>
    </LanguageProvider>
  );
}

export default App;
