import { useState } from "react";
import {
  Eye,
  EyeOff,
  Trophy,
  Activity,
  ShieldCheck,
  ArrowRight
} from "lucide-react";
import api from "../services/api";
import "./Login.css";

export default function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await api.post("/auth/login", {
        email,
        password,
      });

      const data = response.data;
      const token = data.token || data.accessToken;
      const user = data.user || data;

      if (!token) {
        throw new Error("Login token not received.");
      }

      localStorage.setItem("token", token);
      onLogin(user);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Login failed. Please check your credentials."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="login-container">
      <section className="login-showcase">
        <div className="login-brand">
          <div className="login-brand-icon">
            <Activity size={25} />
          </div>
          <span>KRIKBUZZ <strong>LIVE</strong></span>
        </div>

        <div className="showcase-content">
          <span className="showcase-label">
            <span className="live-dot"></span>
            THE GAME NEVER STOPS
          </span>

          <h1>
            Feel every
            <span> moment.</span>
          </h1>

          <p>
            Your cricket universe starts here.
            Follow live matches, make predictions,
            compete with fans and experience every ball.
          </p>

          <div className="showcase-stats">
            <div>
              <Trophy size={21} />
              <span>Live Leaderboards</span>
            </div>
            <div>
              <Activity size={21} />
              <span>Real-time Updates</span>
            </div>
          </div>
        </div>

        <div className="showcase-footer">
          MADE FOR THE LOVE OF CRICKET
        </div>
      </section>

      <section className="login-panel">
        <div className="login-card">
          <div className="login-card-icon">
            <ShieldCheck size={27} />
          </div>

          <span className="login-eyebrow">WELCOME BACK</span>
          <h2>Sign in to your account</h2>
          <p className="login-description">
            Enter your details to continue your cricket journey.
          </p>

          <form onSubmit={handleSubmit}>
            <label htmlFor="login-email">Email Address</label>
            <input
              id="login-email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />

            <label htmlFor="login-password">Password</label>
            <div className="password-wrapper">
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>

            {error && (
              <div className="login-error">
                {error}
              </div>
            )}

            <button
              className="login-submit"
              type="submit"
              disabled={loading}
            >
              {loading ? "Signing in..." : "Sign In"}
              {!loading && <ArrowRight size={19} />}
            </button>
          </form>

          <div className="login-security">
            <ShieldCheck size={16} />
            Secure login · Your account is protected
          </div>
        </div>

        <p className="login-copyright">
          © 2026 KRIKBUZZ LIVE. ALL RIGHTS RESERVED.
        </p>
      </section>
    </main>
  );
}
