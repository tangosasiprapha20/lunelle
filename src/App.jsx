
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import AuthProvider from "./auth/AuthProvider.jsx";
import { AuthGuard, PublicOnly, RoleGuard, RoleLandingRedirect } from "./auth/AuthGuards.jsx";
import { CareCheckProvider } from "./context/CareCheckStore.jsx";
import { CafeBookingsProvider } from "./context/CafeBookings.jsx";
import About from "./pages/About.jsx";
import AdminChecklist from "./pages/AdminChecklist.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";
import AdminUsers from "./pages/AdminUsers.jsx";
import Booking from "./pages/Booking.jsx";
import CareCheckAreas from "./pages/CareCheckAreas.jsx";
import CareCheckDashboard from "./pages/CareCheckDashboard.jsx";
import CareCheckHistory from "./pages/CareCheckHistory.jsx";
import CareCheckInspection from "./pages/CareCheckInspection.jsx";
import CareCheckReports from "./pages/CareCheckReports.jsx";
import CareCheckSettings from "./pages/CareCheckSettings.jsx";
import ChangePassword from "./pages/ChangePassword.jsx";
import Contact from "./pages/Contact.jsx";
import ExecutiveDashboard from "./pages/ExecutiveDashboard.jsx";
import Home from "./pages/Home.jsx";
import InspectorDashboard from "./pages/InspectorDashboard.jsx";
import ResetPassword from "./pages/ResetPassword.jsx";
import Reservations from "./pages/Reservations.jsx";
import PortalLanding from "./pages/PortalLanding.jsx";
import RoleLogin from "./pages/RoleLogin.jsx";
import Profile from "./pages/Profile.jsx";

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CareCheckProvider>
          <CafeBookingsProvider>
            <Routes>
              <Route path="/" element={<PublicOnly><PortalLanding /></PublicOnly>} />
              <Route path="/login/:portal" element={<PublicOnly><RoleLogin /></PublicOnly>} />
              <Route path="/reset-password" element={<ResetPassword />} />

              <Route element={<AuthGuard />}>
                <Route path="/change-password" element={<ChangePassword />} />
                <Route path="/dashboard" element={<RoleLandingRedirect />} />

                <Route element={<CareCheckDashboard />}>
                  <Route path="/profile" element={<Profile />} />

                  <Route path="/admin/dashboard" element={<RoleGuard roles={["admin"]}><AdminDashboard /></RoleGuard>} />
                  <Route path="/inspector/dashboard" element={<RoleGuard roles={["inspector"]}><InspectorDashboard /></RoleGuard>} />
                  <Route path="/executive/dashboard" element={<RoleGuard roles={["executive"]}><ExecutiveDashboard /></RoleGuard>} />
                  <Route path="/areas" element={<RoleGuard roles={["admin", "inspector", "executive"]}><CareCheckAreas /></RoleGuard>} />
                  <Route path="/inspection" element={<RoleGuard roles={["admin", "inspector"]}><CareCheckInspection /></RoleGuard>} />
                  <Route path="/history" element={<RoleGuard roles={["admin", "inspector", "executive"]}><CareCheckHistory /></RoleGuard>} />
                  <Route path="/reports" element={<RoleGuard roles={["admin", "executive"]}><CareCheckReports /></RoleGuard>} />
                  <Route path="/settings" element={<RoleGuard roles={["admin"]}><CareCheckSettings /></RoleGuard>} />
                  <Route path="/admin/users" element={<RoleGuard roles={["admin"]}><AdminUsers /></RoleGuard>} />
                  <Route path="/admin/checklists" element={<RoleGuard roles={["admin"]}><AdminChecklist /></RoleGuard>} />

                  <Route path="*" element={<RoleLandingRedirect />} />
                </Route>
              </Route>

              <Route path="/home" element={<Home />} />
              <Route path="/booking" element={<Booking />} />
              <Route path="/reservations" element={<Reservations />} />
              <Route path="/about" element={<About />} />
              <Route path="/contact" element={<Contact />} />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </CafeBookingsProvider>
        </CareCheckProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
