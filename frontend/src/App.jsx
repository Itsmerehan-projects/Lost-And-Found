import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { useDispatch } from 'react-redux';

import Home from './pages/Home';
import LostItems from './pages/LostItems';
import FoundItems from './pages/FoundItems';
import ReportItem from './pages/ReportItem';
import Login from './pages/Login';
import Register from './pages/Register';

import Navbar from './components/Navbar';

import AdminDashboard from './pages/AdminDashboard';
import UserDashboard from './pages/UserDashboard';
import ManageItems from './pages/ManageItems';
import ManageClaims from './pages/ManageClaims';
import ManageFaculty from './pages/ManageFaculty';
import FacultyDashboard from './pages/FacultyDashboard';

import Tracking from './pages/Tracking';
import Notifications from './pages/Notifications';

import { checkAuth } from './features/authSlice';

function AppContent() {
  const location = useLocation();

  const hideNavbar =
    location.pathname === '/login' ||
    location.pathname === '/register';

  return (
    <>
      {!hideNavbar && <Navbar />}

      <Routes>
        <Route path="/" element={<Home />} />

        <Route path="/lost" element={<LostItems />} />
        <Route path="/found" element={<FoundItems />} />
        <Route path="/report" element={<ReportItem />} />

        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Student Dashboard */}
        <Route path="/dashboard" element={<UserDashboard />} />

        {/* Admin Dashboard */}
        <Route path="/admin" element={<AdminDashboard />} />

        {/* Admin Management */}
        <Route path="/admin/items" element={<ManageItems />} />
        <Route path="/admin/claims" element={<ManageClaims />} />
        <Route path="/admin/faculty" element={<ManageFaculty />} />

        {/* Faculty Dashboard */}
        <Route path="/faculty" element={<FacultyDashboard />} />

        {/* Tracking */}
        <Route path="/tracking" element={<Tracking />} />

        {/* Notifications */}
        <Route path="/notifications" element={<Notifications />} />
      </Routes>
    </>
  );
}

function App() {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(checkAuth());
  }, [dispatch]);

  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;