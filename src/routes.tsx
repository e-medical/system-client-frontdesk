import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import FrontdeskDashboard from "./layout/FrontdeskDashboard.tsx";
import Dashboard from "./pages/Dashboard.tsx";
import Settings from "./pages/Settings.tsx";
import Verification from "./interceptor/Verification.tsx";
import NotFoundpage from "./pages/NotFoundPage.tsx";

export default function AppRoutes() {
    return (
        <Router>
            <Routes>
                <Route path="/" element={<Navigate to="/process/security/verification" replace />} />

                {/* Verification page */}
                <Route path="/process/security/verification" element={<Verification />} />
                <Route path="/process/frontdesk" element={<FrontdeskDashboard/>}>
                    {/* Child pages that will render inside <Outlet /> */}
                    <Route path="/process/frontdesk" element={<Dashboard/>} />
                    <Route path="/process/frontdesk/dashboard" element={<Dashboard/>} />
                    <Route path="/process/frontdesk/settings" element={<Settings/>} />
                </Route>
                <Route path="*" element={<NotFoundpage />} />
            </Routes>
        </Router>
    );
}
