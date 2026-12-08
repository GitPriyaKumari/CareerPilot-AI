
import { useCallback, useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  Trophy,
  Target,
  TrendingUp,
  Brain,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  Sparkles,
  LoaderCircle,
  RefreshCw,
  MessageSquareText,
  Lightbulb,
  BriefcaseBusiness,
  Award,
} from "lucide-react";

import api from "../services/api";

function parseEvaluation(value) {
  if (!value) return {};

  if (typeof value === "object") {
    return value;
  }

  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      return typeof parsed === "object" && parsed !== null
        ? parsed
        : { overallFeedback: value };
    } catch {
      return { overallFeedback: value };
    }
  }

  return {};
}

function getText(item) {
  if (typeof item === "string") return item;

  if (item && typeof item === "object") {
    return (
      item.description ||
      item.name ||
      item.skill ||
      item.feedback ||
      item.text ||
      JSON.stringify(item)
    );
  }

  return String(item ?? "");
}

function getScoreLabel(score) {
  if (score === null) return "Not available";
  if (score >= 85) return "Excellent performance";
  if (score >= 70) return "Good performance";
  if (score >= 50) return "Keep improving";
  return "More practice needed";
}

export default function InterviewResult() {
  const { sessionId } = useParams();

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchResult = useCallback(async () => {
    if (!sessionId) {
      setError("Interview session ID is missing.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        `/api/interview/result/${sessionId}`
      );

      setResult(response.data);
    } catch (err) {
      console.error("Could not fetch interview result:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load your interview results. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [sessionId]);

  useEffect(() => {
    fetchResult();
  }, [fetchResult]);

  if (loading) {
    return (
      <div className="result-loading">
        <LoaderCircle size={38} className="loading-spinner" />
        <h2>Preparing your report</h2>
        <p>Our AI is gathering your interview performance details.</p>
      </div>
    );
  }

  if (error || !result) {
    return (
      <div className="dashboard result-page">
        <div className="result-error">
          <AlertCircle size={35} />
          <h2>Results unavailable</h2>
          <p>{error || "No interview result was found."}</p>

          <button
            type="button"
            className="hero-button"
            onClick={fetchResult}
          >
            <RefreshCw size={17} />
            Try Again
          </button>

          <Link to="/interview" className="result-secondary-button">
            Back to Mock Interview
          </Link>
        </div>
      </div>
    );
  }

  const evaluation = parseEvaluation(result.evaluation);

  const scoreValue =
    evaluation.overallScore ??
    result.score ??
    result.overallScore ??
    result.totalScore ??
    null;

  const parsedScore =
    scoreValue !== null &&
    scoreValue !== "" &&
    !Number.isNaN(Number(scoreValue))
      ? Number(scoreValue)
      : null;

  const numericScore =
    parsedScore !== null
      ? Math.max(0, Math.min(100, parsedScore))
      : null;

  const strengths = Array.isArray(evaluation.overallStrengths)
    ? evaluation.overallStrengths
    : Array.isArray(evaluation.strengths)
      ? evaluation.strengths
      : [];

  const improvements = Array.isArray(evaluation.areasToImprove)
    ? evaluation.areasToImprove
    : Array.isArray(evaluation.improvements)
      ? evaluation.improvements
      : [];

  const questionEvaluations = Array.isArray(evaluation.evaluations)
    ? evaluation.evaluations
    : [];

  const questions = Array.isArray(result.questions)
    ? result.questions
    : typeof result.questions === "string"
      ? parseEvaluation(result.questions)
      : [];

  const answers = Array.isArray(result.answers)
    ? result.answers
    : typeof result.answers === "string"
      ? parseEvaluation(result.answers)
      : [];

  const overallFeedback =
    evaluation.overallFeedback ||
    evaluation.feedback ||
    "Your interview assessment has been retrieved.";

  const questionCount =
    result.totalQuestions ??
    (Array.isArray(questions) ? questions.length : null);

  const scoreLabel = getScoreLabel(numericScore);

  function getQuestionText(item) {
    if (typeof item === "string") return item;

    if (item && typeof item === "object") {
      return (
        item.question ||
        item.questionText ||
        item.text ||
        item.prompt ||
        JSON.stringify(item)
      );
    }

    return String(item ?? "");
  }

  function getAnswerText(item) {
    if (typeof item === "string") return item;

    if (item && typeof item === "object") {
      return item.answer || item.response || item.text || JSON.stringify(item);
    }

    return String(item ?? "");
  }

  function getQuestionAnswer(index) {
    const answerItem = answers[index];
    return answerItem ? getAnswerText(answerItem) : "";
  }

  return (
    <div className="dashboard result-page">
      <header className="page-heading">
        <div>
          <span className="eyebrow">YOUR PERFORMANCE REPORT</span>
          <h1>Interview Results</h1>
          <p>
            Every interview is a step towards your next opportunity.
          </p>
        </div>

        <div className="page-heading-icon">
          <Trophy size={25} />
        </div>
      </header>

      <section className="result-hero">
        <div className="result-trophy">
          <Trophy size={45} />
        </div>

        <span className="hero-tag">
          <Sparkles size={14} />
          SESSION COMPLETED
        </span>

        <h2>You've completed your interview!</h2>

        <p>
          Take a look at your performance and discover where to improve.
        </p>

        <div className="result-score">
          <div
            className="result-score-ring"
            style={{
              "--score-progress": `${numericScore ?? 0}%`,
            }}
          >
            <div>
              <strong>
                {numericScore !== null ? `${numericScore}%` : "--"}
              </strong>
            </div>
          </div>

          <span>Overall Score</span>
          <small>{scoreLabel}</small>
        </div>
      </section>

      {(result.targetRole || result.interviewType || questionCount) && (
        <section className="result-session-info">
          {result.targetRole && (
            <div>
              <BriefcaseBusiness size={17} />
              <span>
                <small>Target Role</small>
                <strong>{result.targetRole}</strong>
              </span>
            </div>
          )}

          {result.interviewType && (
            <div>
              <Brain size={17} />
              <span>
                <small>Interview Type</small>
                <strong>{result.interviewType}</strong>
              </span>
            </div>
          )}

          {questionCount !== null && questionCount !== undefined && (
            <div>
              <MessageSquareText size={17} />
              <span>
                <small>Questions</small>
                <strong>{questionCount}</strong>
              </span>
            </div>
          )}
        </section>
      )}

      <section className="result-summary-grid">
        <div className="result-summary-card">
          <div className="summary-icon purple">
            <Target size={21} />
          </div>
          <span>Overall Score</span>
          <h3>{numericScore !== null ? `${numericScore}%` : "--"}</h3>
        </div>

        <div className="result-summary-card">
          <div className="summary-icon green">
            <CheckCircle2 size={21} />
          </div>
          <span>Strengths Identified</span>
          <h3>{strengths.length}</h3>
        </div>

        <div className="result-summary-card">
          <div className="summary-icon orange">
            <TrendingUp size={21} />
          </div>
          <span>Improvement Areas</span>
          <h3>{improvements.length}</h3>
        </div>
      </section>

      <section className="result-panel">
        <div className="section-heading">
          <div>
            <span className="eyebrow">AI ASSESSMENT</span>
            <h2>Overall Feedback</h2>
          </div>

          <Brain size={23} />
        </div>

        <p className="result-feedback">{getText(overallFeedback)}</p>
      </section>

      <section className="result-details-grid">
        <div className="result-panel">
          <h2>
            <CheckCircle2 size={19} />
            Your Strengths
          </h2>

          {strengths.length > 0 ? (
            <ul>
              {strengths.map((item, index) => (
                <li key={index}>
                  <CheckCircle2 size={16} />
                  {getText(item)}
                </li>
              ))}
            </ul>
          ) : (
            <p className="result-muted">
              No strengths were identified in this interview.
            </p>
          )}
        </div>

        <div className="result-panel">
          <h2>
            <TrendingUp size={19} />
            Areas to Improve
          </h2>

          {improvements.length > 0 ? (
            <ul>
              {improvements.map((item, index) => (
                <li key={index}>
                  <Target size={16} />
                  {getText(item)}
                </li>
              ))}
            </ul>
          ) : (
            <p className="result-muted">
              No improvement areas were provided.
            </p>
          )}
        </div>
      </section>

      {questionEvaluations.length > 0 && (
        <section className="result-panel question-evaluations">
          <div className="section-heading">
            <div>
              <span className="eyebrow">DETAILED ASSESSMENT</span>
              <h2>Question-wise Performance</h2>
            </div>

            <MessageSquareText size={23} />
          </div>

          {questionEvaluations.map((item, index) => (
            <div className="question-evaluation-card" key={index}>
              <div className="question-evaluation-header">
                <h3>
                  Question {item.questionNumber ?? index + 1}
                </h3>

                {item.score !== undefined && (
                  <span className="question-score">
                    {item.score}/{item.maxScore ?? 10}
                  </span>
                )}
              </div>

              {(item.question || questions[index]) && (
                <div className="evaluation-section">
                  <h4>Question</h4>
                  <p>
                    {item.question
                      ? getQuestionText(item.question)
                      : getQuestionText(questions[index])}
                  </p>
                </div>
              )}

              {getQuestionAnswer(index) && (
                <div className="evaluation-section">
                  <h4>Your Answer</h4>
                  <p>{getQuestionAnswer(index)}</p>
                </div>
              )}

              {item.correctness && (
                <p className="question-correctness">
                  {item.correctness}
                </p>
              )}

              {item.feedback && (
                <div className="evaluation-section">
                  <h4>
                    <Brain size={16} />
                    AI Feedback
                  </h4>
                  <p>{getText(item.feedback)}</p>
                </div>
              )}

              {Array.isArray(item.strengths) &&
                item.strengths.length > 0 && (
                  <div className="evaluation-section">
                    <h4>
                      <CheckCircle2 size={16} />
                      Strengths
                    </h4>
                    <ul>
                      {item.strengths.map((strength, i) => (
                        <li key={i}>{getText(strength)}</li>
                      ))}
                    </ul>
                  </div>
                )}

              {Array.isArray(item.improvements) &&
                item.improvements.length > 0 && (
                  <div className="evaluation-section">
                    <h4>
                      <Target size={16} />
                      Suggestions
                    </h4>
                    <ul>
                      {item.improvements.map((improvement, i) => (
                        <li key={i}>{getText(improvement)}</li>
                      ))}
                    </ul>
                  </div>
                )}

              {item.idealAnswer && (
                <div className="evaluation-section ideal-answer">
                  <h4>
                    <Lightbulb size={16} />
                    Ideal Answer
                  </h4>
                  <p>{getText(item.idealAnswer)}</p>
                </div>
              )}
            </div>
          ))}
        </section>
      )}

      <div className="result-actions">
        <Link to="/interview" className="hero-button">
          Practice Again
          <RefreshCw size={17} />
        </Link>

        <Link to="/" className="result-secondary-button">
          <ArrowLeft size={16} />
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
}
