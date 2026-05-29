import { useEffect, useState, useContext, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { getMessages, sendMessage } from "../api/messagesApi";
import { getUserById } from "../api/usersApi";

function Messages() {
  const { id: receiverId } = useParams();
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [messages, setMessages]       = useState([]);
  const [text, setText]               = useState("");
  const [loading, setLoading]         = useState(true);
  const [sending, setSending]         = useState(false);
  const [error, setError]             = useState("");
  const [receiverName, setReceiverName] = useState("");
  const bottomRef = useRef(null);

  useEffect(() => {
    if (!user) { navigate("/login"); return; }
    loadMessages();
    loadReceiverName();
  }, [receiverId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const loadReceiverName = async () => {
    try {
      const res = await getUserById(receiverId);
      setReceiverName(res.data.name || `Користувач #${receiverId}`);
    } catch {
      setReceiverName(`Користувач #${receiverId}`);
    }
  };

  const loadMessages = async () => {
    setLoading(true);
    try {
      const res = await getMessages();
      const filtered = res.data.filter(
        (m) =>
          (m.sender_id === user.id   && m.receiver_id === Number(receiverId)) ||
          (m.receiver_id === user.id && m.sender_id   === Number(receiverId))
      );
      setMessages(filtered);
    } catch (e) {
      setError("Помилка завантаження повідомлень");
    } finally {
      setLoading(false);
    }
  };

  const handleSend = async () => {
    if (!text.trim()) return;
    setSending(true);
    try {
      await sendMessage({
        receiver_id:  Number(receiverId),
        car_id:       null,
        message_text: text.trim(),
      });
      setText("");
      await loadMessages();
    } catch (e) {
      setError("Не вдалося надіслати повідомлення");
    } finally {
      setSending(false);
    }
  };

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const formatTime = (ts) =>
    new Date(ts).toLocaleString("uk-UA", {
      day: "2-digit", month: "2-digit", year: "numeric",
      hour: "2-digit", minute: "2-digit",
    });

  return (
    <div style={styles.page}>
      <div style={styles.container}>

        <div style={styles.header}>
          <button style={styles.backBtn} onClick={() => navigate(-1)}>← Назад</button>
          <h2 style={styles.title}>💬 {receiverName}</h2>
        </div>

        {error && <p style={styles.error}>{error}</p>}

        <div style={styles.chatBox}>
          {loading ? (
            <p style={styles.hint}>Завантаження...</p>
          ) : messages.length === 0 ? (
            <p style={styles.hint}>Повідомлень ще немає. Напишіть першим!</p>
          ) : (
            messages.map((msg) => {
              const isMine = msg.sender_id === user.id;
              return (
                <div key={msg.id} style={{ display: "flex", justifyContent: isMine ? "flex-end" : "flex-start", marginBottom: 10 }}>
                  <div style={{ ...styles.bubble, ...(isMine ? styles.bubbleMine : styles.bubbleOther) }}>
                    <p style={styles.msgText}>{msg.message_text}</p>
                    <span style={styles.msgTime}>{formatTime(msg.created_at)}</span>
                  </div>
                </div>
              );
            })
          )}
          <div ref={bottomRef} />
        </div>

        <div style={styles.inputRow}>
          <textarea
            style={styles.textarea}
            placeholder="Введіть повідомлення... (Enter — надіслати)"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKey}
            rows={2}
          />
          <button style={{ ...styles.sendBtn, opacity: (sending || !text.trim()) ? 0.5 : 1 }}
            onClick={handleSend} disabled={sending || !text.trim()}>
            {sending ? "..." : "Надіслати"}
          </button>
        </div>

      </div>
    </div>
  );
}

const styles = {
  page:      { minHeight: "100vh", background: "#94b5e0", display: "flex", justifyContent: "center", padding: "24px 16px" },
  container: { width: "100%", maxWidth: 560, background: "#fff", borderRadius: 12, boxShadow: "0 4px 20px rgba(0,0,0,0.12)", display: "flex", flexDirection: "column", overflow: "hidden", height: "fit-content" },
  header:    { background: "#6b7280", color: "#fff", padding: "14px 18px", display: "flex", alignItems: "center", gap: 14 },
  backBtn:   { background: "transparent", color: "#fff", border: "1px solid rgba(255,255,255,0.6)", borderRadius: 6, padding: "5px 11px", cursor: "pointer", fontSize: 13, margin: 0, flexShrink: 0 },
  title:     { margin: 0, fontSize: 16, color: "#fff", fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
  error:     { color: "#ef4444", padding: "8px 18px", background: "#fef2f2", margin: 0 },
  chatBox:   { flex: 1, minHeight: 280, maxHeight: 380, overflowY: "auto", padding: "16px", background: "#f8fafc" },
  hint:      { textAlign: "center", color: "#9ca3af", marginTop: 40 },
  bubble:    { maxWidth: "72%", padding: "9px 13px", borderRadius: 12 },
  bubbleMine:  { background: "#2563eb", color: "#fff", borderBottomRightRadius: 2 },
  bubbleOther: { background: "#e5e7eb", color: "#111", borderBottomLeftRadius: 2 },
  msgText:   { margin: 0, fontSize: 14, lineHeight: 1.4, whiteSpace: "pre-wrap", color: "inherit" },
  msgTime:   { fontSize: 10, opacity: 0.65, display: "block", marginTop: 3, textAlign: "right", color: "inherit" },
  inputRow:  { display: "flex", gap: 8, padding: "12px 16px", borderTop: "1px solid #e5e7eb", background: "#fff" },
  textarea:  { flex: 1, resize: "none", borderRadius: 8, border: "1px solid #d1d5db", padding: "9px 11px", fontSize: 14, fontFamily: "Inter, Arial, sans-serif", outline: "none", width: "auto", margin: 0 },
  sendBtn:   { background: "#86001f", color: "#fff", border: "none", borderRadius: 8, padding: "0 18px", cursor: "pointer", fontWeight: "bold", fontSize: 13, margin: 0, flexShrink: 0 },
};

export default Messages;
