
import { useEffect, useState } from "react";
import {
  ArrowRight,
  Brain,
  CheckCircle2,
  ChevronRight,
  CircleHelp,
  Code2,
  Cloud,
  Database,
  GraduationCap,
  Layers3,
  Lightbulb,
  LoaderCircle,
  Network,
  RefreshCw,
  Sparkles,
  Target,
  TrendingUp,
  XCircle
} from "lucide-react";
import { Link } from "react-router-dom";
import api from "../services/api";
import "../styles/SkillGap.css";

function parseAnalysis(value) {
  if (!value) return null;

  if (typeof value === "object") return value;

  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

function getRoadmapDetails(item, index) {
  if (typeof item === "string") {
    return {
      title: item,
      description: "",
      duration: "",
      level: ""
    };
  }

  return {
    title:
      item.title ||
      item.skill ||
      item.topic ||
      item.name ||
      `Learning step ${index + 1}`,
    description:
      item.description ||
      item.details ||
      item.reason ||
      "",
    duration:
      item.duration ||
      item.estimatedDuration ||
      item.time ||
      "",
    level:
      item.level ||
      item.difficulty ||
      ""
  };
}

function SkillList({ title, description, items, icon: Icon, tone, emptyText }) {
  return (
    <section className="sg-panel sg-result-panel">
      <div className="sg-section-heading">
        <div>
          <div className="sg-eyebrow">{title}</div>
          <h2>{description}</h2>
        </div>
        <span className={`sg-section-icon ${tone}`}>
          <Icon size={19} />
        </span>
      </div>

      {items.length > 0 ? (
        <div className="sg-tag-list">
          {items.map((item, index) => (
            <span className={`sg-result-tag ${tone}`} key={`${item}-${index}`}>
              {item}
            </span>
          ))}
        </div>
      ) : (
        <p className="sg-empty-text">{emptyText}</p>
      )}
    </section>
  );
}

function FeedbackList({ title, items, icon: Icon, tone }) {
  return (
    <section className="sg-panel sg-result-panel">
      <div className="sg-section-heading">
        <div>
          <div className="sg-eyebrow">PERSONALIZED FEEDBACK</div>
          <h2>{title}</h2>
        </div>
        <span className={`sg-section-icon ${tone}`}>
          <Icon size={19} />
        </span>
      </div>

      {items.length > 0 ? (
        <div className="sg-feedback-list">
          {items.map((item, index) => (
            <div className="sg-feedback-item" key={`${item}-${index}`}>
              <CheckCircle2 size={16} />
              <p>{item}</p>
            </div>
          ))}
        </div>
      ) : (
        <p className="sg-empty-text">No feedback available.</p>
      )}
    </section>
  );
}

function SkillGap() {
  const [resumes, setResumes] = useState([]);
  const [selectedResumeId, setSelectedResumeId] = useState("");
  const [targetRole, setTargetRole] = useState("Java Backend Developer");

  const [analysis, setAnalysis] = useState(null);
  const [history, setHistory] = useState([]);

  const [loadingResumes, setLoadingResumes] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState("");
  const [historyError, setHistoryError] = useState("");

  useEffect(() => {
    loadInitialData();
  }, []);

  async function loadInitialData() {
    setLoadingResumes(true);

    try {
      const response = await api.get("/api/resume/my-resumes");
      const resumeList = Array.isArray(response.data) ? response.data : [];

      setResumes(resumeList);

      const savedResumeId = localStorage.getItem("resumeId");

      const selectedResume = resumeList.find(
        (resume) => String(resume.id) === String(savedResumeId)
      );

      const latestResume = selectedResume || resumeList[0];

      if (latestResume) {
        setSelectedResumeId(String(latestResume.id));
        localStorage.setItem("resumeId", String(latestResume.id));
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load your resumes. Please try again."
      );
    } finally {
      setLoadingResumes(false);
    }

    loadHistory();
  }

  async function loadHistory() {
    try {
      const response = await api.get("/api/skill-gap/my-analyses");

      setHistory(Array.isArray(response.data) ? response.data : []);
      setHistoryError("");
    } catch {
      setHistoryError("Previous analyses could not be loaded.");
    }
  }

  async function handleAnalyze(event) {
    event.preventDefault();

    if (!selectedResumeId) {
      setError("Please upload a resume before starting skill gap analysis.");
      return;
    }

    if (!targetRole.trim()) {
      setError("Please enter your target job role.");
      return;
    }

    setAnalyzing(true);
    setError("");
    setAnalysis(null);

    try {
      const response = await api.post(
        `/api/skill-gap/analyze/${selectedResumeId}`,
        null,
        {
          params: {
            targetRole: targetRole.trim()
          }
        }
      );

      const result = parseAnalysis(response.data);

      if (!result) {
        throw new Error("The AI returned an invalid analysis response.");
      }

      setAnalysis(result);
      localStorage.setItem("resumeId", String(selectedResumeId));

      await loadHistory();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Skill gap analysis failed. Please try again."
      );
    } finally {
      setAnalyzing(false);
    }
  }

  function openPreviousAnalysis(item) {
    const previousAnalysis = parseAnalysis(item.analysis);

    if (!previousAnalysis) {
      setError("This saved analysis could not be opened.");
      return;
    }

    setAnalysis(previousAnalysis);
    setTargetRole(item.targetRole || previousAnalysis.targetRole || "");
    setSelectedResumeId(String(item.resumeId || selectedResumeId));
    setError("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const existingSkills = Array.isArray(analysis?.existingSkills)
    ? analysis.existingSkills
    : [];

  const missingSkills = Array.isArray(analysis?.missingSkills)
    ? analysis.missingSkills
    : [];

  const recommendedSkills = Array.isArray(analysis?.recommendedSkills)
    ? analysis.recommendedSkills
    : [];

  const strengths = Array.isArray(analysis?.strengths)
    ? analysis.strengths
    : [];

  const improvements = Array.isArray(analysis?.improvements)
    ? analysis.improvements
    : [];

  const roadmap = Array.isArray(analysis?.learningRoadmap)
    ? analysis.learningRoadmap
    : [];

  const roadmapIcons = [Network, Code2, Cloud, Database, Layers3];

  return (
    <div className="sg-page">

      <header className="sg-header">
        <div>
          <div className="sg-eyebrow">
            <Sparkles size={13} /> CAREER INTELLIGENCE
          </div>

          <h1>Skill gap analysis</h1>

          <p>
            Compare your current skills with your target role and discover
            what you should learn next.
          </p>
        </div>

        <Link to="/resume" className="sg-primary-button">
          Resume analyzer <ArrowRight size={16} />
        </Link>
      </header>

      <section className="sg-welcome">
        <div className="sg-welcome-copy">
          <span className="sg-pill">
            <Target size={13} /> YOUR CAREER GROWTH
          </span>

          <h2>
            Build skills that bring
            <br />
            <span>you closer to your next role.</span>
          </h2>

          <p>
            Get AI-powered insights based on your actual resume
            and the career role you want to pursue.
          </p>

          <a href="#sg-analysis-form" className="sg-text-link">
            Start your analysis <ChevronRight size={16} />
          </a>
        </div>

        <div className="sg-orbit-art" aria-hidden="true">
          <div className="sg-orbit sg-orbit-one" />
          <div className="sg-orbit sg-orbit-two" />

          <div className="sg-orbit-core">
            <Brain size={34} />
          </div>

          <span className="sg-orbit-spark sg-spark-one">
            <Sparkles size={17} />
          </span>

          <span className="sg-orbit-spark sg-spark-two">
            <TrendingUp size={16} />
          </span>
        </div>
      </section>

      <div className="sg-demo-note">
        <CircleHelp size={14} />
        Skill recommendations are generated by Gemini using your analyzed
        resume. They are AI-generated guidance, not verified proficiency scores.
      </div>

      <section className="sg-panel sg-analysis-form" id="sg-analysis-form">
        <div className="sg-section-heading">
          <div>
            <div className="sg-eyebrow">START YOUR ANALYSIS</div>
            <h2>Choose your career direction</h2>
            <p>Select an analyzed resume and enter your target job role.</p>
          </div>

          <span className="sg-section-icon">
            <Target size={20} />
          </span>
        </div>

        <form onSubmit={handleAnalyze}>
          <div className="sg-form-grid">

            <div className="sg-form-field">
              <label htmlFor="sg-resume">Select resume</label>

              <select
                id="sg-resume"
                value={selectedResumeId}
                onChange={(event) => setSelectedResumeId(event.target.value)}
                disabled={loadingResumes || resumes.length === 0 || analyzing}
              >
                <option value="">
                  {loadingResumes ? "Loading resumes..." : "Choose a resume"}
                </option>

                {resumes.map((resume) => (
                  <option key={resume.id} value={resume.id}>
                    {resume.fileName || `Resume ${resume.id}`}
                    {resume.resumeScore != null
                      ? ` — Score: ${resume.resumeScore}`
                      : ""}
                  </option>
                ))}
              </select>
            </div>

            <div className="sg-form-field">
              <label htmlFor="sg-target-role">Target job role</label>

              <input
                id="sg-target-role"
                type="text"
                value={targetRole}
                onChange={(event) => setTargetRole(event.target.value)}
                placeholder="e.g. Java Backend Developer"
                disabled={analyzing}
              />
            </div>

          </div>

          {resumes.length === 0 && !loadingResumes && (
            <div className="sg-inline-message">
              <CircleHelp size={15} />
              No resumes found. Upload and analyze your resume first.
              <Link to="/resume"> Go to Resume Analyzer</Link>
            </div>
          )}

          {error && (
            <div className="sg-error-message">
              <XCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            className="sg-primary-button sg-analyze-button"
            disabled={analyzing || loadingResumes || resumes.length === 0}
          >
            {analyzing ? (
              <>
                <LoaderCircle className="sg-spinner" size={17} />
                Analyzing your skills...
              </>
            ) : (
              <>
                <Sparkles size={16} />
                Generate skill gap analysis
                <ArrowRight size={16} />
              </>
            )}
          </button>
        </form>
      </section>

      {analyzing && (
        <div className="sg-loading-panel">
          <LoaderCircle className="sg-spinner" size={28} />
          <h3>Gemini is analyzing your career profile</h3>
          <p>
            Comparing your resume skills with the requirements of
            your selected role. This may take a little while.
          </p>
        </div>
      )}

      {analysis && !analyzing && (
        <div className="sg-results">

          <div className="sg-results-heading">
            <div>
              <div className="sg-eyebrow">
                <Sparkles size={13} /> AI-GENERATED RESULTS
              </div>

              <h2>Your skill gap report</h2>

              <p>
                Target role:{" "}
                <strong>{analysis.targetRole || targetRole}</strong>
              </p>
            </div>

            <button
              type="button"
              className="sg-secondary-button"
              onClick={() => {
                setAnalysis(null);
                setError("");
              }}
            >
              <RefreshCw size={15} /> New analysis
            </button>
          </div>

          <section className="sg-metrics">
            <article className="sg-metric-card">
              <div className="sg-metric-top">
                <span>Existing skills</span>
                <span className="sg-metric-icon green">
                  <CheckCircle2 size={18} />
                </span>
              </div>
              <strong>{existingSkills.length}</strong>
              <small>Skills found in your resume</small>
            </article>

            <article className="sg-metric-card">
              <div className="sg-metric-top">
                <span>Missing skills</span>
                <span className="sg-metric-icon amber">
                  <Target size={18} />
                </span>
              </div>
              <strong>{missingSkills.length}</strong>
              <small>Skills to work towards</small>
            </article>

            <article className="sg-metric-card">
              <div className="sg-metric-top">
                <span>Recommended skills</span>
                <span className="sg-metric-icon violet">
                  <Lightbulb size={18} />
                </span>
              </div>
              <strong>{recommendedSkills.length}</strong>
              <small>Suggested learning areas</small>
            </article>

            <article className="sg-metric-card">
              <div className="sg-metric-top">
                <span>Roadmap steps</span>
                <span className="sg-metric-icon blue">
                  <GraduationCap size={18} />
                </span>
              </div>
              <strong>{roadmap.length}</strong>
              <small>Personalized learning steps</small>
            </article>
          </section>

          <div className="sg-result-grid">
            <SkillList
              title="YOUR CURRENT PROFILE"
              description="Existing skills"
              items={existingSkills}
              icon={CheckCircle2}
              tone="green"
              emptyText="No existing skills were returned."
            />

            <SkillList
              title="AREAS TO DEVELOP"
              description="Missing skills"
              items={missingSkills}
              icon={Target}
              tone="amber"
              emptyText="No missing skills were identified."
            />

            <SkillList
              title="FUTURE LEARNING"
              description="Recommended skills"
              items={recommendedSkills}
              icon={Lightbulb}
              tone="violet"
              emptyText="No additional skills were recommended."
            />
          </div>

          <div className="sg-result-grid">
            <FeedbackList
              title="Your strengths"
              items={strengths}
              icon={CheckCircle2}
              tone="green"
            />

            <FeedbackList
              title="Areas to improve"
              items={improvements}
              icon={TrendingUp}
              tone="amber"
            />
          </div>

          <section className="sg-roadmap-section">
            <div className="sg-section-heading">
              <div>
                <div className="sg-eyebrow">YOUR NEXT STEPS</div>
                <h2>Recommended learning roadmap</h2>
                <p>
                  Follow the learning sequence suggested by Gemini.
                </p>
              </div>

              <span className="sg-section-icon">
                <GraduationCap size={20} />
              </span>
            </div>

            {roadmap.length > 0 ? (
              <div className="sg-roadmap-grid">
                {roadmap.map((item, index) => {
                  const details = getRoadmapDetails(item, index);
                  const Icon = roadmapIcons[index % roadmapIcons.length];

                  return (
                    <article className="sg-roadmap-card" key={index}>
                      <div className="sg-roadmap-card-top">
                        <span className="sg-roadmap-icon violet">
                          <Icon size={20} />
                        </span>

                        <span className="sg-roadmap-number">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                      </div>

                      <h3>{details.title}</h3>

                      {details.description && (
                        <p>{details.description}</p>
                      )}

                      {(details.level || details.duration) && (
                        <div className="sg-roadmap-meta">
                          {details.level && <span>{details.level}</span>}
                          {details.duration && <span>{details.duration}</span>}
                        </div>
                      )}

                      <div className="sg-roadmap-footer">
                        <span>
                          <GraduationCap size={14} />
                          Learning step
                        </span>
                        <CheckCircle2 size={16} />
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="sg-empty-panel">
                No learning roadmap was returned for this analysis.
              </div>
            )}
          </section>

          <div className="sg-footer-note">
            <CheckCircle2 size={16} />
            <span>
              These recommendations are generated from your resume and
              selected target role. Review them alongside actual job descriptions.
            </span>
          </div>
        </div>
      )}

      <section className="sg-history-section">
        <div className="sg-section-heading">
          <div>
            <div className="sg-eyebrow">YOUR CAREER JOURNEY</div>
            <h2>Previous analyses</h2>
            <p>Revisit your saved skill gap reports.</p>
          </div>

          <span className="sg-section-icon">
            <Layers3 size={19} />
          </span>
        </div>

        {historyError && (
          <p className="sg-empty-text">{historyError}</p>
        )}

        {history.length > 0 ? (
          <div className="sg-history-list">
            {history.map((item) => (
              <button
                type="button"
                className="sg-history-item"
                key={item.id}
                onClick={() => openPreviousAnalysis(item)}
              >
                <span className="sg-history-icon">
                  <Brain size={18} />
                </span>

                <span className="sg-history-info">
                  <strong>{item.targetRole || "Skill Gap Analysis"}</strong>
                  <small>
                    {item.createdAt
                      ? new Date(item.createdAt).toLocaleString()
                      : "Saved analysis"}
                  </small>
                </span>

                <ChevronRight size={18} />
              </button>
            ))}
          </div>
        ) : (
          !historyError && (
            <div className="sg-empty-panel">
              Your previous analyses will appear here after you generate one.
            </div>
          )
        )}
      </section>

    </div>
  );
}

export default SkillGap;
