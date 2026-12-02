import React from 'react';
import { BrowserRouter, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import MyLoans from './pages/MyLoans';
import ManageLiveClasses from './pages/ManageLiveClasses';
import LiveClassSettings from './pages/LiveClassSettings';
import Complaints from './pages/Complaints';
import ApplyLeave from './pages/ApplyLeave';
import HealthRecords from './pages/HealthRecords';
import MyTimetable from './pages/MyTimetable';
import StudentList from './pages/StudentList';
import StudentAttendance from './pages/StudentAttendance';
import ManageOnlineExams from './pages/ManageOnlineExams';
import QuestionBank from './pages/QuestionBank';
import ManageOfflineExams from './pages/ManageOfflineExams';
import EnterMarks from './pages/EnterMarks';
import UploadMarksheet from './pages/UploadMarksheet';
import GenerateMarksheet from './pages/GenerateMarksheet';
import AdmitCards from './pages/AdmitCards';
import Classwork from './pages/Classwork';
import Assignments from './pages/Assignments';
import Certificates from './pages/Certificates';
import AppsCenter from './pages/AppsCenter';
import PTM from './pages/PTM';
import LessonPlanner from './pages/LessonPlanner';
import OSMModule from './pages/OSMModule';
import Assessment from './pages/Assessment';
import LeadManagement from './pages/LeadManagement';
import Surveys from './pages/Surveys';
import Messages from './pages/Messages';
import HolisticProgress from './pages/HolisticProgress';
import Settings from './pages/Settings';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { LanguageProvider } from './context/LanguageContext';
import { SidebarProvider, useSidebar } from './context/SidebarContext';
import ProtectedRoute from './components/ProtectedRoute';
import PermissionGuard from './components/PermissionGuard';
import Login from './pages/Login';
import MobileBottomNav from './components/MobileBottomNav';
import axiosInstance from './api/axios';
import { configurePanelAuthStorage } from './utils/permissions';
import { usePermissionSync } from './hooks/usePermissionSync';

configurePanelAuthStorage({
  userKeys: ['user'],
  tokenKeys: ['token']
});

const G = ({ permissions, module = null, action = null, children }) => (
  <Layout>
    <PermissionGuard permissions={permissions} module={module} action={action} homePath="/">
      {children}
    </PermissionGuard>
  </Layout>
);

const Layout = ({ children }) => {
  const { currentTheme } = useTheme();
  const { isSidebarOpen, closeSidebar } = useSidebar();
  const location = useLocation();

  // Auto-close sidebar on mobile route change
  React.useEffect(() => {
    if (window.innerWidth < 1024) {
      closeSidebar();
    }
  }, [location.pathname]);

  // Live RBAC & permission sync from backend (/auth/me + focus + BroadcastChannel)
  usePermissionSync(axiosInstance, {
    userKey: 'user',
    tokenKey: 'token',
    mirrorToSession: true,
    onUserUpdated: () => window.dispatchEvent(new Event('user_profile_updated'))
  });

  return (
    <div className={`flex w-screen h-screen overflow-hidden relative ${currentTheme}`}>
      {/* Mobile Backdrop Overlay */}
      {isSidebarOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black/50 z-40 backdrop-blur-xs transition-opacity duration-300"
          onClick={closeSidebar}
        />
      )}
      <Sidebar />
      <div className="flex-1 flex flex-col h-screen overflow-hidden min-w-0 w-full relative">
        <Header />
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-[#f9fafb] theme-app-bg flex flex-col justify-between pb-20 lg:pb-0 min-w-0 w-full">
          <div className="flex-1">
            {children}
          </div>
          {/* Main Portal Bottom Footer */}
          <footer className="mt-auto shrink-0 py-3 px-4 border-t border-gray-200/80 bg-white/80 backdrop-blur-xs text-center w-full">
            <p className="text-[12px] font-bold text-gray-700 tracking-wide mb-0.5">
              &copy; 2026 School ERP
            </p>
            <p className="text-[11px] font-medium text-gray-500">
              Developed by <span className="text-gray-900 font-bold">RAJ YADAV</span> <span className="bg-gradient-to-r from-orange-500 to-amber-500 bg-clip-text text-transparent font-bold">@ALLCORE SOLUTION</span>
            </p>
          </footer>
        </main>

        {/* Native Mobile Bottom Navigation Bar (Hidden on Desktop, Active on Mobile/APK) */}
        <MobileBottomNav />
      </div>
    </div>
  );
};

class TeacherErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  componentDidCatch(error, info) {
    console.error('Teacher Panel ErrorBoundary:', error, info);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center">
          <h2 className="text-xl font-bold text-slate-900 mb-2">Portal Recovering Session</h2>
          <p className="text-sm text-slate-500 max-w-md mb-5">
            {this.state.error?.message || 'An unexpected error occurred while loading the portal.'}
          </p>
          <button
            type="button"
            onClick={() => {
              try { localStorage.clear(); sessionStorage.clear(); } catch (_) {}
              window.location.href = '/login';
            }}
            className="px-5 py-2.5 rounded-xl bg-[#ff5c0a] hover:bg-orange-600 text-white font-bold text-xs uppercase tracking-wider cursor-pointer"
          >
            Reset Session & Go to Login
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function App() {
  return (
    <TeacherErrorBoundary>
    <ThemeProvider>
      <LanguageProvider>
        <SidebarProvider>
          <BrowserRouter basename={import.meta.env.BASE_URL}>
            <Routes>
              <Route path="/login" element={<Login />} />
              
              <Route element={<ProtectedRoute />}>
                <Route path="/" element={<Layout><Dashboard /></Layout>} />
                <Route path="/index.html" element={<Navigate to="/" replace />} />
                <Route path="/teacher/index.html" element={<Navigate to="/" replace />} />
                <Route path="/teacher" element={<Navigate to="/" replace />} />
                <Route path="/dashboard" element={<Navigate to="/" replace />} />
                <Route path="/home" element={<Navigate to="/" replace />} />
                <Route path="/my-profile" element={<Layout><Profile /></Layout>} />
                <Route path="/settings" element={<Layout><Settings /></Layout>} />
                <Route path="/loans" element={<Layout><MyLoans /></Layout>} />
                <Route path="/live/manage" element={<G permissions={['academics', 'online_exams', 'academics.timetable.manage']}><ManageLiveClasses /></G>} />
                <Route path="/live/settings" element={<G permissions={['academics', 'online_exams', 'settings']}><LiveClassSettings /></G>} />
                <Route path="/complaints" element={<Layout><Complaints /></Layout>} />
                <Route path="/leave" element={<Layout><ApplyLeave /></Layout>} />
                <Route path="/health" element={<Layout><HealthRecords /></Layout>} />
                <Route path="/timetable" element={<Layout><MyTimetable /></Layout>} />
                <Route path="/students" element={<G permissions={['students.list.view', 'students']}><StudentList /></G>} />
                <Route path="/student-attendance" element={<G permissions={['students.attendance.manage', 'attendance']}><StudentAttendance /></G>} />
                <Route path="/online-exams" element={<G permissions={['online_exams.manage', 'online_exams']}><ManageOnlineExams /></G>} />
                <Route path="/question-bank" element={<G permissions={['online_exams.question_bank.manage', 'online_exams']}><QuestionBank /></G>} />
                <Route path="/offline-exams" element={<G permissions={['exams.datesheet.manage', 'exams.marks.entry', 'exams']}><ManageOfflineExams /></G>} />
                <Route path="/enter-marks" element={<G permissions={['exams.marks.entry', 'exams']}><EnterMarks /></G>} />
                <Route path="/upload-marksheet" element={<G permissions={['exams.report_cards.manage', 'exams']}><UploadMarksheet /></G>} />
                <Route path="/generate-marksheet" element={<G permissions={['exams.report_cards.manage', 'exams']}><GenerateMarksheet /></G>} />
                <Route path="/admit-cards" element={<G permissions={['exams.admit_cards.manage', 'exams']}><AdmitCards /></G>} />
                <Route path="/classwork" element={<G permissions={['academics', 'lesson_plan']}><Classwork /></G>} />
                <Route path="/assignments" element={<G permissions={['academics', 'lesson_plan']}><Assignments /></G>} />
                <Route path="/certificates" element={<G permissions={['students', 'certificates']}><Certificates /></G>} />
                <Route path="/apps-center" element={<Layout><AppsCenter /></Layout>} />
                <Route path="/ptm" element={<G module="ptm"><PTM /></G>} />
                <Route path="/ptm-dashboard" element={<G module="ptm"><PTM /></G>} />
                <Route path="/ptm-guide" element={<G module="ptm"><PTM /></G>} />
                <Route path="/ptm-attendance" element={<G module="ptm"><PTM /></G>} />
                <Route path="/ptm-followups" element={<G module="ptm"><PTM /></G>} />
                
                <Route path="/lesson-planner" element={<G module="lesson_plan"><LessonPlanner /></G>} />
                <Route path="/lesson-plans" element={<G module="lesson_plan"><LessonPlanner /></G>} />
                <Route path="/lesson-planner-guide" element={<G module="lesson_plan"><LessonPlanner /></G>} />
                <Route path="/lesson-plan-review" element={<G module="lesson_plan"><LessonPlanner /></G>} />
                <Route path="/lesson-plan-coverage" element={<G module="lesson_plan"><LessonPlanner /></G>} />
                <Route path="/lesson-plan-reports" element={<G module="lesson_plan"><LessonPlanner /></G>} />
                
                <Route path="/osm" element={<G permissions={['exams', 'academics']}><OSMModule /></G>} />
                <Route path="/osm-dashboard" element={<G permissions={['exams', 'academics']}><OSMModule /></G>} />
                <Route path="/osm-evaluate" element={<G permissions={['exams', 'academics']}><OSMModule /></G>} />
                <Route path="/osm-reports" element={<G permissions={['exams', 'academics']}><OSMModule /></G>} />
                <Route path="/osm-guide" element={<G permissions={['exams', 'academics']}><OSMModule /></G>} />
                <Route path="/assessment" element={<G permissions={['cbc', 'exams', 'academics']}><Assessment /></G>} />
                <Route path="/assessment-dashboard" element={<G permissions={['cbc', 'exams', 'academics']}><Assessment /></G>} />
                <Route path="/assessments" element={<G permissions={['cbc', 'exams', 'academics']}><Assessment /></G>} />
                <Route path="/assessment-reports" element={<G permissions={['cbc', 'exams', 'academics']}><Assessment /></G>} />
                <Route path="/assessment-guide" element={<G permissions={['cbc', 'exams', 'academics']}><Assessment /></G>} />
                <Route path="/lead-management" element={<G permissions={['leads', 'front_office']}><LeadManagement /></G>} />
                <Route path="/lead-dashboard" element={<G permissions={['leads', 'front_office']}><LeadManagement /></G>} />
                <Route path="/lead-pipeline" element={<G permissions={['leads', 'front_office']}><LeadManagement /></G>} />
                <Route path="/lead-sources" element={<G permissions={['leads', 'front_office']}><LeadManagement /></G>} />
                <Route path="/surveys" element={<Layout><Surveys /></Layout>} />
                <Route path="/my-surveys" element={<Layout><Surveys /></Layout>} />
                <Route path="/feedback-triage" element={<G permissions={['front_office', 'hr']}><Surveys /></G>} />
                <Route path="/messages" element={<Layout><Messages /></Layout>} />
                <Route path="/hpc-dashboard" element={<G permissions={['cbc', 'exams.report_cards.manage', 'exams']}><HolisticProgress /></G>} />
                <Route path="/hpc-activities" element={<G permissions={['cbc', 'exams.report_cards.manage', 'exams']}><HolisticProgress /></G>} />
                <Route path="/progress-cards" element={<G permissions={['cbc', 'exams.report_cards.manage', 'exams']}><HolisticProgress /></G>} />
                
                <Route path="/leads" element={<G permissions={['leads', 'front_office']}><LeadManagement /></G>} />
                <Route path="/lead" element={<G permissions={['leads', 'front_office']}><LeadManagement /></G>} />
                <Route path="/attendance" element={<G permissions={['students.attendance.manage', 'attendance']}><StudentAttendance /></G>} />
                <Route path="/exams" element={<G permissions={['exams.datesheet.manage', 'exams.marks.entry', 'exams']}><ManageOfflineExams /></G>} />
                <Route path="/exam" element={<G permissions={['exams.datesheet.manage', 'exams.marks.entry', 'exams']}><ManageOfflineExams /></G>} />
                <Route path="/homework" element={<G permissions={['academics', 'lesson_plan']}><Assignments /></G>} />
                <Route path="/profile" element={<Layout><Profile /></Layout>} />
                <Route path="/notice-board" element={<Layout><Messages /></Layout>} />
                <Route path="/notices" element={<Layout><Messages /></Layout>} />
                <Route path="/notifications" element={<Layout><Messages /></Layout>} />
                <Route path="/admit-card" element={<G permissions={['exams.admit_cards.manage', 'exams']}><AdmitCards /></G>} />
                <Route path="/marks" element={<G permissions={['exams.marks.entry', 'exams']}><EnterMarks /></G>} />
                <Route path="/hpc" element={<G permissions={['cbc', 'exams.report_cards.manage', 'exams']}><HolisticProgress /></G>} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </SidebarProvider>
      </LanguageProvider>
    </ThemeProvider>
    </TeacherErrorBoundary>
  );
}

export default App;
