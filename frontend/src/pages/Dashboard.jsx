
import { useEffect, useMemo, useState } from "react";
import {
  FileText,
  Brain,
  Mic,
  TrendingUp,
  ArrowUpRight,
  Sparkles,
  Target,
  Zap,
  GraduationCap,
  ChartNoAxesCombined,
  Clock3,
  RefreshCw,
  Activity,
  AlertCircle
} from "lucide-react";

import { Link } from "react-router-dom";
import api from "../services/api";
import "../styles/Dashboard.css";

const actions = [
  {
    title: "Resume Analyzer",
    description: "Upload your resume and get AI-powered feedback to improve it.",
    icon: FileText,
    path: "/resume",
    color: "violet",
    label: "RESUME"
  },
  {
    title: "Skill Gap Analysis",
    description: "Identify skills to improve and plan your learning roadmap.",
    icon: Brain,
    path: "/skills",
    color: "blue",
    label: "SKILLS"
  },
  {
    title: "Mock Interview",
    description: "Practice technical interviews and prepare for your next opportunity.",
    icon: Mic,
    path: "/interview",
    color: "orange",
    label: "INTERVIEW"
  }
];

const formatDate = (dateValue) => {
  if (!dateValue) return "Date unavailable";

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) return "Date unavailable";

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
};

const calculateAverage = (items, field) => {
  const scores = items
    .map((item) => Number(item[field]))
    .filter((score) => Number.isFinite(score) && score >= 0);

  if (scores.length === 0) return null;

  return Math.round(
    scores.reduce((total, score) => total + score, 0) / scores.length
  );
};

