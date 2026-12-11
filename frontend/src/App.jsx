
import { useEffect } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Outlet,
  useLocation,
} from "react-router-dom";

import Sidebar from "./components/Sidebar";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import ResumeAnalyzer from "./pages/ResumeAnalyzer";
import SkillGap from "./pages/SkillGap";
import MockInterview from "./pages/MockInterview";
import Settings from "./pages/Settings";
import InterviewHistory from "./pages/InterviewHistory";
import InterviewResult from "./pages/InterviewResult";
import Profile from "./pages/Profile";

import "./styles/style.css";

// Protect application routes
function ProtectedRoute() {
  const location = useLocation();
  const accessToken = localStorage.getItem("accessToken");

  if (!accessToken) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    );
  }

  return <Outlet />;
}

// Application layout
function AppLayout() {
  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}

// Theme handling
function ThemeHandler() {
  useEffect(() => {
    const savedTheme = localStorage.getItem("settings_theme") || "system";

    const applyTheme = () => {
      let theme = savedTheme;

      if (theme === "system") {
        theme = window.matchMedia("(prefers-color-scheme: dark)").matches
          ? "dark"
          : "light";
      }

      document.documentElement.setAttribute("data-theme", theme);
    };

    applyTheme();
  }, []);

  return null;
}

function App() {
  return (
    <BrowserRouter>
      <ThemeHandler />

      <Routes>
        {/* Public route */}
        <Route path="/login" element={<Login />} />

        {/* Protected application routes */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/resume" element={<ResumeAnalyzer />} />
            <Route path="/skills" element={<SkillGap />} />
            <Route path="/interview" element={<MockInterview />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/interview-history" element={<InterviewHistory />} />
            <Route
              path="/interview-result/:sessionId"
              element={<InterviewResult />}
            />
            <Route path="/profile" element={<Profile />} />
          </Route>
        </Route>

        {/* Unknown routes */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
