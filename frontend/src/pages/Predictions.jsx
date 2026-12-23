import { useEffect, useState } from "react";
import {
  Target,
  Trophy,
  CheckCircle,
  AlertCircle,
  ArrowLeft
} from "lucide-react";
import api from "../services/api";
import "./Predictions.css";

export default function Predictions({ matches = [], onBack }) {
  const [matchId, setMatchId] = useState("");
  const [innings, setInnings] = useState("1");
  const [over, setOver] = useState("0");
  const [bucket, setBucket] = useState("0-5");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (matches.length > 0 && !matchId) {
      setMatchId(String(matches[0].id));
    }
  }, [matches, matchId]);

  const submitPrediction = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (!matchId) {
      setError("Please select a match.");
      return;
    }

    try {
      setLoading(true);

      await api.post(`/matches/${matchId}/predictions`, {
        innings: Number(innings),
        over: Number(over),
        bucket
      });

      setMessage("Your prediction has been submitted successfully!");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Unable to submit prediction. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="predictions-page">
      <div className="predictions-header">
        <button
          type="button"
          className="prediction-back"
          onClick={onBack}
        >
          <ArrowLeft size={18} /> Back to Dashboard
        </button>

        <span className="prediction-tag">YOUR CRICKET CHALLENGE</span>
        <h1>Match Predictions</h1>
        <p>Predict the runs in an upcoming over and earn points!</p>
      </div>

      <form className="prediction-form" onSubmit={submitPrediction}>
        <div className="prediction-icon">
          <Target size={30} />
        </div>

        <h2>Make Your Prediction</h2>
        <p>Choose a match, innings, over and expected runs.</p>

        <label>Select Match</label>
        <select
          value={matchId}
          onChange={(e) => setMatchId(e.target.value)}
          required
        >
          <option value="">Choose a match</option>
          {matches.map((match) => (
            <option key={match.id} value={match.id}>
              {match.title || `${match.teamA || "Team A"} vs ${match.teamB || "Team B"}`}
              {" "}({match.status || "Match"})
            </option>
          ))}
        </select>

        <div className="prediction-fields">
          <div>
            <label>Innings</label>
            <select
              value={innings}
              onChange={(e) => setInnings(e.target.value)}
            >
              <option value="1">1st Innings</option>
              <option value="2">2nd Innings</option>
            </select>
          </div>

          <div>
            <label>Over Number</label>
            <input
              type="number"
              min="0"
              max="49"
              value={over}
              onChange={(e) => setOver(e.target.value)}
              required
            />
          </div>
        </div>

        <label>Predict Runs</label>

        <div className="prediction-buckets">
          {["0-5", "6-10", "11+"].map((option) => (
            <button
              type="button"
              key={option}
              className={bucket === option ? "bucket active" : "bucket"}
              onClick={() => setBucket(option)}
            >
              <strong>{option}</strong>
              <span>RUNS</span>
            </button>
          ))}
        </div>

        <button
          className="prediction-submit"
          type="submit"
          disabled={loading}
        >
          {loading ? "Submitting..." : "Make Prediction"}
        </button>

        {message && (
          <div className="prediction-success">
            <CheckCircle size={18} /> {message}
          </div>
        )}

        {error && (
          <div className="prediction-error">
            <AlertCircle size={18} /> {error}
          </div>
        )}
      </form>

      <div className="prediction-info">
        <Trophy size={22} />
        <div>
          <h3>Play. Predict. Earn.</h3>
          <p>
            Make your prediction and compete with other cricket fans
            on the leaderboard.
          </p>
        </div>
      </div>
    </div>
  );
}
