
import { useRef, useState } from "react";
import {
  FileText,
  UploadCloud,
  Sparkles,
  X,
  Brain,
  GraduationCap,
  BriefcaseBusiness,
  FolderKanban,
  Award,
  Lightbulb,
  TrendingUp,
  CheckCircle2,
  AlertCircle,
  LoaderCircle,
  ArrowRight,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

const analysisSections = [
  {
    key: "skills",
    title: "Skills Identified",
    description: "Technical and professional skills found in your resume.",
    icon: Brain,
    color: "purple",
  },
  {
    key: "education",
    title: "Education",
    description: "Your academic background.",
    icon: GraduationCap,
    color: "blue",
  },
  {
    key: "experience",
    title: "Experience",
    description: "Internships and professional experience.",
    icon: BriefcaseBusiness,
    color: "orange",
  },
  {
    key: "projects",
    title: "Projects",
    description: "Projects and practical work highlighted.",
    icon: FolderKanban,
    color: "blue",
  },
  {
    key: "certifications",
    title: "Certifications",
    description: "Certifications and additional qualifications.",
    icon: Award,
    color: "orange",
  },
];

function AnalysisSection({ section, items }) {
  const Icon = section.icon;

  return (
    <div className="resume-analysis-card">
      <div className="resume-analysis-card-heading">
        <div className={`resume-analysis-icon ${section.color}`}>
          <Icon size={19} />
        </div>
        <div>
          <h3>{section.title}</h3>
          <p>{section.description}</p>
        </div>
      </div>

      {items.length > 0 ? (
        <ul className="resume-analysis-list">
          {items.map((item, index) => (
            <li key={`${section.key}-${index}`}>
              <CheckCircle2 size={16} />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="resume-empty-field">
          No information identified in this section.
        </p>
      )}
    </div>
  );
}

function FeedbackSection({ title, items, type }) {
  const isStrength = type === "strength";

  return (
    <div className="resume-feedback-card">
      <div className="resume-analysis-card-heading">
        <div className={`resume-analysis-icon ${isStrength ? "green" : "orange"}`}>
          {isStrength ? <TrendingUp size={19} /> : <Lightbulb size={19} />}
        </div>
        <div>
          <h3>{title}</h3>
          <p>
            {isStrength
              ? "What your resume is doing well."
              : "Areas where your resume can improve."}
          </p>
        </div>
      </div>

      {items.length > 0 ? (
        <ul className="resume-analysis-list">
          {items.map((item, index) => (
            <li key={`${type}-${index}`}>
              {isStrength ? (
                <CheckCircle2 size={16} />
              ) : (
                <AlertCircle size={16} />
              )}
              <span>{item}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="resume-empty-field">No feedback available in this section.</p>
      )}
    </div>
  );
}

function ResumeAnalyzer() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [analysis, setAnalysis] = useState(null);

  function handleFileChange(event) {
    const selectedFile = event.target.files?.[0];

    if (!selectedFile) return;

    if (
      selectedFile.type !== "application/pdf" &&
      !selectedFile.name.toLowerCase().endsWith(".pdf")
    ) {
      setMessage("Please upload a PDF file.");
      setMessageType("error");
      event.target.value = "";
      return;
    }

    setFile(selectedFile);
    setAnalysis(null);
    setMessage("");
    setMessageType("");
  }

  function removeFile() {
    setFile(null);
    setAnalysis(null);
    setMessage("");
    setMessageType("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  async function handleAnalyze() {
    if (!file) {
      setMessage("Please select a PDF resume first.");
      setMessageType("error");
      return;
    }

    try {
      setLoading(true);
      setAnalysis(null);
      setMessage("Uploading your resume...");
      setMessageType("info");

      const formData = new FormData();
      formData.append("file", file);

      const uploadResponse = await api.post(
        "/api/resume/upload",
        formData
      );

      const resumeId = uploadResponse.data?.resumeId;

      if (!resumeId) {
        throw new Error(
          "Resume uploaded, but the server did not return a resume ID."
        );
      }

      localStorage.setItem("resumeId", String(resumeId));

      setMessage("Resume uploaded! AI is analyzing your resume...");
      setMessageType("info");

      const analysisResponse = await api.get(
        `/api/resume/analyze/${resumeId}`
      );

      setAnalysis(analysisResponse.data);
      setMessage("Your resume analysis is ready!");
      setMessageType("success");
    } catch (error) {
      console.error("Resume analysis failed:", error);

      setMessage(
        error.response?.data?.message ||
          error.message ||
          "Resume analysis failed. Please try again."
      );
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  }

  const score = Number(analysis?.resumeScore);
  const hasValidScore = Number.isFinite(score) && score >= 0;

  return (
    <div className="dashboard resume-analyzer-page">
      <div className="dashboard-header">
        <div>
          <p className="eyebrow">AI-POWERED RESUME REVIEW</p>
          <h1>Resume Analyzer</h1>
          <p className="subtitle">
            Get intelligent feedback and discover how to improve your resume.
          </p>
        </div>
      </div>

      <section className="resume-upload-card">
        <div className="resume-upload-heading">
          <div className="resume-upload-heading-icon">
            <Sparkles size={21} />
          </div>
          <div>
            <h2>Upload Your Resume</h2>
            <p>Let AI review your skills, experience, and projects.</p>
          </div>
        </div>

        <label className="resume-upload-box">
          <div className="resume-upload-cloud">
            <UploadCloud size={31} />
          </div>
          <h3>{file ? "Choose a different resume" : "Choose your resume"}</h3>
          <p>Click here to browse your files</p>
          <span>PDF format only</span>

          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,application/pdf"
            onChange={handleFileChange}
            disabled={loading}
            hidden
          />
        </label>

        {file && (
          <div className="selected-resume">
            <div className="selected-resume-icon">
              <FileText size={22} />
            </div>

            <div className="selected-resume-details">
              <strong>{file.name}</strong>
              <p>{(file.size / 1024).toFixed(1)} KB · PDF document</p>
            </div>

            <button
              type="button"
              className="remove-resume-button"
              onClick={removeFile}
              disabled={loading}
              aria-label="Remove selected resume"
            >
              <X size={19} />
            </button>
          </div>
        )}

        <button
          type="button"
          className="analyze-button resume-analyze-button"
          disabled={!file || loading}
          onClick={handleAnalyze}
        >
          {loading ? (
            <LoaderCircle size={18} className="resume-spin" />
          ) : (
            <Sparkles size={18} />
          )}
          {loading ? "Analyzing your resume..." : "Analyze My Resume"}
        </button>

        {message && (
          <div className={`resume-status-message ${messageType}`} role="status">
            {messageType === "error" ? (
              <AlertCircle size={17} />
            ) : messageType === "success" ? (
              <CheckCircle2 size={17} />
            ) : (
              <LoaderCircle size={17} className={loading ? "resume-spin" : ""} />
            )}
            <span>{message}</span>
          </div>
        )}
      </section>

      {analysis && (
        <section className="resume-results">
          <div className="resume-results-heading">
            <div>
              <p className="eyebrow">YOUR AI REPORT</p>
              <h2>Resume Analysis</h2>
              <p>Here is what our AI found in your resume.</p>
            </div>
            <span className="resume-completed-label">
              <CheckCircle2 size={15} />
              Analysis complete
            </span>
          </div>

          <div className="resume-score-card">
            <div className="resume-score-copy">
              <span>OVERALL RESUME SCORE</span>
              <h3>{hasValidScore ? `${score}/100` : "N/A"}</h3>
              <p>
                {hasValidScore
                  ? "Your resume evaluation score."
                  : "A score was not provided for this analysis."}
              </p>
            </div>

            <div className="resume-score-visual">
              <div
                className="resume-score-circle"
                style={{
                  "--score-progress": `${Math.min(Math.max(score || 0, 0), 100) * 3.6}deg`,
                }}
              >
                <div>
                  <strong>{hasValidScore ? score : "—"}</strong>
                  <span>{hasValidScore ? "SCORE" : "N/A"}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="resume-analysis-grid">
            {analysisSections.map((section) => (
              <AnalysisSection
                key={section.key}
                section={section}
                items={Array.isArray(analysis[section.key]) ? analysis[section.key] : []}
              />
            ))}
          </div>

          <div className="resume-feedback-grid">
            <FeedbackSection
              title="Your Strengths"
              items={Array.isArray(analysis.strengths) ? analysis.strengths : []}
              type="strength"
            />

            <FeedbackSection
              title="Areas to Improve"
              items={
                Array.isArray(analysis.improvements)
                  ? analysis.improvements
                  : []
              }
              type="improvement"
            />
          </div>

          <div className="resume-next-step">
            <div className="resume-next-step-icon">
              <Brain size={23} />
            </div>
            <div>
              <h3>Ready to practice for interviews?</h3>
              <p>
                Use your resume as a starting point for a personalized mock
                interview.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate("/interview")}
            >
              Start Mock Interview
              <ArrowRight size={17} />
            </button>
          </div>
        </section>
      )}
    </div>
  );
}

export default ResumeAnalyzer;
