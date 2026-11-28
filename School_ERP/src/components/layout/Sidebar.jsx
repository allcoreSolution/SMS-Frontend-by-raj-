import { useState, useEffect } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { 
  Search, 
  LayoutDashboard, 
  Compass, 
  Headset, 
  Wallet, 
  Calculator, 
  Users, 
  BookOpen, 
  Monitor, 
  TrendingUp, 
  FileText, 
  ClipboardList, 
  MonitorPlay, 
  UserCog, 
  Calendar, 
  BookMarked,
  ChevronLeft,
  ChevronDown,
  PenTool,
  QrCode,
  Fingerprint,
  ClipboardCheck,
  BarChart2,
  ShieldCheck,
  LayoutGrid,
  Video,
  Award,
  IdCard,
  Megaphone,
  Library,
  Warehouse,
  Bus,
  Network,
  Building,
  HelpCircle,
  Package,
  Cctv,
  PieChart,
  Settings,
  HardDrive,
  MessageCircle,
  MessageSquare,
  User,
  ChevronsRight,
  LogOut
} from "lucide-react";
import { getTranslation } from "../../utils/translations";
import Swal from "sweetalert2";

const getTeacherPortalUrl = () => {
  if (typeof window !== 'undefined' && !['localhost', '127.0.0.1'].includes(window.location.hostname)) {
    return import.meta.env.VITE_TEACHER_URL || 'https://sms-frontend-by-raj-teacher.onrender.com';
  }
  return 'http://localhost:5177';
};

