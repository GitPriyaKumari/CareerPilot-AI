
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  History,
  BriefcaseBusiness,
  CalendarDays,
  Trophy,
  ArrowRight,
  LoaderCircle,
  AlertCircle,
  RefreshCw,
  ClipboardList
} from "lucide-react";

import api from "../services/api";

export default function InterviewHistory() {
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function fetchInterviews() {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/api/interview/my-interviews");

      setInterviews(
        Array.isArray(response.data) ? response.data : []
      );
    } catch (err) {
      console.error("Could not fetch interview history:", err);
      setError(
        err.response?.data?.message ||
        "Unable to load your interview history."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchInterviews();
  }, []);

  function formatDate(date) {
    if (!date) return "Date unavailable";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Date unavailable";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  }

  return (
    <div className="dashboard interview-history-page">
      <header className="page-heading">
        <div>
          <span className="eyebrow">YOUR PRACTICE JOURNEY</span>
          <h1>Interview History</h1>
          <p>Review your previous interviews and track your progress.</p>
        </div>

        <div className="page-heading-icon">
          <History size={25} />
        </div>
      </header>

      {loading ? (
        <div className="result-loading">
          <LoaderCircle size={38} className="loading-spinner" />
          <h2>Loading your interviews</h2>
          <p>Fetching your previous practice sessions.</p>
        </div>
      ) : error ? (
        <div className="result-error">
          <AlertCircle size={35} />
          <h2>History unavailable</h2>
          <p>{error}</p>

          <button className="hero-button" onClick={fetchInterviews}>
            <RefreshCw size={17} />
            Try Again
          </button>
        </div>
      ) : interviews.length === 0 ? (
        <section className="result-panel history-empty">
          <ClipboardList size={45} />
          <h2>No interviews yet</h2>
          <p>
            Your completed and pending interview sessions will appear here.
          </p>

          <Link to="/interview" className="hero-button">
            Start an Interview
            <ArrowRight size={17} />
          </Link>
        </section>
      ) : (
        <section className="history-list">
          {interviews.map((interview) => {
            const completed = interview.status === "COMPLETED";

            return (
              <article
                className="result-panel history-card"
                key={interview.id}
              >
                <div className="history-card-main">
                  <div className="history-card-icon">
                    <BriefcaseBusiness size={23} />
                  </div>

                  <div>
                    <h2>{interview.targetRole || "Mock Interview"}</h2>

                    <p className="history-type">
                      {interview.interviewType || "General"} Interview
                    </p>

                    <div className="history-meta">
                      <span>
                        <CalendarDays size={15} />
                        {formatDate(interview.createdAt)}
                      </span>

                      <span>
                        <ClipboardList size={15} />
                        {interview.totalQuestions ?? 0} Questions
                      </span>
                    </div>
                  </div>
                </div>

                <div className="history-card-right">
                  <span
                    className={
                      completed
                        ? "history-status completed"
                        : "history-status pending"
                    }
                  >
                    {interview.status || "PENDING"}
                  </span>

                  {completed && (
                    <span className="history-score">
                      <Trophy size={16} />
                      {interview.score ?? 0}%
                    </span>
                  )}

                  {completed ? (
                    <Link
                      to={`/interview-result/${interview.id}`}
                      className="hero-button"
                    >
                      View Results
                      <ArrowRight size={16} />
                    </Link>
                  ) : (
                    <span className="history-pending-text">
                      Not submitted yet
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </section>
      )}

      <div className="result-actions">
        <Link to="/interview" className="hero-button">
          Start New Interview
          <ArrowRight size={17} />
        </Link>
      </div>
    </div>
  );
}
