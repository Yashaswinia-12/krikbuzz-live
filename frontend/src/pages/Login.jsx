
import { useState } from "react";
import {
  Eye,
  EyeOff,
  Trophy,
  Activity,
  ShieldCheck,
  ArrowRight,
  UserPlus
} from "lucide-react";
import api from "../services/api";
import "./Login.css";

export default function Login({ onLogin }) {
  const [isSignup, setIsSignup] = useState(false);
  const [selectedRole, setSelectedRole] = useState("FAN");
  const [name, setName] = useState("");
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
      const endpoint = isSignup ? "/auth/signup" : "/auth/login";

      const payload = isSignup
        ? { name: name.trim(), email: email.trim(), password }
        : { email: email.trim(), password };

      const response = await api.post(endpoint, payload);

      const data = response.data;
      const token = data.token || data.accessToken;
      const user = data.user || data;

      if (!token) {
        throw new Error("Authentication token was not received.");
      }

      if (!isSignup) {
        const actualRole = String(user.role || "")
          .replace(/^ROLE_/, "")
          .toUpperCase();

        if (actualRole !== selectedRole) {
          throw new Error(
            `This account does not have ${selectedRole} access. Please select the correct login option.`
          );
        }
      }

      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));

      onLogin(user);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.detail ||
        err.message ||
        "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const switchMode = () => {
    setIsSignup(!isSignup);
    setSelectedRole("FAN");
    setError("");
    setName("");
    setPassword("");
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
            {isSignup ? <UserPlus size={27} /> : <ShieldCheck size={27} />}
          </div>

          <span className="login-eyebrow">
            {isSignup ? "JOIN KRIKBUZZ LIVE" : "WELCOME BACK"}
          </span>

          <h2>
            {isSignup ? "Create your account" : "Sign in to your account"}
          </h2>

          <p className="login-description">
            {isSignup
              ? "Create your account and join the cricket community."
              : "Enter your details to continue your cricket journey."}
          </p>

          {!isSignup && (
            <div className="login-role-tabs">
              <button
                type="button"
                className={selectedRole === "FAN" ? "active" : ""}
                onClick={() => {
                  setSelectedRole("FAN");
                  setError("");
                }}
              >
                <Activity size={18} />
                <span>Fan Login</span>
              </button>

              <button
                type="button"
                className={selectedRole === "ADMIN" ? "active" : ""}
                onClick={() => {
                  setSelectedRole("ADMIN");
                  setError("");
                }}
              >
                <ShieldCheck size={18} />
                <span>Admin Login</span>
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {isSignup && (
              <>
                <label htmlFor="signup-name">Full Name</label>
                <input
                  id="signup-name"
                  type="text"
                  placeholder="Enter your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoComplete="name"
                  required
                />
              </>
            )}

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
                autoComplete={isSignup ? "new-password" : "current-password"}
                minLength={isSignup ? 6 : undefined}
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
              {loading
                ? (isSignup ? "Creating account..." : "Signing in...")
                : (isSignup ? "Create Account" : "Sign In")}

              {!loading && <ArrowRight size={19} />}
            </button>
          </form>

          <div className="login-security">
            <ShieldCheck size={16} />
            Secure authentication · Your account is protected
          </div>

          <p className="login-description">
            {isSignup ? "Already have an account?" : "New to Krikbuzz Live?"}
            {" "}
            <button
              type="button"
              onClick={switchMode}
              className="login-switch"
            >
              {isSignup ? "Sign In" : "Create Account"}
            </button>
          </p>

          {isSignup && (
            <p className="login-description">
              New accounts are registered with the FAN role.
            </p>
          )}
        </div>

        <p className="login-copyright">
          © 2026 KRIKBUZZ LIVE. ALL RIGHTS RESERVED.
        </p>
      </section>
    </main>
  );
}
