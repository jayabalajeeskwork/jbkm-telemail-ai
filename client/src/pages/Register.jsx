import { useState, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import GoogleSignIn from "../components/GoogleSignIn";
import "./Register.css";

function Register() {
  const { register, googleLogin } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    mobile: "",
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

    if (!formData.name.trim() || !formData.email.trim() || !formData.password) {
      setError("Please fill in all required fields.");
      return;
    }

    if (formData.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (formData.mobile && !/^\d{10}$/.test(formData.mobile)) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }

    try {
      setLoading(true);
      await register(formData);
      navigate("/dashboard");
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Unable to create your account. Please try again.",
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
            "Google Sign-Up failed. Please try again.",
        );
      } finally {
        setLoading(false);
      }
    },
    [googleLogin, navigate],
  );

  return (
    <div className="register-page">
      <div className="register-background">
        <div className="register-glow register-glow-one"></div>
        <div className="register-glow register-glow-two"></div>
      </div>

      <div className="register-container">
        <div className="register-brand">
          <div className="register-brand-icon">J</div>
          <span>
            JBKM TeleMail <strong>AI</strong>
          </span>
        </div>

        <div className="register-card">
          <div className="register-heading">
            <span className="register-label">GET STARTED</span>
            <h1>Create your account</h1>
            <p>Let AI help you track important emails and deadlines.</p>
          </div>

          {error && <div className="register-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="register-field">
              <label htmlFor="register-name">Full name *</label>
              <input
                type="text"
                id="register-name"
                name="name"
                placeholder="Enter your full name"
                value={formData.name}
                onChange={handleChange}
                autoComplete="name"
              />
            </div>

            <div className="register-field">
              <label htmlFor="register-email">Email address *</label>
              <input
                type="email"
                id="register-email"
                name="email"
                placeholder="you@example.com"
                value={formData.email}
                onChange={handleChange}
                autoComplete="email"
              />
            </div>

            <div className="register-field">
              <label htmlFor="register-mobile">
                Mobile number <span>(Optional)</span>
              </label>
              <input
                type="tel"
                id="register-mobile"
                name="mobile"
                placeholder="10-digit mobile number"
                value={formData.mobile}
                onChange={handleChange}
                maxLength={10}
                autoComplete="tel"
              />
            </div>

            <div className="register-field">
              <label htmlFor="register-password">Password *</label>

              <div className="register-password-wrapper">
                <input
                  type={showPassword ? "text" : "password"}
                  id="register-password"
                  name="password"
                  placeholder="Create a password"
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete="new-password"
                />

                <button
                  type="button"
                  className="register-toggle-password"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>

              <small>Use at least 8 characters.</small>
            </div>

            <button
              type="submit"
              className="register-submit"
              disabled={loading}
            >
              {loading ? "Creating account..." : "Create account"}
              {!loading && <span>→</span>}
            </button>
          </form>

          <div className="register-divider">
            <span>OR CONTINUE WITH</span>
          </div>

          <GoogleSignIn onSuccess={handleGoogleSuccess} onError={setError} />

          <p className="register-login-text">
            Already have an account?
            <Link to="/login"> Sign in</Link>
          </p>
        </div>

        <p className="register-footer">
          © 2026 JBKM TeleMail AI. All rights reserved.
        </p>
      </div>
    </div>
  );
}

export default Register;
