
import { useState } from "react";
import {
  Sparkles, Send, ArrowLeft, Bot,
  User, BrainCircuit, RotateCcw
} from "lucide-react";
import api from "../services/api";
import "./AskMatchAI.css";

export default function AskMatchAI({ matches = [], onBack }) {
  const [matchId, setMatchId] = useState("");
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [chat, setChat] = useState([
    {
      role: "ai",
      text: "Hello, cricket fan! 🏏 I'm your KRIKBUZZ LIVE AI assistant. Select a match and ask me about its score, performance, recorded events or cricket strategy."
    }
  ]);

  const suggestions = [
    "Analyze the current match.",
    "How is the batting team performing?",
    "Summarize the recent match events.",
    "What does the current score tell us?"
  ];

  const askQuestion = async (e, selectedQuestion) => {
    e?.preventDefault();

    const text = (selectedQuestion || question).trim();

    if (!text || !matchId || loading) return;

    setChat(prev => [...prev, { role: "user", text }]);
    setQuestion("");
    setLoading(true);
    setError("");

    try {
      const response = await api.post(
        `/matches/${matchId}/ask`,
        { question: text }
      );

      setChat(prev => [
        ...prev,
        {
          role: "ai",
          text: response.data.answer ||
            "The AI service returned an empty answer."
        }
      ]);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to contact Match AI. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const resetChat = () => {
    setChat([
      {
        role: "ai",
        text: "Chat restarted! Select a match and ask me anything about its recorded cricket information."
      }
    ]);
    setError("");
  };

  return (
    <div className="mai-page">

      <div className="mai-header">
        <div>
          <div className="mai-eyebrow">
            <Sparkles size={15} /> INTELLIGENT CRICKET ASSISTANT
          </div>
          <h1>Ask Match AI<span>.</span></h1>
          <p>Smarter cricket insights, powered by Gemini AI.</p>
        </div>

        <div className="mai-header-icon">
          <BrainCircuit size={40} />
        </div>
      </div>

      <div className="mai-workspace">

        <aside className="mai-sidebar">
          <div className="mai-sidebar-title">
            <Sparkles size={17} />
            AI ASSISTANT
          </div>

          <div className="mai-status">
            <span />
            GEMINI INTEGRATION
          </div>

          <label>SELECT MATCH</label>

          <select
            value={matchId}
            onChange={e => setMatchId(e.target.value)}
          >
            <option value="">Choose a match</option>
            {matches.map(match => (
              <option key={match.id} value={match.id}>
                {match.title ||
                  `${match.teamA || "Team A"} vs ${match.teamB || "Team B"}`}
              </option>
            ))}
          </select>

          <div className="mai-sidebar-divider" />

          <h3>TRY ASKING</h3>

          {suggestions.map((item, index) => (
            <button
              key={index}
              className="mai-suggestion"
              onClick={() => {
                if (matchId && !loading) {
                  askQuestion(null, item);
                } else {
                  setError("Please select a match first.");
                }
              }}
              disabled={loading}
            >
              {item}
            </button>
          ))}

          <div className="mai-powered">
            <Sparkles size={15} />
            Powered by Gemini
          </div>
        </aside>

        <section className="mai-chat">

          <div className="mai-chat-header">
            <div className="mai-bot-icon">
              <Bot size={21} />
            </div>
            <div>
              <h2>Match Intelligence</h2>
              <p>Your personal cricket analyst</p>
            </div>

            <button
              className="mai-reset"
              onClick={resetChat}
              title="Restart conversation"
            >
              <RotateCcw size={17} />
            </button>
          </div>

          <div className="mai-messages">

            {chat.map((item, index) => (
              <div
                key={index}
                className={`mai-message ${item.role === "user" ? "mai-user" : "mai-assistant"}`}
              >
                <div className="mai-message-icon">
                  {item.role === "user"
                    ? <User size={17} />
                    : <Bot size={17} />}
                </div>

                <div className="mai-message-content">
                  <span>
                    {item.role === "user" ? "YOU" : "KRIKBUZZ AI"}
                  </span>
                  <p>{item.text}</p>
                </div>
              </div>
            ))}

            {loading && (
              <div className="mai-message mai-assistant">
                <div className="mai-message-icon">
                  <Bot size={17} />
                </div>
                <div className="mai-message-content">
                  <span>KRIKBUZZ AI</span>
                  <p className="mai-thinking">
                    Analyzing match information...
                  </p>
                </div>
              </div>
            )}

          </div>

          {error && <div className="mai-error">{error}</div>}

          <form
            className="mai-input-area"
            onSubmit={askQuestion}
          >
            <input
              value={question}
              onChange={e => setQuestion(e.target.value)}
              placeholder={
                matchId
                  ? "Ask anything about this match..."
                  : "Select a match to start..."
              }
              disabled={!matchId || loading}
              maxLength={1000}
            />

            <button
              type="submit"
              disabled={!matchId || !question.trim() || loading}
            >
              <Send size={18} />
              Ask AI
            </button>
          </form>

          <div className="mai-disclaimer">
            AI responses are generated from available stored match information.
            Verify important match details independently.
          </div>

        </section>
      </div>

      <button className="mai-back" onClick={onBack}>
        <ArrowLeft size={17} /> Back to Dashboard
      </button>

    </div>
  );
}
