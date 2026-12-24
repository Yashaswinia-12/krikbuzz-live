
import { useEffect, useState } from "react";
import {
  Activity,
  ShieldCheck,
  LayoutDashboard,
  Radio,
  Target,
  Trophy,
  MessageCircle,
  Sparkles,
  Bell,
  LogOut,
  Menu,
  ChevronRight,
  Users,
  X
} from "lucide-react";

import api from "./services/api";
import Login from "./pages/Login";
import MatchCentre from "./pages/MatchCentre";
import Predictions from "./pages/Predictions";
import Leaderboard from "./pages/Leaderboard";
import FanChat from "./pages/FanChat";
import AskMatchAI from "./pages/AskMatchAI";
import AdminPanel from "./pages/AdminPanel";

import "./App.css";

const navigation = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Live Matches", icon: Radio },
  { name: "Predictions", icon: Target },
  { name: "Leaderboard", icon: Trophy },
  { name: "Fan Chat", icon: MessageCircle },
  { name: "Ask Match AI", icon: Sparkles },
  { name: "Admin Panel", icon: ShieldCheck }
];

function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    return null;
  }
}

function getTeamName(team) {
  if (typeof team === "string") return team;
  return team?.name || team?.shortName || team?.teamName || "TBD";
}

function isLive(match) {
  return String(match?.status || "").toLowerCase().includes("live");
}

function MatchCard({ match, onOpen }) {
  const teamA = getTeamName(match.teamA);
  const teamB = getTeamName(match.teamB);

  return (
    <article className="match-card">
      <div className="match-top">
        <span className="live-tag">
          <span />
          {isLive(match) ? "LIVE NOW" : (match.status || "UPCOMING")}
        </span>

        <span className="match-format">
          {match.format || match.matchType || "CRICKET"}
        </span>
      </div>

      <p className="venue">
        {match.venue || match.location || "Cricket Match"}
      </p>

      <div className="team-row">
        <div className="team-info">
          <div className="team-logo">
            {teamA.substring(0, 3).toUpperCase()}
          </div>
          <strong>{teamA}</strong>
        </div>
        <div className="score">
          <strong>{match.teamAScore || "\u2014"}</strong>
        </div>
      </div>

      <div className="team-row">
        <div className="team-info">
          <div className="team-logo second">
            {teamB.substring(0, 3).toUpperCase()}
          </div>
          <strong>{teamB}</strong>
        </div>
        <div className="score">
          <strong>{match.teamBScore || "\u2014"}</strong>
        </div>
      </div>

      <div className="match-current-score">
        <span>INNINGS {match.innings ?? 1}</span>
        <strong>{match.runs ?? 0}/{match.wickets ?? 0}</strong>
        <span>
          {Math.floor((match.legalBalls ?? 0) / 6)}.
          {(match.legalBalls ?? 0) % 6} overs
        </span>
      </div>

      <div className="match-footer">
        <span>{match.title || `${teamA} vs ${teamB}`}</span>
        <button onClick={onOpen}>
          Match Centre <ChevronRight size={15} />
        </button>
      </div>
    </article>
  );
}

