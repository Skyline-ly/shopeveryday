
import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { getRoleHomePath, useAuth } from "../../context/auth";
import "../../styles/auth.css";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [method, setMethod] = useState("password");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { login, requestLoginOtp } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (method === "otp") {
        const response = await requestLoginOtp(email.trim().toLowerCase());
        sessionStorage.setItem(
          "emailVerificationChallenge",
          response.data.challengeToken
        );
        navigate(
          `/verify-email?email=${encodeURIComponent(email.trim().toLowerCase())}&mode=login`,
          { replace: true }
        );
      } else {
        const loggedInUser = await login(email, password);
        navigate(getRoleHomePath(loggedInUser.role), { replace: true });
      }
    } catch (err) {
      const data = err.response?.data;
      setError(data?.message || "Invalid email or password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>Welcome Back</h2>
        <p className="auth-subtitle">Sign in to continue</p>

        <div className="login-method-toggle" role="group" aria-label="Login method">
          <button
            type="button"
            className={method === "password" ? "active" : ""}
            onClick={() => {
              setMethod("password");
              setError("");
            }}
          >
            Email &amp; password
          </button>
          <button
            type="button"
            className={method === "otp" ? "active" : ""}
            onClick={() => {
              setMethod("otp");
              setError("");
            }}
          >
            Email code
          </button>
        </div>

        {(searchParams.get("registered") === "1" ||
          searchParams.get("verified") === "1") && (
          <div className="info-box" role="status">
            {searchParams.get("registered") === "1"
              ? "Account created. Sign in with your password or request an email code."
              : "Email verified. Sign in to continue."}
          </div>
        )}

        {error && <div className="error-box">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
          </div>

          {method === "password" && (
            <div className="form-group">
              <label>Password</label>
              <div className="password-input-wrapper">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  className="password-visibility-toggle"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
          )}

          {method === "password" && (
            <div style={{ textAlign: "right", marginBottom: 12 }}>
              <Link to="/forgot-password" style={{ fontSize: 13 }}>
                Forgot password?
              </Link>
            </div>
          )}

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading
              ? method === "otp"
                ? "Sending code..."
                : "Signing in..."
              : method === "otp"
                ? "Send email code"
                : "Login"}
          </button>
        </form>

        <p className="auth-footer">
          New here? <Link to="/register">Create an account</Link>
        </p>
      </div>
    </div>
  );
}