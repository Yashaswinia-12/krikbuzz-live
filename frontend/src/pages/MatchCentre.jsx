
import { useEffect, useRef, useState } from "react";
import api from "../services/api";
import LiveScoreboard from "../components/LiveScoreboard";

export default function MatchCentre({ matchId, onBack }) {
  const [balls, setBalls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastSeq, setLastSeq] = useState(0);
  const [connection, setConnection] = useState("CONNECTING");

  const lastSeqRef = useRef(0);

  const getCommentary = (ball) => {
    const event = (ball.eventType || "RUNS").toUpperCase();

    const messages = {
      DOT: "No run. Good delivery!",
      FOUR: "FOUR! Beautifully played to the boundary!",
      SIX: "SIX! That's gone all the way!",
      RUN: `Quick single taken. ${ball.runs ?? 1} run${Number(ball.runs ?? 1) === 1 ? "" : "s"} added.`,
      WIDE: "Wide ball! Extra run added.",
      WICKET: "OUT! The batter is dismissed!",
      NO_BALL: "No ball! An extra run awarded.",
      BYE: "Runs taken through byes.",
      LEG_BYE: "Runs taken through leg byes."
    };

    return ball.commentary &&
      !ball.commentary.toLowerCase().startsWith("simulated event")
      ? ball.commentary
      : messages[event] || "Delivery completed.";
  };

  useEffect(() => {
    if (!matchId) return;

    let active = true;
    let socket = null;
    let reconnectTimer = null;
    let reconnectDelay = 2000;

    lastSeqRef.current = 0;
    setBalls([]);
    setLastSeq(0);
    setLoading(true);
    setError("");
    setConnection("CONNECTING");

    const addBalls = (newBalls) => {
      if (!active || !Array.isArray(newBalls) || !newBalls.length) return;

      setBalls((previous) => {
        const combined = [...previous, ...newBalls];

        const unique = Array.from(
          new Map(
            combined.map((ball) => [Number(ball.seq), ball])
          ).values()
        );

        return unique.sort(
          (a, b) => Number(b.seq) - Number(a.seq)
        );
      });

      const highestSeq = Math.max(
        lastSeqRef.current,
        ...newBalls.map((ball) => Number(ball.seq || 0))
      );

      lastSeqRef.current = highestSeq;
      setLastSeq(highestSeq);
    };

    const loadPreviousBalls = async () => {
      try {
        const response = await api.get(
          `/matches/${matchId}/balls?since=0`
        );

        if (!active) return;

        addBalls(response.data?.balls || []);
        setError("");
      } catch (err) {
        console.error("Initial ball loading error:", err);

        if (active) {
          setError("Unable to load previous deliveries.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    const connectWebSocket = () => {
      if (!active) return;

      setConnection("CONNECTING");

      const wsBase =
        import.meta.env.VITE_WS_BASE_URL ||
        (import.meta.env.VITE_API_URL
          ? import.meta.env.VITE_API_URL
              .replace(/^http/, "ws")
              .replace(/\/api\/?$/, "") + "/ws"
          : "ws://localhost:8081/ws");

      const separator = wsBase.includes("?") ? "&" : "?";

      const wsUrl =
        `${wsBase}${separator}matchId=${encodeURIComponent(matchId)}` +
        `&since=${lastSeqRef.current}`;

      socket = new WebSocket(wsUrl);

      socket.onopen = () => {
        if (!active) return;

        console.log("WebSocket connected:", matchId);
        setConnection("CONNECTED");
        reconnectDelay = 2000;
      };

      socket.onmessage = (event) => {
        if (!active) return;

        try {
          const message = JSON.parse(event.data);

          if (message.status === "connected") {
            console.log("Watching match:", message.matchId);
            return;
          }

          if (Array.isArray(message.balls)) {
            addBalls(message.balls);
          } else if (message.seq !== undefined) {
            addBalls([message]);
          }
        } catch (err) {
          console.error("WebSocket message error:", err);
        }
      };

      socket.onerror = (err) => {
        console.error("WebSocket error:", err);
      };

      socket.onclose = () => {
        if (!active) return;

        setConnection("DISCONNECTED");

        reconnectTimer = setTimeout(() => {
          if (active) connectWebSocket();
        }, reconnectDelay);

        reconnectDelay = Math.min(reconnectDelay * 2, 15000);
      };
    };

    const start = async () => {
      await loadPreviousBalls();

      if (active) connectWebSocket();
    };

    start();

    return () => {
      active = false;

      if (reconnectTimer) clearTimeout(reconnectTimer);

      if (socket) {
        socket.onclose = null;
        socket.close();
      }
    };
  }, [matchId]);

  return (
    <section className="section">
      <div className="section-heading">
        <div>
          <span className="eyebrow">LIVE MATCH COVERAGE</span>
          <h2>Match Centre</h2>
        </div>

        <button className="view-all" onClick={onBack}>
          Back to Matches
        </button>
      </div>

      {/* LIVE SCOREBOARD */}
      <LiveScoreboard matchId={matchId} />

      {/* BALL-BY-BALL COMMENTARY */}
      <div className="panel">
        <div className="panel-heading">
          <div>
            <h3>Ball-by-Ball Commentary</h3>
            <p className="muted-text">Match ID: {matchId}</p>
          </div>

          <span className="live-tag">
            <span /> LIVE
          </span>
        </div>

        <p className="muted-text">
          WebSocket: {connection}
        </p>

        {loading && (
          <p className="muted-text">Loading deliveries...</p>
        )}

        {error && (
          <p className="muted-text">{error}</p>
        )}

        {!loading && balls.length === 0 && (
          <p className="muted-text">
            No deliveries available yet.
          </p>
        )}

        {balls.map((ball) => (
          <div className="leader-row" key={ball.seq}>
            <span className="rank">
              Ball {ball.seq}
            </span>

            <strong>
              {ball.eventType || "RUNS"}
            </strong>

            <span>
              {ball.runs ?? 0} runs
              {ball.wickets ? " · WICKET" : ""}
            </span>

            <span className="muted-text">
              {getCommentary(ball)}
            </span>
          </div>
        ))}

        <div className="match-footer">
          <span>Latest sequence: {lastSeq}</span>
          <span>Live WebSocket updates</span>
        </div>
      </div>
    </section>
  );
}
