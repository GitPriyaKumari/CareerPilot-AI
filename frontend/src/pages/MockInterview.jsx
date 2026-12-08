
import { useRef, useState } from "react";
import {
  Mic,
  Brain,
  Sparkles,
  Clock3,
  BriefcaseBusiness,
  ArrowRight,
  ArrowLeft,
  Send,
  CheckCircle2,
  Target,
  LoaderCircle,
  AlertCircle,
  MessageSquareText,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function getQuestionText(item) {
  if (typeof item === "string") {
    return item;
  }

  if (item && typeof item === "object") {
    return (
      item.question ||
      item.questionText ||
      item.text ||
      item.prompt ||
      item.title ||
      JSON.stringify(item)
    );
  }

  return String(item ?? "");
}

function MockInterview() {
  const navigate = useNavigate();

  const [started, setStarted] = useState(false);
  const [role, setRole] = useState("Java Backend Developer");
  const [type, setType] = useState("Technical");
  const [totalQuestions, setTotalQuestions] = useState("3");

  const [questions, setQuestions] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answer, setAnswer] = useState("");
  const [answers, setAnswers] = useState([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sessionId, setSessionId] = useState(null);

  const requestInProgress = useRef(false);

  async function startInterview() {
    if (requestInProgress.current || loading) return;

    const resumeId = localStorage.getItem("resumeId");

    if (!resumeId) {
      setError("Please upload and analyze your resume first.");
      return;
    }

    requestInProgress.current = true;
    setLoading(true);
    setError("");

    try {
      const response = await api.post(
        `/api/interview/generate/${resumeId}`,
        null,
        {
          params: {
            targetRole: role,
            interviewType: type,
            totalQuestions: Number(totalQuestions),
          },
        }
      );

      const data = response.data;

      if (!data.sessionId || !Array.isArray(data.questions)) {
        throw new Error(
          "The server did not return a valid interview session."
        );
      }

      if (data.questions.length === 0) {
        throw new Error("No interview questions were generated.");
      }

      if (data.questions.length !== Number(totalQuestions)) {
        throw new Error(
          `Expected ${totalQuestions} questions, but received ${data.questions.length}. Please try again.`
        );
      }

      setSessionId(data.sessionId);
      setQuestions(data.questions);
      setCurrentQuestion(0);
      setAnswers([]);
      setAnswer("");
      setStarted(true);
    } catch (err) {
      console.error("Interview generation failed:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Could not generate the interview. Please try again."
      );
    } finally {
      setLoading(false);
      requestInProgress.current = false;
    }
  }

  async function submitInterview(finalAnswers) {
    if (!sessionId) {
      setError("Interview session was not found. Please start again.");
      return;
    }

    if (requestInProgress.current || loading) return;

    requestInProgress.current = true;
    setLoading(true);
    setError("");

    try {
      const payload = {
        answers: finalAnswers.map((item, index) => ({
          questionNumber: index + 1,
          answer: item,
        })),
      };

      await api.post(`/api/interview/submit/${sessionId}`, payload);

      navigate(`/interview-result/${sessionId}`);
    } catch (err) {
      console.error("Interview submission failed:", err);

      setError(
        err.response?.data?.message ||
          "Could not submit your interview. Please try again."
      );
    } finally {
      setLoading(false);
      requestInProgress.current = false;
    }
  }

  function saveAnswer() {
    if (!answer.trim() || loading || requestInProgress.current) return;

    const updatedAnswers = [...answers, answer.trim()];

    if (currentQuestion + 1 < questions.length) {
      setAnswers(updatedAnswers);
      setAnswer("");
      setCurrentQuestion((previous) => previous + 1);
      setError("");
    } else {
      setAnswers(updatedAnswers);
      submitInterview(updatedAnswers);
    }
  }

  function resetInterview() {
    if (loading || requestInProgress.current) return;

    setStarted(false);
    setCurrentQuestion(0);
    setAnswer("");
    setAnswers([]);
    setQuestions([]);
    setSessionId(null);
    setError("");
  }

  const question = questions[currentQuestion];
  const progress = questions.length
    ? ((currentQuestion + 1) / questions.length) * 100
    : 0;

  return (
    <div className="dashboard mock-page">
      <header className="page-heading">
        <div>
          <span className="eyebrow">AI-POWERED INTERVIEW STUDIO</span>
          <h1>Mock Interview</h1>
          <p>Practice with purpose. Improve with every answer.</p>
        </div>

        <div className="page-heading-icon">
          <Mic size={25} />
        </div>
      </header>

      {!started ? (
        <>
          <section className="mock-hero">
            <div>
              <span className="hero-tag">
                <Sparkles size={14} />
                YOUR PERSONAL AI INTERVIEWER
              </span>

              <h2>
                Ready to ace your
                <br />
                <span>next interview?</span>
              </h2>

              <p>
                Build confidence, test your technical knowledge and prepare
                for real-world interviews using questions generated for your
                resume and target role.
              </p>
            </div>

            <div className="mock-hero-visual">
              <Brain size={90} strokeWidth={1.2} />
              <span>THINK. PRACTICE. SUCCEED.</span>
            </div>
          </section>

          <section className="interview-setup">
            <div className="section-heading">
              <div>
                <span className="eyebrow">PERSONALIZE YOUR SESSION</span>
                <h2>Set up your interview</h2>
                <p>Choose your preferences before we begin.</p>
              </div>

              <Target size={23} />
            </div>

            <div className="setup-grid">
              <label className="setup-field">
                <span>
                  <BriefcaseBusiness size={16} />
                  Target Role
                </span>

                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  disabled={loading}
                >
                  <option>Java Backend Developer</option>
                  <option>Full Stack Developer</option>
                  <option>Frontend Developer</option>
                  <option>Python Developer</option>
                  <option>AI/ML Engineer</option>
                  <option>Software Engineer</option>
                </select>
              </label>

              <label className="setup-field">
                <span>
                  <Brain size={16} />
                  Interview Type
                </span>

                <select
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  disabled={loading}
                >
                  <option>Technical</option>
                  <option>HR</option>
                  <option>Behavioral</option>
                  <option>Mixed</option>
                </select>
              </label>

              <label className="setup-field">
                <span>
                  <Clock3 size={16} />
                  Number of Questions
                </span>

                <select
                  value={totalQuestions}
                  onChange={(e) => setTotalQuestions(e.target.value)}
                  disabled={loading}
                >
                  <option value="3">3 Questions</option>
                  <option value="5">5 Questions</option>
                  <option value="10">10 Questions</option>
                </select>
              </label>
            </div>

            <div className="interview-setup-note">
              <CheckCircle2 size={17} />
              <p>
                Your interview questions will be generated using your uploaded
                resume and selected target role.
              </p>
            </div>

            <button
              type="button"
              className="start-interview-button"
              onClick={startInterview}
              disabled={loading}
            >
              {loading ? (
                <>
                  <LoaderCircle size={17} className="interview-spin" />
                  Generating your interview...
                </>
              ) : (
                <>
                  Start Interview
                  <ArrowRight size={18} />
                </>
              )}
            </button>

            {error && (
              <div className="interview-error-message" role="alert">
                <AlertCircle size={17} />
                <span>{error}</span>
              </div>
            )}
          </section>
        </>
      ) : (
        <section className="interview-room">
          <div className="interview-room-top">
            <div>
              <span className="eyebrow">LIVE PRACTICE SESSION</span>
              <h2>{role}</h2>
              <p className="interview-session-type">
                {type} interview · {questions.length} questions
              </p>
            </div>

            <span className="session-status">
              <span />
              IN PROGRESS
            </span>
          </div>

          <div className="question-progress">
            <div className="question-progress-label">
              <span>
                Question {currentQuestion + 1} of {questions.length}
              </span>
              <span>{Math.round(progress)}% completed</span>
            </div>

            <div
              className="question-track"
              role="progressbar"
              aria-valuenow={Math.round(progress)}
              aria-valuemin="0"
              aria-valuemax="100"
            >
              <div style={{ width: `${progress}%` }} />
            </div>
          </div>

          <div className="question-card">
            <span className="eyebrow">YOUR QUESTION</span>

            <h2>{getQuestionText(question)}</h2>

            <p>
              <MessageSquareText size={14} />
              {type} interview
            </p>
          </div>

          <label className="answer-field">
            <span>
              <MessageSquareText size={16} />
              Your Answer
            </span>

            <textarea
              rows="7"
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Structure your thoughts and write your answer here..."
              disabled={loading}
            />

            <small>
              Take your time. Focus on clarity, relevant concepts, and examples.
            </small>
          </label>

          {error && (
            <div className="interview-error-message" role="alert">
              <AlertCircle size={17} />
              <span>{error}</span>
            </div>
          )}

          <div className="interview-controls">
            <button
              type="button"
              className="back-interview-button"
              onClick={resetInterview}
              disabled={loading}
            >
              <ArrowLeft size={17} />
              Exit Interview
            </button>

            <button
              type="button"
              className="start-interview-button"
              onClick={saveAnswer}
              disabled={!answer.trim() || loading}
            >
              {loading ? (
                <>
                  <LoaderCircle size={17} className="interview-spin" />
                  Submitting...
                </>
              ) : currentQuestion + 1 === questions.length ? (
                <>
                  Submit Interview
                  <Send size={17} />
                </>
              ) : (
                <>
                  Next Question
                  <ArrowRight size={17} />
                </>
              )}
            </button>
          </div>
        </section>
      )}

      <div className="mock-tip">
        <CheckCircle2 size={19} />
        <p>
          Tip: Explain your approach clearly and support your answers with
          examples from your projects or experience.
        </p>
      </div>
    </div>
  );
}

export default MockInterview;
