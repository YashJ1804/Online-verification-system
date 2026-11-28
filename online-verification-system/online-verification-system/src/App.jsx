import { Routes, Route, Navigate } from 'react-router-dom'

import { AuthProvider, useAuth } from './context/AuthContext'
import ProtectedRoute from './routes/ProtectedRoute'

import Home from './pages/public/Home'
import Login from './pages/public/Login'
import Register from './pages/public/Register'
import VerifyCertificate from './pages/public/VerifyCertificate'

import ApplicantLayout from './layouts/ApplicantLayout'
import ApplicantDashboard from './pages/applicant/Dashboard'
import Instruments from './pages/applicant/Instruments'
import RegisterInstrument from './pages/applicant/RegisterInstrument'
import NewApplication from './pages/applicant/NewApplication'
import Applications from './pages/applicant/Applications'
import VerificationHistory from './pages/applicant/VerificationHistory'
import ApplicantCertificates from './pages/applicant/Certificates'
import Profile from './pages/applicant/Profile'

import InspectorLayout from './layouts/InspectorLayout'
import InspectorDashboard from './pages/inspector/Dashboard'
import InspectorAssignments from './pages/inspector/Assignments'

import AdminLayout from './layouts/AdminLayout'
import AdminDashboard from './pages/admin/Dashboard'
import AdminApplications from './pages/admin/Applications'
import AdminInstruments from './pages/admin/Instruments'
import AdminApplicants from './pages/admin/Applicants'
import AdminCertificates from './pages/admin/Certificates'

function RootRedirect() {
  const { user } = useAuth()

  if (!user) return <Home />

  const target =
    user.role === 'admin'
      ? '/admin/dashboard'
      : user.role === 'inspector'
      ? '/inspector/dashboard'
      : '/applicant/dashboard'

  return <Navigate to={target} replace />
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<RootRedirect />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/verify" element={<VerifyCertificate />} />
      <Route path="/verify/:certificateNumber" element={<VerifyCertificate />} />

      {/* Applicant Routes */}
      <Route element={<ProtectedRoute allowedRole="applicant" />}>
        <Route element={<ApplicantLayout />}>
          <Route path="/applicant/dashboard" element={<ApplicantDashboard />} />
          <Route path="/applicant/instruments" element={<Instruments />} />
          <Route path="/applicant/instruments/new" element={<RegisterInstrument />} />
          <Route path="/applicant/applications" element={<Applications />} />
          <Route path="/applicant/applications/new" element={<NewApplication />} />
          <Route path="/applicant/certificates" element={<ApplicantCertificates />} />
          <Route path="/applicant/verification-history" element={<VerificationHistory />} />
          <Route path="/applicant/profile" element={<Profile />} />
        </Route>
      </Route>

      {/* Inspector Routes */}
      <Route element={<ProtectedRoute allowedRole="inspector" />}>
        <Route element={<InspectorLayout />}>
          <Route path="/inspector/dashboard" element={<InspectorDashboard />} />
          <Route path="/inspector/assignments" element={<InspectorAssignments />} />
        </Route>
      </Route>

      {/* Admin Routes */}
      <Route element={<ProtectedRoute allowedRole="admin" />}>
        <Route element={<AdminLayout />}>
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/applications" element={<AdminApplications />} />
          <Route path="/admin/instruments" element={<AdminInstruments />} />
          <Route path="/admin/applicants" element={<AdminApplicants />} />
          <Route path="/admin/certificates" element={<AdminCertificates />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  )
}