const Sidebar = ({ isCollapsed }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [openSection, setOpenSection] = useState("MAIN MENU");
  const [openMenu, setOpenMenu] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentLang, setCurrentLang] = useState(() => {
    try {
      const saved = localStorage.getItem('app_language');
      return (saved && saved.toLowerCase() === 'hindi') ? 'English' : (saved || 'English');
    } catch (e) {
      return 'English';
    }
  });

  const [userData, setUserData] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('user') || '{}');
    } catch (_) {
      return {};
    }
  });

  const [logoError, setLogoError] = useState(false);
  const [schoolInfo, setSchoolInfo] = useState(() => {
    try {
      const u = JSON.parse(localStorage.getItem('user') || '{}');
      const savedSchool = JSON.parse(localStorage.getItem('schoolInfo') || '{}');
      const schoolName = localStorage.getItem('schoolName') || u.schoolName || u.school?.name || u.tenant?.name || savedSchool.name || 'ALL CORE SOLUTION';
      const shortName = localStorage.getItem('schoolShortName') || u.schoolShortName || u.school?.shortName || u.tenant?.shortName || savedSchool.shortName || '';
      const logo = localStorage.getItem('schoolLogo') || u.schoolLogo || u.school?.logo || u.tenant?.logo || savedSchool.logo || '';
      return { name: schoolName, shortName, logo };
    } catch (_) {
      return { name: 'ALL CORE SOLUTION', shortName: '', logo: '' };
    }
  });

  const getSchoolInitials = (name) => {
    if (!name) return 'ACS';
    const clean = name.replace(/[^a-zA-Z0-9\s]/g, '').trim();
    const parts = clean.split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'ACS';
    if (parts.length === 1) return parts[0].slice(0, 3).toUpperCase();
    if (parts.length === 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return (parts[0][0] + parts[1][0] + parts[2][0]).toUpperCase();
  };

  const userRole = userData?.role || 'Admin';
  const userRoleName = typeof userRole === 'object' ? (userRole?.name || 'Staff') : (userData?.roleName || userRole || 'Admin');
  const userPermissions = Array.isArray(userData?.permissions) 
    ? userData.permissions 
    : (Array.isArray(userData?.role?.permissions) ? userData.role.permissions : []);

  useEffect(() => {
    const handleStorage = () => {
      try {
        const u = JSON.parse(localStorage.getItem('user') || '{}');
        setUserData(u);
        const savedSchool = JSON.parse(localStorage.getItem('schoolInfo') || '{}');
        const sName = localStorage.getItem('schoolName') || u.schoolName || u.school?.name || u.tenant?.name || savedSchool.name || 'ALL CORE SOLUTION';
        const sShort = localStorage.getItem('schoolShortName') || u.schoolShortName || u.school?.shortName || u.tenant?.shortName || savedSchool.shortName || '';
        const sLogo = localStorage.getItem('schoolLogo') || u.schoolLogo || u.school?.logo || u.tenant?.logo || savedSchool.logo || '';
        setSchoolInfo({ name: sName, shortName: sShort, logo: sLogo });
      } catch (_) {}
    };
    window.addEventListener('storage', handleStorage);
    window.addEventListener('school_profile_updated', handleStorage);
    window.addEventListener('user_profile_updated', handleStorage);
    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('school_profile_updated', handleStorage);
      window.removeEventListener('user_profile_updated', handleStorage);
    };
  }, []);

  const isSuperAdmin = userPermissions.includes('*') || 
                       userPermissions.includes('all') || 
                       userRoleName.toLowerCase() === 'admin' || 
                       userRoleName.toLowerCase() === 'superadmin' || 
                       userRoleName.toLowerCase() === 'super admin' ||
                       userData?.username?.toLowerCase().includes('admin');

  const hasPermission = (requiredKeys) => {
    if (isSuperAdmin) return true;
    if (!requiredKeys || requiredKeys.length === 0) return true;
    if (!Array.isArray(requiredKeys)) requiredKeys = [requiredKeys];

    return requiredKeys.some(key => {
      if (userPermissions.includes(key)) return true;
      const [module] = key.split('.');
      if (userPermissions.includes(module) || userPermissions.includes(`${module}.*`)) return true;
      if (userPermissions.some(p => p.startsWith(module + '.') || p === module)) return true;
      return false;
    });
  };

  const showRolePermissionsModal = () => {
    const isFull = isSuperAdmin;
    const permListHtml = isFull 
      ? `<div style="padding:12px; border-radius:10px; background:#ecfdf5; border:1px solid #a7f3d0; color:#065f46; font-weight:600; font-size:13px; text-align:center;">
           ✨ Full Institutional Super Admin Access (All modules unlocked)
         </div>`
      : userPermissions.length === 0
        ? `<div style="padding:12px; border-radius:10px; background:#fff7ed; border:1px solid #fed7aa; color:#9a3412; font-size:13px; text-align:center;">
             Standard baseline role permissions active.
           </div>`
        : `<div style="max-height: 220px; overflow-y: auto; text-align: left; display: flex; flex-wrap: wrap; gap: 6px; padding: 6px 0;">
             ${userPermissions.map(p => `
               <span style="display:inline-flex; align-items:center; gap:4px; padding: 4px 8px; border-radius: 6px; font-size: 11px; font-family: monospace; font-weight: 600; background: #f1f5f9; color: #1e293b; border: 1px solid #cbd5e1;">
                 <span style="color:#10b981; font-weight:bold;">✓</span> ${p}
               </span>
             `).join('')}
           </div>`;

    Swal.fire({
      title: `<span style="font-size:18px; font-weight:800; color:#1e293b;">Active Role & Permissions</span>`,
      html: `
        <div style="font-family: system-ui, sans-serif; font-size: 13px; color: #475569; text-align: left;">
          <div style="display:flex; justify-content:space-between; align-items:center; padding: 10px 14px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; margin-bottom: 12px;">
            <div>
              <div style="font-size:11px; text-transform:uppercase; color:#94a3b8; font-weight:700;">Logged In Role</div>
              <div style="font-size:15px; font-weight:800; color:#0f172a; text-transform: capitalize;">${userRoleName}</div>
            </div>
            <div style="text-align:right;">
              <div style="font-size:11px; text-transform:uppercase; color:#94a3b8; font-weight:700;">Privileges</div>
              <div style="font-size:14px; font-weight:700; color:#10b981;">
                ${isFull ? 'Super Access' : `${userPermissions.length} Active`}
              </div>
            </div>
          </div>
          <div style="font-size:12px; font-weight:700; color:#64748b; margin-bottom: 6px; text-transform: uppercase;">
            Authorized Permission Scopes:
          </div>
          ${permListHtml}
        </div>
      `,
      confirmButtonText: 'Done',
      confirmButtonColor: '#ff5c0a'
    });
  };

  useEffect(() => {
    const handleLangChange = (e) => {
      if (e.detail) setCurrentLang(e.detail);
    };
    window.addEventListener('app_language_changed', handleLangChange);
    return () => window.removeEventListener('app_language_changed', handleLangChange);
  }, []);

  const toggleSection = (sectionName) => {
    setOpenSection(prev => (prev === sectionName ? null : sectionName));
  };

  const toggleMenu = (name) => {
    setOpenMenu(prev => (prev === name ? null : name));
  };

  const mainNav = [
    { name: "Dashboard", icon: LayoutDashboard, path: "/" },
    { name: "Roles & Permissions", icon: ShieldCheck, path: "/roles-permissions", permissions: ['settings.roles-permissions', 'roles.manage', 'admin'] },
    { name: "Lead Management", icon: TrendingUp, path: "/leads/dashboard", permissions: ['leads', 'front_office'] },
    { name: "Competency-Based (CBC)", icon: Network, path: "/cbc/dashboard", permissions: ['cbc', 'exams'] },
    { name: "Contact Support", icon: Headset, path: "/contact-support" },
  ];

  const managementNav = [
    { 
      name: "Finance & Fees", 
      icon: Wallet, 
      path: "#",
      permissions: ['fees', 'fees.collect.manage', 'fees.structure.manage', 'fees.due.view', 'fees.challans.manage', 'fees.assign.manage'],
      children: [
        { name: "Fees Dashboard", path: "/finance/dashboard" },
        { name: "Collect Fees", path: "/finance/collect" },
        { name: "Search Due Fees", path: "/finance/search-due-fees" },
        { name: "All Transactions", path: "/finance/transactions" },
        { name: "Online Transactions", path: "/finance/online-transactions" },
        { name: "Fee Challans", path: "/finance/challans" },
        { name: "Assign Fees", path: "/finance/assign" },
        { name: "Fees Carry Forward", path: "/finance/carry-forward" },
        { name: "Fee Groups", path: "/finance/groups" },
        { name: "Fees Discount", path: "/finance/discount" },
        { name: "Fee Types", path: "/finance/types" },
        { name: "Generate Due Slip", path: "/finance/generate-slip" },
        { name: "Due Slip History", path: "/finance/slip-history" },
        { name: "Fee Data Audit", path: "/finance/audit" },
      ]
    },
    { 
      name: "Accounts", 
      icon: Calculator, 
      path: "#",
      permissions: ['accounts', 'accounts.income.manage', 'accounts.expense.manage', 'accounts.heads.manage', 'accounts.bank.manage'],
      children: [
        { name: "Accounts Dashboard", path: "/accounts/dashboard" },
        { name: "Income", path: "/accounts/income" },
        { name: "Expense", path: "/accounts/expense" },
        { name: "Income Heads", path: "/accounts/income-heads" },
        { name: "Expense Heads", path: "/accounts/expense-heads" },
        { name: "Bank Accounts", path: "/accounts/bank-accounts" },
      ]
    },
    { 
      name: "Student Information", 
      icon: Users, 
      path: "#",
      permissions: ['students', 'students.list.view', 'students.admission.create', 'students.attendance.manage'],
      children: [
        { name: "Student Dashboard", path: "/students/dashboard" },
        { name: "Student Admission", path: "/students/admission" },
        { name: "Student List", path: "/students/list" },
        { name: "Search by Photo", path: "/students/search-photo" },
        { name: "Parents & Guardians", path: "/students/parents" },
        { name: "Student Attendance", path: "/students/attendance" },
        { name: "Behavior Records", path: "/students/behavior" },
        { name: "Student Houses", path: "/students/houses" },
        { name: "Student Categories", path: "/students/categories" },
        { name: "TC & Exit", path: "/students/tc" },
        { name: "Health Records", path: "/students/health" },
      ]
    },
    { 
      name: "Academics", 
      icon: BookOpen, 
      path: "#",
      permissions: ['academics', 'academics.sessions.manage', 'academics.classes.manage', 'academics.subjects.manage', 'academics.timetable.manage'],
      children: [
        { name: "Academic Dashboard", path: "/academics/dashboard" },
        { name: "Academic Sessions", path: "/academics/sessions" },
        { name: "Classes", path: "/academics/classes" },
        { name: "Sections", path: "/academics/sections" },
        { name: "Subjects", path: "/academics/subjects" },
        { name: "Assign Subjects", path: "/academics/assign-subjects" },
        { name: "Assign Electives", path: "/academics/assign-electives" },
        { name: "Assign Class Teacher", path: "/academics/assign-class-teacher" },
        { name: "Manage Periods", path: "/academics/manage-periods" },
        { name: "Class Timetable", path: "/academics/timetable" },
        { name: "Promote Students", path: "/academics/promote" },
      ]
    },
    { 
      name: "Front Office", 
      icon: Monitor, 
      path: "#",
      permissions: ['front_office', 'front_office.enquiries.manage', 'front_office.visitors.manage', 'front_office.complaints.manage', 'front_office.gate_pass.manage'],
      children: [
        { name: "Front Office Dashboard", path: "/front-office/dashboard" },
        { name: "Admission Enquiries", path: "/front-office/admission-enquiries" },
        { name: "Visitor Book", path: "/front-office/visitor-book" },
        { name: "Complaints", path: "/front-office/complaints" },
        { name: "Postal Records", path: "/front-office/postal-records" },
        { name: "Gate Passes", path: "/front-office/gate-passes" },
        { name: "Gate Terminal", path: "/front-office/gate-passes/terminal" },
        { name: "Campus Workers", path: "/front-office/campus-workers" },
      ]
    },
    { 
      name: "Lead Management", 
      icon: TrendingUp, 
      path: "#",
      permissions: ['leads', 'leads.pipeline.manage', 'front_office'],
      children: [
        { name: "Lead Dashboard", path: "/leads/dashboard" },
        { name: "Lead Pipeline Board", path: "/leads/pipeline" },
        { name: "All Leads", path: "/leads/all" },
        { name: "Follow-ups", path: "/leads/follow-ups" },
        { name: "Lead Sources & Stages", path: "/leads/sources-stages" },
      ]
    },
    { 
      name: "Offline Examinations", 
      icon: FileText, 
      path: "#",
      permissions: ['exams', 'exams.datesheet.manage', 'exams.marks.entry', 'exams.report_cards.manage', 'examination'],
      children: [
        { name: "Exam Dashboard", path: "/offline-exams/dashboard" },
        { name: "Manage Offline Exams", path: "/offline-exams/manage" },
        { name: "Exam Types", path: "/offline-exams/types" },
        { name: "Schedule & Marks Setup", path: "/offline-exams/schedule-marks" },
        { name: "Enter Marks", path: "/offline-exams/enter-marks" },
        { name: "Cocurricular Areas", path: "/offline-exams/cocurricular-areas" },
        { name: "Cocurricular Grades", path: "/offline-exams/cocurricular-grades" },
        { name: "Manage Grades", path: "/offline-exams/manage-grades" },
        { name: "Report Card Setups", path: "/offline-exams/report-card-setups" },
        { name: "Generate Marksheet", path: "/offline-exams/generate-marksheet" },
        { name: "Upload Marksheet", path: "/offline-exams/upload-marksheet" },
        { name: "Manage Uploads", path: "/offline-exams/manage-uploads" },
        { name: "Teacher Remarks", path: "/offline-exams/teacher-remarks" },
        { name: "Datesheet", path: "/offline-exams/datesheet" },
      ]
    },
    { 
      name: "CBC Academics", 
      icon: ClipboardList, 
      path: "#",
      permissions: ['cbc', 'cbc.strands.manage', 'cbc.assessments.manage'],
      children: [
        { name: "CBC Dashboard", path: "/cbc-academics/dashboard" },
        { name: "Strands & Outcomes", path: "/cbc-academics/strands-outcomes" },
        { name: "CBC Assessments", path: "/cbc-academics/assessments" },
        { name: "Core Competencies", path: "/cbc-academics/core-competencies" },
        { name: "Pathways & Tracks", path: "/cbc-academics/pathways-tracks" },
        { name: "CBC Reports", path: "/cbc-academics/reports" },
      ]
    },
    { 
      name: "Online Examinations", 
      icon: MonitorPlay, 
      path: "#",
      permissions: ['online_exams', 'online_exams.manage', 'online_exams.questions.manage'],
      children: [
        { name: "Online Exam Dashboard", path: "/online-exams/dashboard" },
        { name: "Manage Online Exams", path: "/online-exams/manage" },
        { name: "Question Bank", path: "/online-exams/question-bank" },
        { name: "Chapters & Topics", path: "/online-exams/chapters-topics" },
      ]
    },
    { 
      name: "Human Resource", 
      icon: UserCog, 
      path: "#",
      permissions: ['hr', 'hr.staff.manage', 'hr.attendance.manage', 'hr.payroll.manage', 'hr.leaves.manage'],
      children: [
        { name: "HR Dashboard", path: "/hr/dashboard" },
        { name: "Teacher Portal", path: getTeacherPortalUrl(), isExternal: true },
        { name: "Add New Staff", path: "/hr/staff/new" },
        { name: "Staff Directory", path: "/hr/staff" },
        { name: "Roles & Permissions", path: "/roles-permissions" },
        { name: "Staff Attendance", path: "/hr/staff-attendance" },
        { name: "Payroll", path: "/hr/payroll" },
        { name: "Set Salary", path: "/hr/set-salary" },
        { name: "Approve Leave", path: "/hr/approve-leave" },
        { name: "Leave Types", path: "/hr/leave-types" },
        { name: "Departments", path: "/hr/departments" },
        { name: "Designations", path: "/hr/designations" },
        { name: "Staff ID Card", path: "/hr/id-cards" },
        { name: "HR Settings", path: "/hr/settings" },
        { name: "Manage Staff Loans", path: "/hr/manage-loans" },
        { name: "Salary Templates", path: "/hr/salary-templates" },
        { name: "Appraisal Cycles", path: "/hr/appraisal-cycles" },
        { name: "Appraisal Criteria", path: "/hr/appraisal-criteria" },
        { name: "Appraisals", path: "/hr/appraisals" },
      ]
    },
    { 
      name: "PTM Meetings", 
      icon: Calendar, 
      path: "#",
      permissions: ['ptm', 'ptm.remarks.manage', 'academics'],
      children: [
        { name: "PTM Dashboard", path: "/ptm/dashboard" },
        { name: "PTM Schedule Meetings", path: "/ptm/schedule" },
        { name: "PTM Guide", path: "/ptm/guide" },
        { name: "PTM Attendance & Remarks", path: "/ptm/attendance-remarks" },
        { name: "PTM Follow-ups", path: "/ptm/follow-ups" },
        { name: "PTM Reports", path: "/ptm/reports" },
      ]
    },
    { 
      name: "Lesson Planner", 
      icon: BookMarked, 
      path: "#",
      permissions: ['lesson_plan', 'lesson_plan.submit', 'academics'],
      children: [
        { name: "Lesson Planner Dashboard", path: "/lesson-planner/dashboard" },
        { name: "Lesson Plans", path: "/lesson-planner/plans" },
        { name: "Lesson Planner Guide", path: "/lesson-planner/guide" },
        { name: "Lesson Plan Review", path: "/lesson-planner/review" },
        { name: "Lesson Plan Approvals", path: "/lesson-planner/approvals" },
        { name: "Lesson Plan Coverage", path: "/lesson-planner/coverage" },
        { name: "Lesson Plan Reports", path: "/lesson-planner/reports" },
        { name: "Lesson Planner Settings", path: "/lesson-planner/settings" },
      ]
    },
    { 
      name: "OSM Module", 
      icon: PenTool, 
      path: "#",
      permissions: ['osm', 'exams', 'exams.marks.entry'],
      children: [
        { name: "OSM Dashboard", path: "/osm-module/dashboard" },
        { name: "OSM Sessions", path: "/osm-module/sessions" },
        { name: "OSM Evaluate", path: "/osm-module/evaluate" },
        { name: "OSM Reports", path: "/osm-module/reports" },
        { name: "OSM Guide", path: "/osm-module/guide" },
        { name: "OSM Moderation", path: "/osm-module/moderation" },
      ]
    },
    { 
      name: "QR Code Attendance", 
      icon: QrCode, 
      path: "#",
      permissions: ['attendance', 'hr.attendance.manage', 'students.attendance.manage'],
      children: [
        { name: "QR Attendance", path: "/qr-attendance/attendance" },
        { name: "QR Attendance Setting", path: "/qr-attendance/setting" },
        { name: "QR Attendance Report", path: "/qr-attendance/report" },
        { name: "QR Scan Audit", path: "/qr-attendance/scan-audit" },
      ]
    },
    { 
      name: "Biometric Devices", 
      icon: Fingerprint, 
      path: "#",
      permissions: ['biometric', 'attendance', 'hr.attendance.manage'],
      children: [
        { name: "All Devices", path: "/biometric/all-devices" },
        { name: "Attendance Logs", path: "/biometric/attendance-logs" },
        { name: "Face Monitoring", path: "/biometric/face-monitoring" },
        { name: "Agent Logs", path: "/biometric/agent-logs" },
      ]
    },
    { 
      name: "Assessment", 
      icon: ClipboardCheck, 
      path: "#",
      permissions: ['assessment', 'cbc.assessments.manage', 'exams'],
      children: [
        { name: "Assessment Dashboard", path: "/assessment/dashboard" },
        { name: "Assessments", path: "/assessment/list" },
        { name: "Enter Marks", path: "/assessment/enter-marks" },
        { name: "Assessment Reports", path: "/assessment/reports" },
        { name: "Student Dossier", path: "/assessment/student-report" },
        { name: "Rank List", path: "/assessment/rank-list" },
        { name: "Assessment Guide", path: "/assessment/guide" },
      ]
    },
    { 
      name: "Surveys & Feedback", 
      icon: BarChart2, 
      path: "#",
      permissions: ['surveys', 'communication'],
      children: [
        { name: "Survey Dashboard", path: "/surveys/dashboard" },
        { name: "All Surveys", path: "/surveys/all" },
        { name: "My Surveys", path: "/surveys/my-surveys" },
        { name: "Feedback Triage", path: "/surveys/feedback-triage" },
        { name: "Survey Guide", path: "/surveys/guide" },
      ]
    },
    { 
      name: "Compliance & Governance", 
      icon: ShieldCheck, 
      path: "#",
      permissions: ['compliance', 'admin'],
      children: [
        { name: "Compliance Overview", path: "/compliance/overview" },
        { name: "School Profile", path: "/compliance/school-profile" },
        { name: "Compliance Packs", path: "/compliance/packs" },
        { name: "Field Settings", path: "/compliance/field-settings" },
        { name: "Document Vault", path: "/compliance/document-vault" },
        { name: "Compliance Checklist", path: "/compliance/checklist" },
        { name: "Data Records", path: "/compliance/data-records" },
        { name: "Data Validator", path: "/compliance/data-validator" },
        { name: "Government Reports", path: "/compliance/government-reports" },
        { name: "Inspections", path: "/compliance/inspections" },
        { name: "Compliance Calendar", path: "/compliance/calendar" },
      ]
    },
  ];

  const modulesNav = [
    { name: "Apps Center", icon: LayoutGrid, path: "/apps-center" },
    { 
      name: "Live Classes", 
      icon: Video, 
      path: "#",
      permissions: ['academics.live_classes', 'academics.timetable.manage', 'academics'],
      children: [
        { name: "Manage Live Classes", path: "/live-classes/manage" },
        { name: "Live Class Settings", path: "/live-classes/settings" },
      ]
    },
    { 
      name: "Study Center", 
      icon: BookOpen, 
      path: "#",
      permissions: ['academics.homework', 'academics.study_material', 'academics'],
      children: [
        { name: "Dashboard", path: "/study-center/dashboard" },
        { name: "Classwork & Logbook", path: "/study-center/classwork-logbook" },
        { name: "Manage Syllabus", path: "/study-center/manage-syllabus" },
        { name: "Manage Resources", path: "/study-center/manage-resources" },
        { name: "Homework & Assignments", path: "/study-center/homework-assignments" },
      ]
    },
    { 
      name: "Certificates", 
      icon: Award, 
      path: "#",
      permissions: ['certificates', 'certificates.generate', 'students.exit.manage'],
      children: [
        { name: "Certificate Templates", path: "/certificates/templates" },
        { name: "Certificates & Document", path: "/certificates/documents" },
      ]
    },
    { 
      name: "ID Cards", 
      icon: IdCard, 
      path: "#",
      permissions: ['id_cards', 'students.profile.edit', 'hr.staff.manage'],
      children: [
        { name: "Student ID Cards", path: "/id-cards/student" },
        { name: "Staff ID Cards", path: "/id-cards/staff" },
        { name: "Card Designs", path: "/id-cards/designs" },
      ]
    },
    { 
      name: "Communicate", 
      icon: Megaphone, 
      path: "#",
      permissions: ['communication', 'communication.notices'],
      children: [
        { name: "Notice Board", path: "/communicate/notice-board" },
        { name: "Events & Holidays", path: "/communicate/events-holidays" },
        { name: "Compose Broadcast", path: "/communicate/compose-broadcast" },
        { name: "Broadcast History", path: "/communicate/broadcast-history" },
        { name: "Image Gallery", path: "/communicate/image-gallery" },
      ]
    },
    { 
      name: "Library", 
      icon: Library, 
      path: "#",
      permissions: ['library', 'library.books.manage', 'library.circulation.manage'],
      children: [
        { name: "Library Dashboard", path: "/library/dashboard" },
        { name: "Issue/Return Book", path: "/library/issue-return" },
        { name: "Manage Books", path: "/library/manage" },
        { name: "Book Categories", path: "/library/categories" },
      ]
    },
    { 
      name: "Transport", 
      icon: Bus, 
      path: "#",
      permissions: ['transport', 'transport.vehicles.manage', 'transport.routes.manage'],
      children: [
        { name: "Transport Dashboard", path: "/transport/dashboard" },
        { name: "Live Operations", path: "/transport/live-operations" },
        { name: "Manage Vehicles", path: "/transport/manage-vehicles" },
        { name: "Manage Routes", path: "/transport/manage-routes" },
        { name: "Live Vehicle Tracking", path: "/transport/live-tracking" },
        { name: "Drivers", path: "/transport/drivers" },
      ]
    },
    { 
      name: "Hostel", 
      icon: Building, 
      path: "#",
      permissions: ['hostel', 'hostel.rooms.manage', 'hostel.allocation.manage'],
      children: [
        { name: "Hostel Dashboard", path: "/hostel/dashboard" },
        { name: "Student Allocation", path: "/hostel/student-allocation" },
        { name: "Manage Rooms", path: "/hostel/manage-rooms" },
        { name: "Room Types", path: "/hostel/room-types" },
        { name: "Manage Hostels", path: "/hostel/manage-hostels" },
      ]
    },
    { 
      name: "Help Center", 
      icon: HelpCircle, 
      path: "#",
      children: [
        { name: "Browse Articles", path: "/help-center/articles" },
        { name: "Manage Categories", path: "/help-center/categories" },
        { name: "AI Assistant", path: "/help-center/ai-chatbot" },
        { name: "Support Desk", path: "/contact-support" },
      ]
    },
    { 
      name: "Asset Management", 
      icon: Package, 
      path: "#",
      permissions: ['inventory', 'inventory.items.manage', 'assets'],
      children: [
        { name: "Asset Dashboard", path: "/asset-management/dashboard" },
        { name: "Asset Register", path: "/asset-management/register" },
        { name: "Asset Categories", path: "/asset-management/categories" },
        { name: "Asset Assignments", path: "/asset-management/assignments" },
        { name: "Asset Depreciation", path: "/asset-management/depreciation" },
        { name: "Asset Maintenance", path: "/asset-management/maintenance" },
        { name: "Asset Disposals", path: "/asset-management/disposals" },
        { name: "Asset Audits", path: "/asset-management/audits" },
        { name: "Asset Reports", path: "/asset-management/reports" },
      ]
    },
    { 
      name: "Engagement", 
      icon: Megaphone, 
      path: "#",
      permissions: ['engagement', 'communication'],
      children: [
        { name: "Creatives", path: "/engagement/creatives" },
        { name: "Birthday Manager", path: "/engagement/birthday-manager" },
        { name: "Festival Greetings", path: "/engagement/festival-greetings" },
        { name: "Auto-send Settings", path: "/engagement/auto-send-settings" },
      ]
    },
    { 
      name: "CCTV", 
      icon: Cctv, 
      path: "#",
      permissions: ['cctv', 'admin'],
      children: [
        { name: "Camera Wall", path: "/cctv/camera-wall" },
        { name: "CCTV Cameras", path: "/cctv/cameras" },
        { name: "CCTV Access Log", path: "/cctv/access-log" },
      ]
    },
    { name: "Reports & Analytics", icon: PieChart, path: "/reports", permissions: ['reports', 'admin', 'accounts.reports.view'] },
  ];

  const systemNav = [
    { 
      name: "Settings & Billing", 
      icon: Settings, 
      path: "#",
      permissions: ['settings', 'admin'],
      children: [
        { name: "School Settings", path: "/settings/school-settings" },
        { name: "Custom Fields", path: "/settings/custom-fields" },
        { name: "Roles & Permissions", path: "/settings/roles-permissions" },
        { name: "Payment Gateway", path: "/settings/payment-gateway" },
        { name: "Notification Settings", path: "/settings/notification-settings" },
        { name: "Admission Settings", path: "/settings/admission-settings" },
        { name: "Admission Form Fields", path: "/settings/admission-form-fields" },
        { name: "Audit Trail", path: "/settings/audit-trail" },
        { name: "Subscription", path: "/settings/subscription" },
        { name: "Subscription History", path: "/settings/subscription-history" },
        { name: "Module Settings", path: "/settings/module-settings" },
        { name: "Content Safety", path: "/settings/content-safety" },
      ]
    },
    { name: "Backup Management", icon: HardDrive, path: "/backup", permissions: ['backup', 'admin'] },
  ];

  const communicationNav = [
    { name: "Comms Wallet", icon: Wallet, path: "/comms-wallet", permissions: ['communication', 'fees', 'admin'] },
    { name: "Chat Moderation", icon: MessageSquare, path: "/chat-moderation", permissions: ['communication', 'admin'] },
    { name: "Messages", icon: MessageCircle, path: "/messages" },
  ];

  const accountNav = [
    { name: "My Profile", icon: User, path: "/profile" },
    { name: "Sign Out", icon: LogOut, path: "/logout" },
  ];

  useEffect(() => {
    // If route matches an item in MAIN MENU
    const isMainMatch = mainNav.some(item => location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path + '/')));
    if (isMainMatch) {
      setOpenSection("MAIN MENU");
      setOpenMenu(null);
      return;
    }

    const sectionMap = [
      { name: "MANAGEMENT", items: managementNav },
      { name: "MODULES", items: modulesNav },
      { name: "SYSTEM", items: systemNav },
      { name: "COMMUNICATION", items: communicationNav },
      { name: "ACCOUNT", items: accountNav },
    ];

    for (const sec of sectionMap) {
      for (const item of sec.items) {
        if (item.path && item.path !== '#' && (location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path + '/')))) {
          setOpenSection(sec.name);
          setOpenMenu(null);
          return;
        }
        if (item.children && item.children.some(child => location.pathname === child.path || (child.path !== '/' && location.pathname.startsWith(child.path + '/')))) {
          setOpenSection(sec.name);
          setOpenMenu(item.name);
          return;
        }
      }
    }
  }, [location.pathname]);

  const filterByPermission = (items) => {
    if (isSuperAdmin) return items;
    return items.filter(item => {
      if (!item.permissions || item.permissions.length === 0) return true;
      return hasPermission(item.permissions);
    });
  };

  const filterItems = (items) => {
    if (!searchQuery.trim()) return items;
    const q = searchQuery.toLowerCase().trim();
    return items.reduce((acc, item) => {
      const translatedName = getTranslation(item.name, currentLang);
      if (item.name.toLowerCase().includes(q) || translatedName.toLowerCase().includes(q)) {
        acc.push(item);
      } else if (item.children) {
        const matchingChildren = item.children.filter(c => {
          const childTrans = getTranslation(c.name, currentLang);
          return c.name.toLowerCase().includes(q) || childTrans.toLowerCase().includes(q);
        });
        if (matchingChildren.length > 0) {
          acc.push({ ...item, children: matchingChildren });
        }
      }
      return acc;
    }, []);
  };

  const renderNavSection = (title, items) => {
    const permissionFiltered = filterByPermission(items);
    if (permissionFiltered.length === 0) return null;

    const filtered = filterItems(permissionFiltered);
    if (filtered.length === 0) return null;

    const isSectionExpanded = isCollapsed || !!searchQuery.trim() || openSection === title;

    return (
      <div className="mb-2">
        {!isCollapsed && (
          <button
            type="button"
            onClick={() => toggleSection(title)}
            className="w-full flex items-center justify-between px-3.5 py-1.5 text-[10.5px] font-bold text-slate-400 uppercase tracking-widest hover:text-white transition-all cursor-pointer group rounded-lg hover:bg-slate-800/50 my-0.5"
          >
            <span className="flex items-center gap-2">
              <span className={`w-1.5 h-1.5 rounded-full transition-colors ${isSectionExpanded ? 'bg-[#ff5c0a]' : 'bg-slate-600 group-hover:bg-slate-400'}`} />
              {getTranslation(title, currentLang)}
            </span>
            <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-300 ${isSectionExpanded ? 'rotate-180 text-[#ff5c0a]' : 'text-slate-500 group-hover:text-slate-300'}`} />
          </button>
        )}
        <div className={`grid transition-all duration-300 ease-in-out ${isSectionExpanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0 overflow-hidden'}`}>
          <ul className="overflow-hidden space-y-0.5 pt-0.5">
          {filtered.map((item) => {
            const isSearchActive = !!searchQuery.trim();
            const isActiveGroup = isSearchActive || openMenu === item.name;
            return (
              <li key={item.name} title={isCollapsed ? getTranslation(item.name, currentLang) : undefined}>
                {item.children ? (
                  <div className="flex flex-col">
                    <button 
                      onClick={() => {
                        if (isCollapsed) {
                          if (item.children && item.children.length > 0 && item.children[0].path) {
                            navigate(item.children[0].path);
                          }
                        } else {
                          toggleMenu(item.name);
                        }
                      }}
                      className={`w-full flex items-center ${isCollapsed ? 'justify-center' : 'justify-between'} px-3.5 py-2.5 text-[13.5px] transition-all duration-200 rounded-lg mx-1 group cursor-pointer ${
                        isActiveGroup && !isCollapsed 
                          ? 'bg-slate-800/80 text-white font-medium' 
                          : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
                      }`}
                      title={isCollapsed ? getTranslation(item.name, currentLang) : undefined}
                    >
                      <div className="flex items-center gap-2.5 min-w-0 flex-1">
                        <item.icon className={`w-[18px] h-[18px] shrink-0 transition-colors ${isActiveGroup ? 'text-[#ff5c0a]' : 'text-slate-400 group-hover:text-slate-200'}`} />
                        {!isCollapsed && <span className="font-medium text-[13px] whitespace-nowrap truncate">{getTranslation(item.name, currentLang)}</span>}
                      </div>
                      {!isCollapsed && (
                        <ChevronDown className={`w-3.5 h-3.5 shrink-0 ml-1.5 transition-transform duration-300 ${isActiveGroup ? 'rotate-180 text-[#ff5c0a]' : 'text-slate-500'}`} />
                      )}
                    </button>
                    {/* Dropdown Items */}
                    {!isCollapsed && (
                      <div className={`grid transition-all duration-300 ease-in-out ${isActiveGroup ? 'grid-rows-[1fr] opacity-100 mt-1 mb-1' : 'grid-rows-[0fr] opacity-0'}`}>
                        <ul className="overflow-hidden">
                          <div className="pl-6 pr-2 space-y-0.5 border-l border-slate-700/60 ml-6 my-1">
                            {item.children.map((child) => {
                              if (child.isExternal || child.path.startsWith('http')) {
                                return (
                                  <li key={child.name}>
                                    <a
                                      href={child.path}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="flex items-center justify-between gap-2 px-3 py-1.5 text-[12.5px] rounded-md transition-all duration-150 text-emerald-400 hover:text-white hover:bg-emerald-950/40 border border-emerald-500/20 my-0.5"
                                    >
                                      <div className="flex items-center gap-2 truncate">
                                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse flex-shrink-0" />
                                        <span className="truncate font-semibold">{getTranslation(child.name, currentLang)}</span>
                                      </div>
                                      <span className="text-[10px] text-emerald-300 font-bold bg-emerald-500/20 px-1.5 py-0.5 rounded flex-shrink-0">Portal ↗</span>
                                    </a>
                                  </li>
                                );
                              }
                              const isActiveLink = location.pathname === child.path || (child.path !== '/' && location.pathname.startsWith(child.path + '/'));
                              return (
                                <li key={child.name}>
                                  <NavLink
                                    to={child.path}
                                    className={`flex items-center gap-2.5 px-3 py-1.5 text-[12.5px] rounded-md transition-all duration-150 ${
                                      isActiveLink 
                                        ? 'text-white bg-[#ff5c0a] font-semibold shadow-xs' 
                                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                                    }`}
                                  >
                                    <span className={`w-1.5 h-1.5 rounded-full transition-all ${isActiveLink ? 'bg-white scale-125' : 'bg-slate-500'}`} />
                                    <span className="truncate">{getTranslation(child.name, currentLang)}</span>
                                  </NavLink>
                                </li>
                              );
                            })}
                          </div>
                        </ul>
                      </div>
                    )}
                  </div>
                ) : (
                  <NavLink 
                    to={item.path}
                    className={({ isActive }) => 
                      `flex items-center ${isCollapsed ? 'justify-center' : 'justify-between'} px-3.5 py-2 text-[13.5px] rounded-lg mx-1 transition-all duration-150 ${
                        isActive 
                          ? 'bg-gradient-to-r from-[#ff5c0a] to-[#ff7a29] text-white font-semibold shadow-md shadow-orange-500/20' 
                          : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <div className="flex items-center gap-2.5 min-w-0 flex-1">
                        <item.icon className={`w-[18px] h-[18px] shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                        {!isCollapsed && <span className="font-medium text-[13px] whitespace-nowrap truncate">{getTranslation(item.name, currentLang)}</span>}
                      </div>
                    )}
                  </NavLink>
                )}
              </li>
            );
          })}
        </ul>
        </div>
      </div>
    );
  };

  const filteredMainNav = filterItems(filterByPermission(mainNav));

  return (
    <aside className={`${isCollapsed ? 'w-20' : 'w-[268px]'} transition-all duration-300 bg-[#131927] border-r border-[#1e2638] h-screen flex flex-col overflow-hidden flex-shrink-0 shadow-xl`}>
      {/* Brand & Logo Area */}
      <div 
        className={`flex items-center ${isCollapsed ? 'justify-center' : 'gap-3 px-3.5'} py-3 sticky top-0 bg-[#0c1220]/95 backdrop-blur-md z-20 border-b border-slate-800/80 min-h-[64px]`}
        title={schoolInfo.name}
      >
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 via-orange-500 to-amber-600 p-[1.5px] flex items-center justify-center flex-shrink-0 shadow-lg shadow-orange-500/25 ring-1 ring-white/20 overflow-hidden">
          <div className="w-full h-full bg-slate-950 rounded-[9px] flex items-center justify-center overflow-hidden">
            {schoolInfo.logo && !logoError ? (
              <img
                src={schoolInfo.logo}
                alt={schoolInfo.name}
                onError={() => setLogoError(true)}
                className="w-full h-full object-contain p-1"
              />
            ) : (
              <span className="font-black text-xs tracking-tight text-transparent bg-clip-text bg-gradient-to-tr from-amber-300 via-orange-400 to-[#ff5c0a] font-mono uppercase">
                {getSchoolInitials(schoolInfo.name)}
              </span>
            )}
          </div>
        </div>
        {!isCollapsed && (
          <div className="flex flex-col min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-white font-black text-[13px] tracking-tight leading-tight truncate max-w-[145px]" title={schoolInfo.name}>
                {schoolInfo.name}
              </span>
              <span className="text-[8.5px] font-black px-1.5 py-0.5 rounded bg-orange-500/20 text-orange-400 border border-orange-500/30 leading-none uppercase shrink-0">
                {schoolInfo.shortName ? schoolInfo.shortName.slice(0, 5) : 'CAMPUS'}
              </span>
            </div>
            <div className="flex items-center gap-1.5 mt-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0"></span>
              <span className="text-slate-400 text-[10px] font-semibold truncate leading-none">
                {userData?.name || userData?.fullName || userRoleName || 'School Admin'} • Portal
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Role & Permissions Info Badge */}
      {!isCollapsed && (
        <div className="px-3.5 pt-2 pb-1 border-b border-slate-800/40">
          <div className="px-2.5 py-1.5 rounded-xl bg-slate-900/90 border border-slate-800 flex items-center justify-between shadow-xs">
            <div className="flex items-center gap-2 overflow-hidden">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <div className="flex flex-col min-w-0">
                <span className="text-[11px] font-bold text-white truncate capitalize">{userRoleName}</span>
                <span className="text-[9px] text-emerald-400 font-medium">
                  {isSuperAdmin ? 'Full School Access' : `${userPermissions.length} Active Permissions`}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={showRolePermissionsModal}
              title="Inspect Active Role & Permissions"
              className="px-2 py-0.5 rounded-md bg-slate-800 hover:bg-[#ff5c0a] text-slate-300 hover:text-white text-[10px] font-bold transition-colors cursor-pointer shrink-0"
            >
              Inspect
            </button>
          </div>
        </div>
      )}

      {/* Real-time Search Menu */}
      {!isCollapsed && (
        <div className="px-3.5 py-3 border-b border-slate-800/50">
          <div className="relative group">
            <input 
              type="text" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter menu..." 
              className="w-full bg-slate-900/90 text-xs text-white placeholder-slate-400 border border-slate-700/70 rounded-lg pl-8 pr-7 py-2 focus:outline-none focus:ring-1 focus:ring-[#ff5c0a] focus:border-[#ff5c0a] transition-all font-normal"
            />
            <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none">
              <Search className="w-3.5 h-3.5 text-slate-400 group-focus-within:text-[#ff5c0a] transition-colors" />
            </div>
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery("")}
                className="absolute inset-y-0 right-0 pr-2 flex items-center text-slate-400 hover:text-white"
              >
                ✕
              </button>
            )}
          </div>
        </div>
      )}

      {/* Navigation Sections */}
      <div className="flex-1 overflow-y-auto px-1.5 py-2 space-y-1 custom-scrollbar [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-slate-700/60 hover:[&::-webkit-scrollbar-thumb]:bg-slate-600 [&::-webkit-scrollbar-thumb]:rounded-full">
        {/* Main Navigation */}
        {filteredMainNav.length > 0 && (
          <div className={`mb-2 ${isCollapsed ? 'mt-2' : ''}`}>
            {!isCollapsed && (
              <button
                type="button"
                onClick={() => toggleSection("MAIN MENU")}
                className="w-full flex items-center justify-between px-3.5 py-1.5 text-[10.5px] font-bold text-slate-400 uppercase tracking-widest hover:text-white transition-all cursor-pointer group rounded-lg hover:bg-slate-800/50 my-0.5"
              >
                <span className="flex items-center gap-2">
                  <span className={`w-1.5 h-1.5 rounded-full transition-colors ${openSection === "MAIN MENU" || !!searchQuery.trim() ? 'bg-[#ff5c0a]' : 'bg-slate-600 group-hover:bg-slate-400'}`} />
                  {getTranslation('MAIN MENU', currentLang)}
                </span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-300 ${openSection === "MAIN MENU" || !!searchQuery.trim() ? 'rotate-180 text-[#ff5c0a]' : 'text-slate-500 group-hover:text-slate-300'}`} />
              </button>
            )}
            <div className={`grid transition-all duration-300 ease-in-out ${isCollapsed || !!searchQuery.trim() || openSection === "MAIN MENU" ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0 overflow-hidden'}`}>
              <ul className="overflow-hidden space-y-0.5 pt-0.5">
                {filteredMainNav.map((item) => (
                  <li key={item.name} title={isCollapsed ? getTranslation(item.name, currentLang) : undefined}>
                    <NavLink 
                      to={item.path}
                      end={item.path === '/'}
                      className={({ isActive }) => 
                        `flex items-center ${isCollapsed ? 'justify-center' : 'gap-2.5 px-3.5'} py-2 text-[13px] rounded-lg transition-all duration-150 ${
                          isActive
                            ? 'bg-gradient-to-r from-[#ff5c0a] to-[#ff7a29] text-white font-semibold shadow-md shadow-orange-500/20' 
                            : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <item.icon className={`w-[18px] h-[18px] flex-shrink-0 transition-colors ${
                            isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-200'
                          }`} />
                          {!isCollapsed && <span className="truncate">{getTranslation(item.name, currentLang)}</span>}
                        </>
                      )}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {renderNavSection("MANAGEMENT", managementNav)}
        {renderNavSection("MODULES", modulesNav)}
        {renderNavSection("SYSTEM", systemNav)}
        {renderNavSection("COMMUNICATION", communicationNav)}
        {renderNavSection("ACCOUNT", accountNav)}

      </div>

      {/* Developer Branding & Attribution Footer - Fixed Permanently at Bottom */}
      <div className="shrink-0 p-2.5 border-t border-slate-800/80 bg-[#0c1220] text-center z-10">
        {!isCollapsed ? (
          <div className="bg-gradient-to-r from-slate-900/90 via-slate-800/60 to-slate-900/90 rounded-xl p-2.5 border border-slate-800/80 shadow-xs hover:border-orange-500/40 transition-colors">
            <p className="text-[11px] font-bold text-slate-300 tracking-wide mb-0.5">
              &copy; 2026 ALL CORE SOLUTION
            </p>
            <p className="text-[10px] font-medium text-slate-400 leading-tight">
              Developed by <span className="text-white font-bold">RAJ YADAV</span> <span className="bg-gradient-to-r from-orange-400 to-amber-300 bg-clip-text text-transparent font-bold">@ALLCORE SOLUTION</span>
            </p>
          </div>
        ) : (
          <div className="py-1 flex items-center justify-center" title="© 2026 ALL CORE SOLUTION - Developed by RAJ YADAV @ALLCORE SOLUTION">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
          </div>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
