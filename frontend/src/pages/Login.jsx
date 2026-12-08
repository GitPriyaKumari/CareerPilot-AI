
import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Sparkles,
} from "lucide-react";

import api from "../services/api";

function Login() {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();
  const location = useLocation();

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await api.post("/api/auth/login", formData);

      const data = response.data;

      if (!data.accessToken) {
        throw new Error("Login response did not contain an access token.");
      }

      localStorage.setItem("accessToken", data.accessToken);

      if (data.refreshToken) {
        localStorage.setItem("refreshToken", data.refreshToken);
      }

      const destination = location.state?.from?.pathname || "/";

      navigate(destination, { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to sign in. Please check your credentials."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">

      {/* LEFT SHOWCASE PANEL */}
      <section className="login-showcase">

        <div className="login-brand">
          <div className="brand-icon">
            <Sparkles size={22} />
          </div>

          <span>
            CareerPilot<span className="brand-ai">.AI</span>
          </span>
        </div>

        <div className="showcase-content">

          <span className="showcase-label">
            <Sparkles size={14} />
            YOUR CAREER, REIMAGINED
          </span>

          <h1>
            Your next big
            <br />
            opportunity
            <br />
            <span>starts here.</span>
          </h1>

          <p>
            Turn your potential into progress. Get smarter resume insights,
            discover your skill gaps, and prepare to ace your next interview.
          </p>

          <div className="showcase-note">

            <div className="note-avatars">
              <span>P</span>
              <span>C</span>
              <span>A</span>
            </div>

            <div>
              <strong>Build. Improve. Get hired.</strong>
              <small>Your career journey, powered by AI.</small>
            </div>

          </div>
        </div>

        <div className="showcase-footer">
          <span>© 2026 CareerPilot AI</span>
          <span>Designed for your next chapter.</span>
        </div>

      </section>

      {/* RIGHT LOGIN SECTION */}
      <section className="login-form-section">

        <div className="login-form-wrapper">

          {/* MOBILE BRAND */}
          <div className="mobile-brand">
            <div className="brand-icon">
              <Sparkles size={20} />
            </div>

            <span>
              CareerPilot<span className="brand-ai">.AI</span>
            </span>
          </div>

          {/* HEADING */}
          <div className="form-heading">
            <span className="welcome-label">
              WELCOME BACK
            </span>

            <h2>Sign in to your account</h2>

            <p>
              Your next opportunity is just one step away.
            </p>
          </div>

          {/* LOGIN FORM */}
          <form onSubmit={handleSubmit}>

            {/* EMAIL */}
            <div className="login-field">

              <label htmlFor="email">
                Email address
              </label>

              <div className="login-input-wrap">
                <Mail size={18} />

                <input
                  id="email"
                  type="email"
                  name="email"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  autoComplete="email"
                  required
                />
              </div>

            </div>

            {/* PASSWORD */}
            <div className="login-field">

              <label htmlFor="password">
                Password
              </label>

              <div className="login-input-wrap">
                <Lock size={18} />

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete="current-password"
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword((previous) => !previous)}
                  aria-label={
                    showPassword ? "Hide password" : "Show password"
                  }
                >
                  {showPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>

              </div>

            </div>

            {/* ERROR MESSAGE */}
            {error && (
              <div className="login-error" role="alert">
                {error}
              </div>
            )}

            {/* SUBMIT */}
            <button
              className="login-submit"
              type="submit"
              disabled={loading}
            >
              {loading ? "Signing in..." : "Sign in"}

              {!loading && <ArrowRight size={18} />}
            </button>

          </form>

          <div className="login-divider">
            <span>YOUR CAREER JOURNEY</span>
          </div>

          {/* REGISTER LINK */}
          <p className="login-bottom-text">
            New to CareerPilot AI?{" "}
            <Link to="/register">
              Create an account
            </Link>
          </p>

          <p className="login-terms">
            By continuing, you agree to our Terms of Service and Privacy Policy.
          </p>

        </div>

      </section>

    </div>
  );
}

export default Login;
