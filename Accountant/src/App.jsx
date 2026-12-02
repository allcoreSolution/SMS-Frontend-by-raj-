import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import Loans from './pages/Loans';
import AddLoan from './pages/AddLoan';
import Leave from './pages/Leave';
import StudentList from './pages/StudentList';
import CollectFees from './pages/CollectFees';
import SearchDueFees from './pages/SearchDueFees';
import AssignFees from './pages/AssignFees';
import FeeGroups from './pages/FeeGroups';
import FeeTypes from './pages/FeeTypes';
import Income from './pages/Income';
import Expense from './pages/Expense';
import IncomeHeads from './pages/IncomeHeads';
import ExpenseHeads from './pages/ExpenseHeads';
import LeadDashboard from './pages/LeadDashboard';
import LeadPipeline from './pages/LeadPipeline';
import LeadSources from './pages/LeadSources';
import DayBook from './pages/DayBook';
import AddIncome from './pages/AddIncome';
import AddExpense from './pages/AddExpense';
import Settings from './pages/Settings';
import Notifications from './pages/Notifications';
import Login from './pages/Login';
import Logout from './pages/Logout';
import MainLayout from './layout/MainLayout';
import { authService } from './api/authService';
import PermissionGuard from './components/PermissionGuard';
import { configurePanelAuthStorage } from './utils/permissions';

configurePanelAuthStorage({
  userKeys: ['accountant_user', 'user'],
  tokenKeys: ['accountant_token', 'token']
});

const guard = (perms, element) => (
  <PermissionGuard permissions={perms} homePath="/accounts/dashboard">
    {element}
  </PermissionGuard>
);

// Smart AuthGate: redirect to dashboard if authenticated, or login if not
const AuthGate = () => {
  const isAuth = authService.isAuthenticated();
  return isAuth ? <Navigate to="/accounts/dashboard" replace /> : <Navigate to="/login" replace />;
};

const ProtectedRoute = ({ children }) => {
  const isAuth = authService.isAuthenticated();
  if (!isAuth) {
    return <Navigate to="/login" replace />;
  }
  return children ? children : <MainLayout />;
};

function App() {
  return (
    <Router basename={import.meta.env.BASE_URL}>
      <Routes>
        {/* Root & Android WebView launch paths */}
        <Route path="/" element={<AuthGate />} />
        <Route path="/index.html" element={<AuthGate />} />
        <Route path="/accounts/index.html" element={<Navigate to="/accounts/dashboard" replace />} />
        <Route path="/accountant/index.html" element={<Navigate to="/accounts/dashboard" replace />} />
        
        {/* Auth Routes (No Sidebar/Header) */}
        <Route path="/login" element={<Login />} />
        <Route path="/logout" element={<Logout />} />
        
        {/* Dashboard Routes (With Header/Sidebar) Protected */}
        <Route element={<ProtectedRoute><MainLayout /></ProtectedRoute>}>
          <Route path="/accounts/dashboard" element={<Dashboard />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/accounts" element={<Navigate to="/accounts/dashboard" replace />} />
          <Route path="/accountant" element={<Navigate to="/accounts/dashboard" replace />} />
          <Route path="/accountant/dashboard" element={<Dashboard />} />
          
          {/* Placeholder routes matching the dashboard links */}
          <Route path="/profile" element={<Profile />} />
          <Route path="/loans" element={<Loans />} />
          <Route path="/loans/add" element={<AddLoan />} />
          <Route path="/leave" element={<Leave />} />
          <Route path="/students" element={guard(['students', 'fees'], <StudentList />)} />

          {/* Accounts & Vouchers */}
          <Route path="/accounts/income" element={guard(['accounts.income.manage', 'accounts'], <Income />)} />
          <Route path="/accounts/expense" element={guard(['accounts.expense.manage', 'accounts'], <Expense />)} />
          <Route path="/accounts/income-heads" element={guard(['accounts.heads.manage', 'accounts'], <IncomeHeads />)} />
          <Route path="/accounts/expense-heads" element={guard(['accounts.heads.manage', 'accounts'], <ExpenseHeads />)} />
          <Route path="/accounts/day-book" element={guard(['accounts.reports.view', 'accounts'], <DayBook />)} />
          <Route path="/accounts/income/add" element={guard(['accounts.income.manage', 'accounts.create'], <AddIncome />)} />
          <Route path="/accounts/expense/add" element={guard(['accounts.expense.manage', 'accounts.create'], <AddExpense />)} />

          {/* Fees Management */}
          <Route path="/fees" element={<Navigate to="/fees/collect" replace />} />
          <Route path="/fees/collect" element={guard(['fees.collect.manage', 'fees'], <CollectFees />)} />
          <Route path="/student-fee-collection" element={<Navigate to="/fees/collect" replace />} />
          <Route path="/fees/due" element={guard(['fees.due.view', 'fees'], <SearchDueFees />)} />
          <Route path="/fees/assign" element={guard(['fees.assign.manage', 'fees'], <AssignFees />)} />
          <Route path="/fees/groups" element={guard(['fees.structure.manage', 'fees'], <FeeGroups />)} />
          <Route path="/fees/types" element={guard(['fees.structure.manage', 'fees'], <FeeTypes />)} />
          
          {/* Lead Management */}
          <Route path="/leads" element={<Navigate to="/leads/dashboard" replace />} />
          <Route path="/leads/dashboard" element={guard(['leads', 'front_office'], <LeadDashboard />)} />
          <Route path="/leads/pipeline" element={guard(['leads', 'front_office'], <LeadPipeline />)} />
          <Route path="/leads/sources" element={guard(['leads', 'front_office'], <LeadSources />)} />
          <Route path="/lead-dashboard" element={<Navigate to="/leads/dashboard" replace />} />
          <Route path="/lead-pipeline" element={<Navigate to="/leads/pipeline" replace />} />
          <Route path="/lead-sources" element={<Navigate to="/leads/sources" replace />} />

          <Route path="/settings" element={guard(['settings', 'accounts'], <Settings />)} />
          <Route path="/notifications" element={<Notifications />} />
        </Route>

        {/* Global Catch-all: check auth before redirect */}
        <Route path="*" element={<AuthGate />} />
      </Routes>
    </Router>
  );
}

export default App;
