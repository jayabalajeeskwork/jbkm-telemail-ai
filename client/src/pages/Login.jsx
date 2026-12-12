import { useState, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import GoogleSignIn from "../components/GoogleSignIn";
import "./Login.css";

function Login() {
  const { login, googleLogin } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.email || !formData.password) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);
      await login(formData);
      navigate("/dashboard");
    } catch (error) {
      setError(
        error.response?.data?.message || "Unable to login. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = useCallback(
    async (credential) => {
      try {
        setError("");
        setLoading(true);

        await googleLogin(credential);

        navigate("/dashboard");
      } catch (error) {
        setError(
          error.response?.data?.message ||
            "Google Sign-In failed. Please try again.",
        );
      } finally {
        setLoading(false);
      }
    },
    [googleLogin, navigate],
  );

  return (
    <div className="login-page">
      <div className="login-background">
        <div className="login-glow login-glow-one"></div>
        <div className="login-glow login-glow-two"></div>
      </div>

      <div className="login-container">
        <div className="login-brand">
          <div className="brand-icon">J</div>
          <span>
            JBKM TeleMail <strong>AI</strong>
          </span>
        </div>

        <div className="login-card">
          <div className="login-heading">
            <span className="login-label">WELCOME BACK</span>
            <h1>Sign in to your account</h1>
            <p>Stay on top of your emails, tasks and deadlines.</p>
          </div>

          {error && <div className="login-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="login-field">
              <label htmlFor="login-email">Email address</label>
              <input
                type="email"
                id="login-email"
                name="email"
                placeholder="you@example.com"
                value={formData.email}
                onChange={handleChange}
                autoComplete="email"
              />
            </div>

            <div className="login-field">
              <div className="login-password-label">
                <label htmlFor="login-password">Password</label>
              </div>

              <div className="login-password-wrapper">
                <input
                  type={showPassword ? "text" : "password"}
                  id="login-password"
                  name="password"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete="current-password"
                />

                <button
                  type="button"
                  className="login-toggle-password"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <button type="submit" className="login-submit" disabled={loading}>
              {loading ? "Signing in..." : "Sign in"}
              {!loading && <span>→</span>}
            </button>
          </form>

          <div className="login-divider">
            <span>OR CONTINUE WITH</span>
          </div>

          <GoogleSignIn onSuccess={handleGoogleSuccess} onError={setError} />

          <p className="login-register-text">
            Don't have an account?
            <Link to="/register"> Create an account</Link>
          </p>
        </div>

        <p className="login-footer">
          © 2026 JBKM TeleMail AI. All rights reserved.
        </p>
      </div>
    </div>
  );
}

export default Login;
