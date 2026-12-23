
import { useEffect, useState } from "react";
import api from "../services/api";

export default function LiveScoreboard({ matchId }) {
  const [score, setScore] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!matchId) return;

    let active = true;

    const loadScore = async () => {
      try {
        const response = await api.get(
          `/matches/${matchId}/score`
        );

        if (active) {
          setScore(response.data);
          setError("");
        }
      } catch (err) {
        console.error("Score loading error:", err);
        if (active) setError("Unable to load live score.");
      }
    };

    loadScore();

    const interval = setInterval(loadScore, 3000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [matchId]);

  if (error && !score) {
    return <p className="muted-text">{error}</p>;
  }

  if (!score) {
    return <p className="muted-text">Loading scoreboard...</p>;
  }

  return (
    <div className="panel">
      <div className="panel-heading">
        <div>
          <span className="eyebrow">LIVE SCOREBOARD</span>
          <h3>{score.title}</h3>
        </div>

        <span className="live-tag">
          <span /> {score.status}
        </span>
      </div>

      <h2>
        {score.teamA} vs {score.teamB}
      </h2>

      <div className="leader-row">
        <strong>Score</strong>
        <h2>{score.runs}/{score.wickets}</h2>
      </div>

      <div className="leader-row">
        <strong>Overs</strong>
        <span>{score.overs}</span>
      </div>

      <div className="leader-row">
        <strong>Run Rate</strong>
        <span>{Number(score.runRate).toFixed(2)}</span>
      </div>

      <div className="leader-row">
        <strong>Innings</strong>
        <span>{score.innings}</span>
      </div>

      <div className="match-footer">
        <span>Latest ball: {score.lastSeq}</span>
        <span>Auto-refresh: 3 seconds</span>
      </div>
    </div>
  );
}
