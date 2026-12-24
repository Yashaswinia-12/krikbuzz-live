
import { useEffect, useState } from "react";
import {
  ShieldCheck,
  Activity,
  Radio,
  CalendarDays,
  CheckCircle2,
  Play,
  RefreshCw,
  Trophy,
  Zap,
  Clock3,
  Target
} from "lucide-react";
import api from "../services/api";
import "./AdminPanel.css";

export default function AdminPanel({ matches = [] }) {
  const liveMatches = matches.filter(
    match => String(match.status || "").toUpperCase() === "LIVE"
  );

  const completedMatches = matches.filter(
    match => ["COMPLETED", "FINISHED"].includes(
      String(match.status || "").toUpperCase()
    )
  );

  const upcomingMatches = matches.filter(
    match => ["UPCOMING", "SCHEDULED"].includes(
      String(match.status || "").toUpperCase()
    )
  );

  const [selectedId, setSelectedId] = useState("");

  useEffect(() => {
    if (!selectedId && liveMatches.length > 0) {
      setSelectedId(String(liveMatches[liveMatches.length - 1].id));
    }
  }, [matches, selectedId]);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const selectedMatch = liveMatches.find(
    match => String(match.id) === String(selectedId)
  );

  const simulateOver = async () => {
    if (!selectedId) {
      setError("Please select a live match.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await api.post(
        `/matches/${selectedId}/simulate`
      );
      setResult(response.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Simulation failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-page">

      {/* HEADER */}
      <section className="admin-hero">
        <div className="admin-hero-content">
          <span className="admin-eyebrow">
            <ShieldCheck size={15} />
            ADMINISTRATION CENTER
          </span>

          <h1>
            Cricket <span>Control Center</span>
          </h1>

          <p>
            Manage matches, monitor live action and control
            cricket simulations from one place.
          </p>

          <div className="admin-hero-status">
            <span className="admin-status-dot"></span>
            ADMIN ACCESS ACTIVE
          </div>
        </div>

        <div className="admin-hero-icon">
          <Trophy size={76} strokeWidth={1.3} />
          <span>LIVE</span>
        </div>
      </section>

      {/* OVERVIEW */}
      <section className="admin-section">
        <div className="admin-section-heading">
          <div>
            <span className="admin-section-label">OVERVIEW</span>
            <h2>Platform Statistics</h2>
          </div>
          <Activity size={22} />
        </div>

        <div className="admin-stats-grid">

          <div className="admin-stat-card">
            <div className="admin-stat-icon blue">
              <Trophy size={23} />
            </div>
            <div>
              <span>TOTAL MATCHES</span>
              <h3>{matches.length}</h3>
              <small>All available matches</small>
            </div>
          </div>

          <div className="admin-stat-card">
            <div className="admin-stat-icon green">
              <Radio size={23} />
            </div>
            <div>
              <span>LIVE MATCHES</span>
              <h3>{liveMatches.length}</h3>
              <small>Currently in progress</small>
            </div>
          </div>

          <div className="admin-stat-card">
            <div className="admin-stat-icon gold">
              <CalendarDays size={23} />
            </div>
            <div>
              <span>UPCOMING</span>
              <h3>{upcomingMatches.length}</h3>
              <small>Scheduled matches</small>
            </div>
          </div>

          <div className="admin-stat-card">
            <div className="admin-stat-icon purple">
              <CheckCircle2 size={23} />
            </div>
            <div>
              <span>COMPLETED</span>
              <h3>{completedMatches.length}</h3>
              <small>Finished matches</small>
            </div>
          </div>

        </div>
      </section>

      {/* LIVE MATCHES */}
      <section className="admin-section">
        <div className="admin-section-heading">
          <div>
            <span className="admin-section-label">MATCH CENTER</span>
            <h2>Live Match Management</h2>
          </div>

          <span className="admin-live-badge">
            <span></span>
            {liveMatches.length} LIVE
          </span>
        </div>

        {liveMatches.length > 0 ? (
          <div className="admin-match-grid">
            {liveMatches.map(match => (
              <div className="admin-match-card" key={match.id}>

                <div className="admin-match-top">
                  <span className="admin-live-badge">
                    <span></span>
                    LIVE
                  </span>
                  <small>MATCH #{match.id}</small>
                </div>

                <div className="admin-teams">
                  <div className="admin-team">
                    <div className="admin-team-logo">
                      {(match.teamA || "A").charAt(0)}
                    </div>
                    <strong>{match.teamA || "Team A"}</strong>
                  </div>

                  <span className="admin-vs">VS</span>

                  <div className="admin-team">
                    <div className="admin-team-logo second">
                      {(match.teamB || "B").charAt(0)}
                    </div>
                    <strong>{match.teamB || "Team B"}</strong>
                  </div>
                </div>

                <div className="admin-match-score">
                  <span>CURRENT SCORE</span>
                  <strong>
                    {match.runs ?? 0}/{match.wickets ?? 0}
                  </strong>
                </div>

                <button
                  className="admin-select-btn"
                  onClick={() => {
                    setSelectedId(String(match.id));
                    setResult(null);
                    setError("");
                  }}
                >
                  {String(selectedId) === String(match.id)
                    ? "Selected Match"
                    : "Manage Match"}
                  <Target size={16} />
                </button>

              </div>
            ))}
          </div>
        ) : (
          <div className="admin-empty">
            <Radio size={34} />
            <h3>No Live Matches</h3>
            <p>There are currently no live matches available.</p>
          </div>
        )}
      </section>

      {/* SIMULATION */}
      <section className="admin-section">
        <div className="admin-section-heading">
          <div>
            <span className="admin-section-label">LIVE OPERATIONS</span>
            <h2>Match Simulation</h2>
          </div>
          <Zap size={23} />
        </div>

        <div className="admin-simulation-panel">
          <div className="admin-simulation-heading">
            <div className="admin-simulation-icon">
              <Play size={25} />
            </div>
            <div>
              <h3>Simulate Next Over</h3>
              <p>Generate the next six legal deliveries for a live match.</p>
            </div>
          </div>

          <label className="admin-select-label">
            SELECT LIVE MATCH
          </label>

          <select
            className="admin-match-select"
            value={selectedId}
            onChange={e => {
              setSelectedId(e.target.value);
              setResult(null);
              setError("");
            }}
            disabled={loading}
          >
            <option value="">Choose a live match</option>

            {liveMatches.map(match => (
              <option key={match.id} value={match.id}>
                {match.title || `${match.teamA} vs ${match.teamB}`}
                {" (ID: "}{match.id}{")"}
              </option>
            ))}
          </select>

          {selectedMatch && (
            <div className="admin-selected-info">
              <div>
                <span>SELECTED MATCH</span>
                <strong>
                  {selectedMatch.teamA} vs {selectedMatch.teamB}
                </strong>
              </div>

              <div className="admin-selected-score">
                <span>CURRENT SCORE</span>
                <strong>
                  {selectedMatch.runs ?? 0}/
                  {selectedMatch.wickets ?? 0}
                </strong>
              </div>
            </div>
          )}

          <button
            className="admin-simulate-btn"
            onClick={simulateOver}
            disabled={loading || !selectedId}
          >
            {loading ? (
              <>
                <RefreshCw className="admin-spin" size={18} />
                Simulating Over...
              </>
            ) : (
              <>
                <Play size={18} fill="currentColor" />
                Simulate One Over
              </>
            )}
          </button>

          {error && (
            <div className="admin-error" role="alert">
              {error}
            </div>
          )}
        </div>
      </section>

      {/* SIMULATION RESULTS */}
      {result && (
        <section className="admin-section">
          <div className="admin-result-panel">

            <div className="admin-result-heading">
              <CheckCircle2 size={25} />
              <div>
                <span>SIMULATION SUCCESSFUL</span>
                <h2>Over Completed</h2>
              </div>
            </div>

            <div className="admin-result-score">
              <div>
                <span>UPDATED SCORE</span>
                <strong>
                  {result.runs}/{result.wickets}
                </strong>
              </div>

              <div>
                <span>LEGAL BALLS</span>
                <strong>{result.legalBalls}</strong>
              </div>

              <div>
                <span>LAST SEQUENCE</span>
                <strong>{result.lastSeq}</strong>
              </div>
            </div>

            <h3 className="admin-delivery-title">
              <Activity size={18} />
              Generated Deliveries
            </h3>

            <div className="admin-delivery-list">
              {result.balls?.map((ball, index) => (
                <div
                  className="admin-delivery"
                  key={ball.id ?? ball.seq ?? index}
                >
                  <span className="admin-ball-number">
                    {index + 1}
                  </span>

                  <div>
                    <strong>{ball.eventType || "BALL"}</strong>
                    <p>
                      {ball.commentary || "Delivery generated"}
                    </p>
                  </div>

                  <span className="admin-ball-runs">
                    {ball.runs ?? 0} RUNS
                  </span>
                </div>
              ))}
            </div>

          </div>
        </section>
      )}

      {/* FOOTER NOTE */}
      <div className="admin-footer-note">
        <ShieldCheck size={16} />
        <span>Authorized administration area · KRIKBUZZ LIVE</span>
      </div>

    </div>
  );
}

