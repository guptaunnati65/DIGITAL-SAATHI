import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

import Home from './pages/Home';
import About from './pages/About';
import Login from './pages/Login';
import Register from './pages/Register';
import VolunteerRegister from './pages/VolunteerRegister';
import AdminLogin from './pages/AdminLogin';

import StudentDashboard from './pages/StudentDashboard';
import CreateRequest from './pages/CreateRequest';
import MyRequests from './pages/MyRequests';
import RequestDetails from './pages/RequestDetails';
import TrackRequest from './pages/TrackRequest';
import Feedback from './pages/Feedback';
import Profile from './pages/Profile';

import VolunteerDashboard from './pages/VolunteerDashboard';
import AvailableRequests from './pages/AvailableRequests';
import AcceptedRequests from './pages/AcceptedRequests';
import VolunteerProfile from './pages/VolunteerProfile';

import AdminDashboard from './pages/AdminDashboard';
import ManageUsers from './pages/ManageUsers';
import ManageVolunteers from './pages/ManageVolunteers';
import ManageRequests from './pages/ManageRequests';
import ManageFeedback from './pages/ManageFeedback';

import NotFound from './pages/NotFound';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,
            style: {
              borderRadius: '12px',
              fontSize: '14px',
            },
          }}
        />
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/register/student" element={<Register />} />
          <Route path="/register/volunteer" element={<VolunteerRegister />} />
          <Route path="/admin/login" element={<AdminLogin />} />

          {/* Shared Authenticated Routes */}
          <Route element={<ProtectedRoute allowedRoles={['student', 'volunteer', 'admin']} />}>
            <Route path="/requests/:id" element={<RequestDetails />} />
            <Route path="/track-request" element={<TrackRequest />} />
            <Route path="/track-request/:id" element={<TrackRequest />} />
            <Route path="/feedback" element={<Feedback />} />
            <Route path="/profile" element={<Profile />} />
          </Route>

          {/* Student Routes */}
          <Route element={<ProtectedRoute allowedRoles={['student']} />}>
            <Route path="/student/dashboard" element={<StudentDashboard />} />
            <Route path="/student/create-request" element={<CreateRequest />} />
            <Route path="/student/my-requests" element={<MyRequests />} />
          </Route>

          {/* Volunteer Routes */}
          <Route element={<ProtectedRoute allowedRoles={['volunteer']} />}>
            <Route path="/volunteer/dashboard" element={<VolunteerDashboard />} />
            <Route path="/volunteer/available-requests" element={<AvailableRequests />} />
            <Route path="/volunteer/accepted-requests" element={<AcceptedRequests />} />
            <Route path="/volunteer/profile" element={<VolunteerProfile />} />
          </Route>

          {/* Admin Routes */}
          <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/admin/users" element={<ManageUsers />} />
            <Route path="/admin/volunteers" element={<ManageVolunteers />} />
            <Route path="/admin/requests" element={<ManageRequests />} />
            <Route path="/admin/feedback" element={<ManageFeedback />} />
          </Route>

          {/* 404 Fallback */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
