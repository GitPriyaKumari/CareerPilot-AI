
import {
  LayoutDashboard,
  FileText,
  Brain,
  Mic,
  History,
  Settings,
  LogOut,
  Sparkles,
  ChevronRight,
  UserRound
} from "lucide-react";

import { NavLink, useNavigate } from "react-router-dom";

const menuItems = [
  { name: "Dashboard", icon: LayoutDashboard, path: "/" },
  { name: "Resume Analyzer", icon: FileText, path: "/resume" },
  { name: "Skill Gap Analysis", icon: Brain, path: "/skills" },
  { name: "Mock Interview", icon: Mic, path: "/interview" },
  { name: "Interview History", icon: History, path: "/interview-history" },
  { name: "My Profile", icon: UserRound, path: "/profile" }
];

function Sidebar() {
  const navigate = useNavigate();

  function handleLogout() {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    navigate("/login");
  }

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-icon">
          <Sparkles size={23} />
        </div>

        <div>
          <h2>CareerPilot<span>.</span></h2>
          <p>AI CAREER COMPANION</p>
        </div>
      </div>

      <div className="sidebar-section">
        <span className="sidebar-label">WORKSPACE</span>

        <nav className="sidebar-menu">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                to={item.path}
                key={item.name}
                end={item.path === "/"}
                className={({ isActive }) =>
                  `sidebar-link ${isActive ? "active" : ""}`
                }
              >
                <Icon size={19} />
                <span>{item.name}</span>
                <ChevronRight className="nav-chevron" size={15} />
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="sidebar-bottom">
        <span className="sidebar-label">PREFERENCES</span>

        <NavLink
          to="/settings"
          className={({ isActive }) =>
            `sidebar-link ${isActive ? "active" : ""}`
          }
        >
          <Settings size={19} />
          <span>Settings</span>
          <ChevronRight className="nav-chevron" size={15} />
        </NavLink>

        <div className="sidebar-user">
          <div className="user-avatar">P</div>

          <div className="user-info">
            <h4>Priya Kumari</h4>
            <span>
              <span className="online-dot"></span> Free Account
            </span>
          </div>

          <button
            className="sidebar-logout"
            onClick={handleLogout}
            title="Logout"
          >
            <LogOut size={18} />
          </button>
        </div>

        <div className="sidebar-version">
          <Sparkles size={14} />
          <span>Made for your next big move.</span>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