function Dashboard() {
  const [resumes, setResumes] = useState([]);
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboardData = async () => {
    setLoading(true);
    setError("");

    try {
      const [resumeResponse, interviewResponse] = await Promise.all([
        api.get("/api/resume/my-resumes"),
        api.get("/api/interview/my-interviews")
      ]);

      setResumes(
        Array.isArray(resumeResponse.data) ? resumeResponse.data : []
      );

      setInterviews(
        Array.isArray(interviewResponse.data) ? interviewResponse.data : []
      );
    } catch (err) {
      console.error("Dashboard data loading failed:", err);

      setError(
        err.response?.status === 401 || err.response?.status === 403
          ? "Your session may have expired. Please log in again."
          : "Unable to load your dashboard data. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const averageResumeScore = useMemo(
    () => calculateAverage(resumes, "resumeScore"),
    [resumes]
  );

  const averageInterviewScore = useMemo(
    () => calculateAverage(interviews, "score"),
    [interviews]
  );

  const latestResume = useMemo(() => {
    return [...resumes].sort(
      (a, b) => new Date(b.uploadedAt || 0) - new Date(a.uploadedAt || 0)
    )[0];
  }, [resumes]);

  const recentActivities = useMemo(() => {
    const resumeActivities = resumes.map((resume) => ({
      id: `resume-${resume.id}`,
      title: resume.fileName || "Resume uploaded",
      subtitle:
        resume.resumeScore != null
          ? `Resume analysis score: ${resume.resumeScore}/100`
          : "Resume uploaded",
      date: resume.uploadedAt,
      type: "resume"
    }));

    const interviewActivities = interviews.map((interview) => ({
      id: `interview-${interview.id}`,
      title: interview.targetRole
        ? `Mock interview: ${interview.targetRole}`
        : "Mock interview session",
      subtitle:
        interview.score != null
          ? `Interview score: ${interview.score}`
          : interview.status || "Interview session created",
      date: interview.createdAt,
      type: "interview"
    }));

    return [...resumeActivities, ...interviewActivities]
      .sort(
        (a, b) =>
          new Date(b.date || 0).getTime() -
          new Date(a.date || 0).getTime()
      )
      .slice(0, 5);
  }, [resumes, interviews]);

  const stats = [
    {
      title: "Resumes Uploaded",
      value: resumes.length,
      description: "Your uploaded resumes",
      icon: FileText,
      color: "violet"
    },
    {
      title: "Interview Sessions",
      value: interviews.length,
      description: "Your practice sessions",
      icon: Mic,
      color: "blue"
    },
    {
      title: "Average Resume Score",
      value: averageResumeScore == null ? "—" : `${averageResumeScore}%`,
      description: "Based on available resume scores",
      icon: TrendingUp,
      color: "green"
    },
    {
      title: "Average Interview Score",
      value:
        averageInterviewScore == null
          ? "—"
          : `${averageInterviewScore}`,
      description: "Based on available interview scores",
      icon: Target,
      color: "orange"
    }
  ];

  return (
    <div className="db-page">

      <header className="db-header">
        <div>
          <span className="db-eyebrow">
            <Sparkles size={13} /> YOUR PERSONAL CAREER SPACE
          </span>

          <h1>Welcome back, Priya <span>✦</span></h1>

          <p>
            Your next opportunity starts with what you do today.
          </p>
        </div>

        <div className="db-profile">
          <div className="db-avatar">P</div>
          <div>
            <strong>Priya Kumari</strong>
            <span>AI &amp; ML Student</span>
          </div>
        </div>
      </header>

      <section className="db-hero">
        <div className="db-hero-content">
          <span className="db-pill">
            <Sparkles size={14} /> YOUR AI CAREER COMPANION
          </span>

          <h2>
            Don't just dream
            <br />
            about your future.
            <br />
            <span>Build it.</span>
          </h2>

          <p>
            Turn your potential into progress. Analyze your resume,
            discover skill gaps and become interview-ready.
          </p>

          <Link to="/resume" className="db-primary-button">
            Analyze My Resume <ArrowUpRight size={17} />
          </Link>
        </div>

        <div className="db-hero-art">
          <div className="db-orbit db-orbit-one"></div>
          <div className="db-orbit db-orbit-two"></div>

          <div className="db-glass-card">
            <Sparkles size={32} />
            <h3>CareerPilot AI</h3>
            <p>Your potential, upgraded.</p>

            <div className="db-card-line"></div>

            <div className="db-card-bottom">
              <span>YOUR JOURNEY</span>
              <Zap size={17} />
            </div>
          </div>

          <div className="db-floating db-floating-top">
            <Target size={16} /> Set your goals
          </div>

          <div className="db-floating db-floating-bottom">
            <GraduationCap size={17} /> Grow every day
          </div>
        </div>
      </section>

      <section className="db-overview">
        <div className="db-section-heading">
          <div>
            <span className="db-eyebrow">YOUR PERFORMANCE</span>
            <h2>Your Overview</h2>
            <p>Your career preparation workspace at a glance.</p>
          </div>

          <button
            className="db-refresh-button"
            onClick={fetchDashboardData}
            disabled={loading}
            type="button"
          >
            <RefreshCw size={15} className={loading ? "db-spinning" : ""} />
            Refresh
          </button>
        </div>

        {error && (
          <div className="db-error">
            <AlertCircle size={17} />
            <span>{error}</span>
            <button type="button" onClick={fetchDashboardData}>
              Try again
            </button>
          </div>
        )}

        <div className="db-stats-grid">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div className="db-stat-card" key={stat.title}>
                <div className="db-stat-top">
                  <span>{stat.title}</span>
                  <div className={`db-stat-icon ${stat.color}`}>
                    <Icon size={19} />
                  </div>
                </div>

                <h3>
                  {loading ? (
                    <span className="db-skeleton"></span>
                  ) : (
                    stat.value
                  )}
                </h3>

                <p>{stat.description}</p>
              </div>
            );
          })}
        </div>

        <p className="db-data-note">
          <ChartNoAxesCombined size={14} />
          Statistics are calculated from your saved resume and interview records.
        </p>
      </section>

      <section className="db-actions-section">
        <div className="db-section-heading">
          <div>
            <span className="db-eyebrow">MAKE YOUR NEXT MOVE</span>
            <h2>Explore your workspace</h2>
            <p>Everything you need to move closer to your career goals.</p>
          </div>
        </div>

        <div className="db-actions-grid">
          {actions.map((action) => {
            const Icon = action.icon;

            return (
              <Link
                to={action.path}
                className="db-action-card"
                key={action.title}
              >
                <div className={`db-action-icon ${action.color}`}>
                  <Icon size={22} />
                </div>

                <span className="db-action-label">{action.label}</span>

                <h3>{action.title}</h3>
                <p>{action.description}</p>

                <div className="db-action-footer">
                  <span>Explore now</span>
                  <ArrowUpRight size={17} />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="db-activity-card">
        <div className="db-activity-heading">
          <div>
            <span className="db-eyebrow">YOUR LATEST UPDATES</span>
            <h2>Recent Activity</h2>
            <p>Keep track of your latest career preparation activities.</p>
          </div>

          <div className="db-activity-icon">
            <Activity size={21} />
          </div>
        </div>

        {loading ? (
          <div className="db-activity-empty">
            <RefreshCw size={22} className="db-spinning" />
            <p>Loading your recent activity...</p>
          </div>
        ) : recentActivities.length === 0 ? (
          <div className="db-activity-empty">
            <div className="db-empty-icon">
              <Sparkles size={23} />
            </div>

            <h3>Your journey begins here.</h3>

            <p>
              Upload your first resume or start a mock interview.
              Your recent activities will appear here.
            </p>

            <Link to="/resume" className="db-progress-button">
              Upload Your Resume <ArrowUpRight size={16} />
            </Link>
          </div>
        ) : (
          <div className="db-activity-list">
            {recentActivities.map((activity) => (
              <div className="db-activity-item" key={activity.id}>
                <div
                  className={`db-activity-item-icon ${
                    activity.type === "resume" ? "violet" : "blue"
                  }`}
                >
                  {activity.type === "resume" ? (
                    <FileText size={18} />
                  ) : (
                    <Mic size={18} />
                  )}
                </div>

                <div className="db-activity-details">
                  <h3>{activity.title}</h3>
                  <p>{activity.subtitle}</p>
                </div>

                <span className="db-activity-date">
                  <Clock3 size={13} />
                  {formatDate(activity.date)}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {latestResume && (
        <section className="db-latest-resume">
          <div className="db-latest-resume-icon">
            <FileText size={22} />
          </div>

          <div className="db-latest-resume-info">
            <span className="db-eyebrow">LATEST RESUME</span>
            <h3>{latestResume.fileName || "Uploaded resume"}</h3>
            <p>
              Uploaded on {formatDate(latestResume.uploadedAt)}
            </p>
          </div>

          <div className="db-latest-resume-score">
            <span>RESUME SCORE</span>
            <strong>
              {latestResume.resumeScore == null
                ? "Pending"
                : `${latestResume.resumeScore}/100`}
            </strong>
          </div>
        </section>
      )}

      <footer className="db-footer">
        <span>CAREERPILOT AI</span>
        <p>Designed to help you become career-ready.</p>
        <Sparkles size={15} />
      </footer>

    </div>
  );
}

export default Dashboard;