export default function App() {
  const [user, setUser] = useState(getStoredUser);
  const [active, setActive] = useState("Dashboard");
  const [matches, setMatches] = useState([]);
  const [loadingMatches, setLoadingMatches] = useState(false);
  const [matchError, setMatchError] = useState("");
  const [selectedMatchId, setSelectedMatchId] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!user || !localStorage.getItem("token")) return;

    let cancelled = false;

    const fetchMatches = async () => {
      setLoadingMatches(true);
      setMatchError("");

      try {
        const response = await api.get("/matches");

        const data = response.data;
        const matchList = Array.isArray(data)
          ? data
          : Array.isArray(data?.matches)
            ? data.matches
            : [];

        if (!cancelled) {
          setMatches(matchList);
        }
      } catch (error) {
        if (!cancelled) {
          setMatchError(
            error.response?.data?.message ||
            "Unable to load matches. Please refresh the page."
          );
        }
      } finally {
        if (!cancelled) {
          setLoadingMatches(false);
        }
      }
    };

    fetchMatches();

    return () => {
      cancelled = true;
    };
  }, [user]);

  const handleLogin = (loggedInUser) => {
    setUser(loggedInUser);
    setActive("Dashboard");
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    setMatches([]);
    setSelectedMatchId(null);
    setActive("Dashboard");
  };

  const openMatch = (matchId) => {
    setSelectedMatchId(matchId);
    setActive("Match Centre");
  };

  const goBack = () => {
    setActive("Dashboard");
    setSelectedMatchId(null);
  };

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  const liveMatches = matches.filter(isLive);
  const displayedMatches =
    active === "Live Matches" ? liveMatches : matches;

  const userName =
    user.name || user.fullName || user.email?.split("@")[0] || "Cricket Fan";

  const isAdmin = String(user.role || "").toUpperCase() === "ADMIN";

  const pageTitles = {
    Dashboard: "Dashboard",
    "Live Matches": "Live Matches",
    Predictions: "Predictions",
    Leaderboard: "Leaderboard",
    "Fan Chat": "Fan Chat",
    "Ask Match AI": "Ask Match AI",
    "Match Centre": "Match Centre",
    "Admin Panel": "Admin Panel"
  };

  const renderPage = () => {
    switch (active) {
      case "Match Centre":
        return (
          <MatchCentre
            matchId={selectedMatchId}
            onBack={goBack}
          />
        );

      case "Predictions":
        return (
          <Predictions
            matches={matches}
            onBack={goBack}
          />
        );

      case "Leaderboard":
        return (
          <Leaderboard
            matches={matches}
            onBack={goBack}
          />
        );

      case "Fan Chat":
        return (
          <FanChat
            matches={matches}
            onBack={goBack}
          />
        );

      case "Ask Match AI":
        return (
          <AskMatchAI
            matches={matches}
            onBack={goBack}
          />
        );

      case "Admin Panel":
        return isAdmin ? <AdminPanel matches={matches} /> : null;

      case "Dashboard":
      case "Live Matches":
        return (
          <>
            {active === "Dashboard" && (
              <>
                <section className="welcome">
                  <div>
                    <span className="eyebrow">
                      YOUR CRICKET UNIVERSE
                    </span>
                    <h1>
                      Welcome back,
                      <br />
                      <span>{userName}!</span>
                    </h1>
                    <p>
                      Stay connected with every ball, every match
                      and every moment.
                    </p>
                  </div>

                  <div className="welcome-icon">{"\u{1F3CF}"}</div>
                </section>

                <section className="stats-grid">
                  <div className="stat-card">
                    <div className="stat-icon green">
                      <Activity size={23} />
                    </div>
                    <div>
                      <small>TOTAL MATCHES</small>
                      <h2>{matches.length}</h2>
                    </div>
                  </div>

                  <div className="stat-card">
                    <div className="stat-icon orange">
                      <Radio size={23} />
                    </div>
                    <div>
                      <small>LIVE MATCHES</small>
                      <h2>{liveMatches.length}</h2>
                    </div>
                  </div>

                  <div className="stat-card">
                    <div className="stat-icon purple">
                      <Users size={23} />
                    </div>
                    <div>
                      <small>YOUR COMMUNITY</small>
                      <h2>Fans</h2>
                    </div>
                  </div>
                </section>
              </>
            )}

            <section className="section">
              <div className="section-heading">
                <div>
                  <span className="eyebrow">
                    {active === "Live Matches" ? "HAPPENING NOW" : "CRICKET ACTION"}
                  </span>
                  <h2>
                    {active === "Live Matches" ? "Live Matches" : "Matches"}
                    {active === "Live Matches" && (
                      <span className="live-dot" />
                    )}
                  </h2>
                </div>

                {active === "Dashboard" && (
                  <button
                    className="view-all"
                    onClick={() => setActive("Live Matches")}
                  >
                    View Live Matches <ChevronRight size={15} />
                  </button>
                )}
              </div>

              {loadingMatches && (
                <p className="muted-text">Loading matches...</p>
              )}

              {matchError && (
                <p className="muted-text">{matchError}</p>
              )}

              {!loadingMatches && !matchError &&
                displayedMatches.length === 0 && (
                  <div className="panel">
                    <p className="muted-text">
                      {active === "Live Matches"
                        ? "There are no live matches right now."
                        : "No matches are available yet."}
                    </p>
                  </div>
                )}

              <div className="match-grid">
                {displayedMatches.map((match) => (
                  <MatchCard
                    key={match.id ?? match.matchId}
                    match={match}
                    onOpen={() => openMatch(match.id ?? match.matchId)}
                  />
                ))}
              </div>
            </section>

            {active === "Dashboard" && (
              <>
                <section className="bottom-grid">
                  <div className="panel">
                    <div className="panel-heading">
                      <div>
                        <Target size={19} className="green-text" />
                        <h3>Match Predictions</h3>
                      </div>
                    </div>

                    <p className="muted-text">
                      Make your predictions, choose your scoring
                      bucket and test your cricket knowledge.
                    </p>

                    <button
                      className="primary-btn"
                      onClick={() => setActive("Predictions")}
                    >
                      Make a Prediction <ChevronRight size={16} />
                    </button>
                  </div>

                  <div className="panel">
                    <div className="panel-heading">
                      <div>
                        <Trophy size={19} className="gold-text" />
                        <h3>Fan Leaderboard</h3>
                      </div>
                    </div>

                    <p className="muted-text">
                      See how you rank against other cricket fans
                      and explore the leaderboard.
                    </p>

                    <button
                      className="text-btn"
                      onClick={() => setActive("Leaderboard")}
                    >
                      Explore Leaderboard <ChevronRight size={15} />
                    </button>
                  </div>
                </section>

                <section className="ai-banner">
                  <div className="ai-symbol">
                    <Sparkles size={25} />
                  </div>

                  <div>
                    <h2>Meet Your Cricket AI Assistant</h2>
                    <p>
                      Ask questions, explore match insights and
                      get AI-powered cricket assistance.
                    </p>
                  </div>

                  <button onClick={() => setActive("Ask Match AI")}>
                    Ask Match AI <ChevronRight size={16} />
                  </button>
                </section>
              </>
            )}
          </>
        );

      default:
        return null;
    }
  };

  return (
    <div className="app">
      <aside className={`sidebar ${sidebarOpen ? "show" : ""}`}>
        <div className="brand">
          <div className="brand-icon">
            <Activity size={25} />
          </div>
          <div>
            <h2>KRIKBUZZ <span>LIVE</span></h2>
            <small>THE CRICKET EXPERIENCE</small>
          </div>
        </div>

        <p className="nav-label">MENU</p>

        <nav>
          {navigation.filter(({ name }) => name !== "Admin Panel" || isAdmin).map(({ name, icon: Icon }) => (
            <button
              key={name}
              className={`nav-item ${active === name ? "active" : ""}`}
              onClick={() => {
                setActive(name);
                setSelectedMatchId(null);
                setSidebarOpen(false);
              }}
            >
              <Icon size={18} />
              <span>{name}</span>

              {name === "Live Matches" && liveMatches.length > 0 && (
                <span className="nav-count">{liveMatches.length}</span>
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="profile-avatar">
            {userName.charAt(0).toUpperCase()}
          </div>
          <div>
            <strong>{userName}</strong>
            <small>{isAdmin ? "Cricket Admin" : "Cricket Fan"}</small>
          </div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div className="top-left">
            <button
              className="menu-btn"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              aria-label="Toggle menu"
            >
              {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>

            <div>
              <h3>{pageTitles[active] || active}</h3>
              <p>Your home for everything cricket.</p>
            </div>
          </div>

          <div className="top-actions">
            <button
              className="icon-btn notification"
              aria-label="Notifications"
            >
              <Bell size={18} />
              <span />
            </button>

            <button
              className="icon-btn"
              onClick={handleLogout}
              title="Logout"
              aria-label="Logout"
            >
              <LogOut size={18} />
            </button>
          </div>
        </header>

        {renderPage()}

        <footer>
          <span>\u00A9 2026 KRIKBUZZ LIVE</span>
          <span>MADE FOR THE LOVE OF CRICKET</span>
        </footer>
      </main>
    </div>
  );
}






