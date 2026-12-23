
import { useEffect, useRef, useState } from "react";
import {
  MessageCircle, Send, ArrowLeft, RefreshCw,
  Users, Radio, ShieldCheck
} from "lucide-react";
import api from "../services/api";
import "./FanChat.css";

export default function FanChat({ matches = [], onBack }) {
  const [matchId, setMatchId] = useState("");
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const bottomRef = useRef(null);

  const currentUser = (() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "{}");
    } catch {
      return {};
    }
  })();

  const loadMessages = async (silent = false) => {
    if (!matchId) return;

    if (!silent) setLoading(true);

    try {
      const response = await api.get(
        `/matches/${matchId}/chat`
      );

      const sorted = [...response.data].reverse();
      setMessages(sorted);
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load chat messages."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!matchId) {
      setMessages([]);
      return;
    }

    loadMessages();

    const interval = setInterval(() => {
      loadMessages(true);
    }, 4000);

    return () => clearInterval(interval);
  }, [matchId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth"
    });
  }, [messages]);

  const sendMessage = async (e) => {
    e.preventDefault();

    const text = message.trim();

    if (!text || !matchId || sending) return;

    setSending(true);
    setError("");

    try {
      await api.post(`/matches/${matchId}/chat`, {
        text
      });

      setMessage("");
      await loadMessages(true);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Message could not be sent."
      );
    } finally {
      setSending(false);
    }
  };

  const formatTime = (value) => {
    if (!value) return "";

    return new Date(value).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  return (
    <div className="fan-chat-page">

      <div className="fc-header">
        <div>
          <div className="fc-eyebrow">
            <Radio size={15} /> LIVE FAN COMMUNITY
          </div>
          <h1>Fan Chat<span>.</span></h1>
          <p>Every fan has a voice. Every match has a story.</p>
        </div>

        <div className="fc-header-icon">
          <MessageCircle size={38} />
        </div>
      </div>

      <div className="fc-toolbar">
        <div>
          <label>SELECT MATCH</label>
          <select
            value={matchId}
            onChange={(e) => setMatchId(e.target.value)}
          >
            <option value="">Choose a match</option>
            {matches.map((match) => (
              <option key={match.id} value={match.id}>
                {match.title ||
                  `${match.teamA || "Team A"} vs ${match.teamB || "Team B"}`}
              </option>
            ))}
          </select>
        </div>

        <div className="fc-status">
          <span />
          AUTO REFRESH · 4 SEC
        </div>
      </div>

      <div className="fc-chat-card">

        <div className="fc-chat-heading">
          <div>
            <div className="fc-chat-icon">
              <MessageCircle size={20} />
            </div>
            <div>
              <h2>Match Discussion</h2>
              <p>Connect with fellow cricket fans</p>
            </div>
          </div>

          <div className="fc-member-tag">
            <Users size={15} />
            {messages.length} MESSAGES
          </div>
        </div>

        <div className="fc-messages">

          {!matchId ? (
            <div className="fc-empty">
              <MessageCircle size={42} />
              <h3>Select a match to join the conversation</h3>
              <p>Choose a match above to view its fan discussion.</p>
            </div>
          ) : loading && messages.length === 0 ? (
            <div className="fc-empty">
              <RefreshCw className="fc-spin" size={30} />
              <p>Loading conversations...</p>
            </div>
          ) : messages.length === 0 ? (
            <div className="fc-empty">
              <MessageCircle size={42} />
              <h3>Start the conversation!</h3>
              <p>Be the first fan to share your thoughts.</p>
            </div>
          ) : (
            messages.map((item) => {
              const isMe =
                String(item.userId) === String(currentUser.id);

              const initials = (item.userName || "F")
                .split(" ")
                .map(word => word[0])
                .join("")
                .slice(0, 2)
                .toUpperCase();

              return (
                <div
                  key={item.id}
                  className={`fc-message ${isMe ? "fc-mine" : ""}`}
                >
                  <div className="fc-avatar">{initials}</div>

                  <div className="fc-message-content">
                    <div className="fc-message-meta">
                      <strong>{item.userName}</strong>
                      {isMe && <span className="fc-you">YOU</span>}
                      <time>{formatTime(item.createdAt)}</time>
                    </div>

                    <div className="fc-bubble">
                      {item.message}
                    </div>
                  </div>
                </div>
              );
            })
          )}

          <div ref={bottomRef} />
        </div>

        {error && <div className="fc-error">{error}</div>}

        <form className="fc-input-area" onSubmit={sendMessage}>
          <input
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={
              matchId
                ? "Share your cricket thoughts..."
                : "Select a match first..."
            }
            maxLength={1000}
            disabled={!matchId || sending}
          />

          <button
            type="submit"
            disabled={!matchId || !message.trim() || sending}
          >
            <Send size={18} />
            {sending ? "Sending" : "Send"}
          </button>
        </form>

        <div className="fc-footer">
          <ShieldCheck size={14} />
          Be respectful. Keep the cricket spirit alive.
        </div>

      </div>

      <button className="fc-back" onClick={onBack}>
        <ArrowLeft size={17} /> Back to Dashboard
      </button>

    </div>
  );
}
