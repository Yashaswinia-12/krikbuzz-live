
import { useMemo, useState } from "react";
import {
  Trophy,
  Crown,
  Medal,
  RefreshCw,
  ArrowLeft,
  Flame,
  Target,
  TrendingUp,
  Star,
  Zap
} from "lucide-react";
import "./Leaderboard.css";

const demoFans = [
  { id: 1, name: "CricketKing", points: 1240, predictions: 28, accuracy: "89%", initials: "CK" },
  { id: 2, name: "BoundaryBoss", points: 1080, predictions: 25, accuracy: "84%", initials: "BB" },
  { id: 3, name: "YA_Fan", points: 840, predictions: 21, accuracy: "81%", initials: "YA" },
  { id: 4, name: "CoverDrive", points: 760, predictions: 19, accuracy: "78%", initials: "CD" },
  { id: 5, name: "SixMachine", points: 690, predictions: 17, accuracy: "75%", initials: "SM" },
  { id: 6, name: "SpinWizard", points: 610, predictions: 15, accuracy: "73%", initials: "SW" },
  { id: 7, name: "PowerHitter", points: 540, predictions: 14, accuracy: "70%", initials: "PH" }
];

export default function Leaderboard({ matches = [], onBack }) {
  const [matchId, setMatchId] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const fans = useMemo(
    () => [...demoFans].sort((a, b) => b.points - a.points),
    []
  );

  const currentUser = fans.find(fan => fan.name === "YA_Fan");
  const currentRank = fans.findIndex(fan => fan.name === "YA_Fan") + 1;
  const totalPoints = fans.reduce((sum, fan) => sum + fan.points, 0);
  const topThree = fans.slice(0, 3);

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 600);
  };

  return (
    <div className="lb-page">

      <div className="lb-heading">
        <div>
          <div className="lb-eyebrow">
            <Flame size={15} /> THE FAN CHAMPIONSHIP
          </div>
          <h1>Leaderboard<span>.</span></h1>
          <p>Every prediction counts. Every point matters.</p>
        </div>

        <div className="lb-heading-trophy">
          <Trophy size={54} strokeWidth={1.5} />
          <span>SEASON 2026</span>
        </div>
      </div>

      <div className="lb-match-toolbar">
        <div className="lb-match-select">
          <label>COMPETITION</label>
          <select
            value={matchId}
            onChange={e => setMatchId(e.target.value)}
          >
            <option value="">All Matches</option>
            {matches.map(match => (
              <option key={match.id} value={String(match.id)}>
                {match.title || `Match #${match.id}`}
              </option>
            ))}
          </select>
        </div>

        <button
          className="lb-refresh"
          onClick={handleRefresh}
          disabled={refreshing}
        >
          <RefreshCw
            size={16}
            className={refreshing ? "lb-spinning" : ""}
          />
          {refreshing ? "Refreshing" : "Refresh"}
        </button>
      </div>

      <div className="lb-stats">
        <div className="lb-stat-card">
          <div className="lb-stat-icon blue"><UsersIcon /></div>
          <div>
            <span>TOTAL FANS</span>
            <strong>{fans.length}</strong>
          </div>
        </div>

        <div className="lb-stat-card">
          <div className="lb-stat-icon gold"><Trophy size={20} /></div>
          <div>
            <span>YOUR POINTS</span>
            <strong>{currentUser?.points ?? 0}</strong>
          </div>
        </div>

        <div className="lb-stat-card">
          <div className="lb-stat-icon green"><TrendingUp size={20} /></div>
          <div>
            <span>YOUR RANK</span>
            <strong>#{currentRank || "-"}</strong>
          </div>
        </div>

        <div className="lb-stat-card">
          <div className="lb-stat-icon purple"><Target size={20} /></div>
          <div>
            <span>TOTAL POINTS</span>
            <strong>{totalPoints.toLocaleString()}</strong>
          </div>
        </div>
      </div>

      <div className="lb-section-heading">
        <div>
          <span className="lb-section-label">THE CHAMPIONS</span>
          <h2>Top Performers</h2>
        </div>
        <span className="lb-live-tag"><span /> LIVE RANKINGS</span>
      </div>

      <div className="lb-podium">

        {topThree[1] && (
          <div className="lb-podium-card silver">
            <div className="lb-podium-medal"><Medal size={25} /></div>
            <div className="lb-avatar silver-avatar">{topThree[1].initials}</div>
            <h3>{topThree[1].name}</h3>
            <span className="lb-podium-position">2ND PLACE</span>
            <strong>{topThree[1].points.toLocaleString()} <small>PTS</small></strong>
            <div className="lb-podium-base">02</div>
          </div>
        )}

        {topThree[0] && (
          <div className="lb-podium-card first">
            <div className="lb-crown"><Crown size={28} /></div>
            <div className="lb-avatar gold-avatar">{topThree[0].initials}</div>
            <h3>{topThree[0].name}</h3>
            <span className="lb-podium-position">CHAMPION</span>
            <strong>{topThree[0].points.toLocaleString()} <small>PTS</small></strong>
            <div className="lb-podium-base">01</div>
          </div>
        )}

        {topThree[2] && (
          <div className="lb-podium-card bronze">
            <div className="lb-podium-medal"><Medal size={25} /></div>
            <div className="lb-avatar bronze-avatar">{topThree[2].initials}</div>
            <h3>{topThree[2].name}</h3>
            <span className="lb-podium-position">3RD PLACE</span>
            <strong>{topThree[2].points.toLocaleString()} <small>PTS</small></strong>
            <div className="lb-podium-base">03</div>
          </div>
        )}

      </div>

      <div className="lb-ranking-section">
        <div className="lb-section-heading">
          <div>
            <span className="lb-section-label">FAN COMMUNITY</span>
            <h2>All Rankings</h2>
          </div>
          <span className="lb-player-count">{fans.length} PLAYERS</span>
        </div>

        <div className="lb-table-wrap">
          <table className="lb-table">
            <thead>
              <tr>
                <th>RANK</th>
                <th>FAN</th>
                <th>PREDICTIONS</th>
                <th>ACCURACY</th>
                <th>POINTS</th>
              </tr>
            </thead>

            <tbody>
              {fans.map((fan, index) => (
                <tr
                  key={fan.id}
                  className={fan.name === "YA_Fan" ? "lb-current-user" : ""}
                >
                  <td>
                    <span className={`lb-rank-number ${index < 3 ? "top-rank" : ""}`}>
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </td>

                  <td>
                    <div className="lb-fan-name">
                      <span className="lb-small-avatar">
                        {fan.initials}
                      </span>

                      <strong className="lb-fan-username">
                        {fan.name}
                      </strong>

                      {fan.name === "YA_Fan" && (
                        <span className="lb-you-tag">YOU</span>
                      )}
                    </div>
                  </td>

                  <td>{fan.predictions}</td>
                  <td>
                    <span className="lb-accuracy">{fan.accuracy}</span>
                  </td>
                  <td>
                    <strong className="lb-points">
                      {fan.points.toLocaleString()} <small>PTS</small>
                    </strong>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="lb-bottom-banner">
        <div className="lb-banner-icon"><Zap size={25} /></div>
        <div>
          <h3>Your next prediction could change everything.</h3>
          <p>Keep playing, keep predicting and climb the leaderboard.</p>
        </div>
        <Star className="lb-banner-star" size={30} />
      </div>

      <button className="lb-back-button" onClick={onBack}>
        <ArrowLeft size={17} /> Back to Dashboard
      </button>

      <p className="lb-demo-note">
        DEMO RANKINGS · SAMPLE DATA FOR UI PREVIEW
      </p>

    </div>
  );
}

function UsersIcon() {
  return <Medal size={20} />;
}
