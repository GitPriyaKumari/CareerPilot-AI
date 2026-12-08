
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bell,
  ShieldCheck,
  Palette,
  Lock,
  LogOut,
  UserRound,
  ChevronRight,
} from "lucide-react";
import "../styles/Settings.css";

function applyTheme(value) {
  const selectedTheme =
    value === "system"
      ? window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light"
      : value;

  document.documentElement.setAttribute("data-theme", selectedTheme);
}

function Settings() {
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState(() => ({
    email: localStorage.getItem("settings_email") !== "false",
    interview: localStorage.getItem("settings_interview") !== "false",
    resume: localStorage.getItem("settings_resume") !== "false",
  }));

  const [theme, setTheme] = useState(
    () => localStorage.getItem("settings_theme") || "light"
  );

  useEffect(() => {
    applyTheme(theme);

    if (theme !== "system") return;

    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handleSystemTheme = () => applyTheme("system");

    mediaQuery.addEventListener("change", handleSystemTheme);

    return () => {
      mediaQuery.removeEventListener("change", handleSystemTheme);
    };
  }, [theme]);

  function updateNotification(key) {
    setNotifications((previous) => {
      const updated = { ...previous, [key]: !previous[key] };
      localStorage.setItem(`settings_${key}`, String(updated[key]));
      return updated;
    });
  }

  function updateTheme(value) {
    setTheme(value);
    localStorage.setItem("settings_theme", value);
  }

  function handleLogout() {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    navigate("/login", { replace: true });
  }

  return (
    <div className="settings-page">
      <div className="settings-heading">
        <div>
          <h1>Settings</h1>
          <p>Manage your account and application preferences.</p>
        </div>
      </div>

      <section className="settings-section">
        <div className="settings-section-heading">
          <UserRound />
          <div>
            <h2>Account</h2>
            <p>Your account information and security.</p>
          </div>
        </div>

        <div className="settings-item">
          <div>
            <h3>Profile information</h3>
            <p>Manage your personal information.</p>
          </div>
          <button onClick={() => navigate("/profile")}>
            View profile <ChevronRight size={18} />
          </button>
        </div>

        <div className="settings-item">
          <div>
            <h3>Password and security</h3>
            <p>Password updates are not connected yet.</p>
          </div>
          <Lock size={20} />
        </div>
      </section>

      <section className="settings-section">
        <div className="settings-section-heading">
          <Bell />
          <div>
            <h2>Notifications</h2>
            <p>Choose your notification preferences.</p>
          </div>
        </div>

        {[
          {
            key: "email",
            title: "Email notifications",
            description: "Receive important account updates.",
          },
          {
            key: "interview",
            title: "Interview reminders",
            description: "Keep track of interview preparation.",
          },
          {
            key: "resume",
            title: "Resume updates",
            description: "Keep track of resume analysis updates.",
          },
        ].map((item) => (
          <div className="settings-item" key={item.key}>
            <div>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </div>
            <button
              type="button"
              className={`settings-toggle ${
                notifications[item.key] ? "active" : ""
              }`}
              onClick={() => updateNotification(item.key)}
              aria-label={`Toggle ${item.title}`}
              aria-pressed={notifications[item.key]}
            >
              <span />
            </button>
          </div>
        ))}
      </section>

      <section className="settings-section">
        <div className="settings-section-heading">
          <Palette />
          <div>
            <h2>Appearance</h2>
            <p>Customize your application theme.</p>
          </div>
        </div>

        <div className="settings-item">
          <div>
            <h3>Theme preference</h3>
            <p>Choose light, dark, or system appearance.</p>
          </div>
          <select
            value={theme}
            onChange={(event) => updateTheme(event.target.value)}
          >
            <option value="light">Light</option>
            <option value="dark">Dark</option>
            <option value="system">System default</option>
          </select>
        </div>
      </section>

      <section className="settings-section">
        <div className="settings-section-heading">
          <ShieldCheck />
          <div>
            <h2>Session and security</h2>
            <p>Manage your current session.</p>
          </div>
        </div>

        <div className="settings-item">
          <div>
            <h3>Log out</h3>
            <p>Sign out of your CareerPilot AI account.</p>
          </div>
          <button
            className="settings-logout"
            onClick={handleLogout}
            type="button"
          >
            <LogOut size={17} /> Log out
          </button>
        </div>
      </section>
    </div>
  );
}

export default Settings;
