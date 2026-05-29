import { useEffect, useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { getMessages, sendMessage } from "../api/messagesApi";
import { findUserByEmail, getUserById } from "../api/usersApi";
import "../styles/AllMessages.css";

function AllMessages() {
  const { user } = useContext(AuthContext);
  const navigate  = useNavigate();

  const [threads, setThreads]       = useState([]);
  const [userNames, setUserNames]   = useState({});
  const [loading, setLoading]       = useState(true);
  const [showForm, setShowForm]     = useState(false);
  const [email, setEmail]           = useState("");
  const [msgText, setMsgText]       = useState("");
  const [foundUser, setFoundUser]   = useState(null);
  const [searchErr, setSearchErr]   = useState("");
  const [sendErr, setSendErr]       = useState("");
  const [searching, setSearching]   = useState(false);
  const [sending, setSending]       = useState(false);
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    if (!user) { navigate("/login"); return; }
    loadAll();
  }, []);

  const loadAll = async () => {
    setLoading(true);
    try {
      const res = await getMessages();
      const map = {};
      res.data.forEach((msg) => {
        const otherId = msg.sender_id === user.id ? msg.receiver_id : msg.sender_id;
        if (!map[otherId] || new Date(msg.created_at) > new Date(map[otherId].created_at)) {
          map[otherId] = msg;
        }
      });
      const threadList = Object.entries(map).map(([id, msg]) => ({ otherId: Number(id), lastMsg: msg }));
      setThreads(threadList);

      // Завантажити імена всіх співрозмовників
      const names = {};
      await Promise.all(
        threadList.map(async ({ otherId }) => {
          try {
            const r = await getUserById(otherId);
            names[otherId] = r.data.name || `Користувач #${otherId}`;
          } catch {
            names[otherId] = `Користувач #${otherId}`;
          }
        })
      );
      setUserNames(names);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleFindUser = async () => {
    if (!email.trim()) return;
    setSearching(true);
    setSearchErr("");
    setFoundUser(null);
    try {
      const res = await findUserByEmail(email.trim());
      if (res.data.id === user.id) {
        setSearchErr("Це ваш власний акаунт");
      } else {
        setFoundUser(res.data);
      }
    } catch (e) {
      setSearchErr("Користувача з таким email не знайдено");
    } finally {
      setSearching(false);
    }
  };

  const handleSend = async () => {
    if (!foundUser || !msgText.trim()) return;
    setSending(true);
    setSendErr("");
    try {
      await sendMessage({
        receiver_id:  foundUser.id,
        car_id:       null,
        message_text: msgText.trim(),
      });
      setSuccessMsg(`Повідомлення надіслано користувачу ${foundUser.name}!`);
      setShowForm(false);
      setEmail("");
      setMsgText("");
      setFoundUser(null);
      await loadAll();
      setTimeout(() => setSuccessMsg(""), 4000);
    } catch (e) {
      setSendErr("Не вдалося надіслати повідомлення");
    } finally {
      setSending(false);
    }
  };

  const formatTime = (ts) =>
    new Date(ts).toLocaleString("uk-UA", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });

  return (
    <div className="msg-page">
      <div className="msg-container">

        <div className="msg-header">
          <h2 className="msg-title">💬 Мої повідомлення</h2>
          <button className="msg-new-btn" onClick={() => {
            setShowForm(!showForm);
            setSearchErr(""); setSendErr(""); setFoundUser(null); setEmail(""); setMsgText("");
          }}>
            {showForm ? "✕ Закрити" : "✉ Написати"}
          </button>
        </div>

        {successMsg && <div className="msg-success">{successMsg}</div>}

        {showForm && (
          <div className="msg-form">
            <h3 className="msg-form-title">Нове повідомлення</h3>

            <label className="msg-label">Email одержувача</label>
            <div className="msg-search-row">
              <input
                type="email"
                placeholder="example@gmail.com"
                value={email}
                onChange={(e) => { setEmail(e.target.value); setFoundUser(null); setSearchErr(""); }}
                onKeyDown={(e) => e.key === "Enter" && handleFindUser()}
              />
              <button className="msg-search-btn" onClick={handleFindUser} disabled={searching || !email.trim()}>
                {searching ? "..." : "Знайти"}
              </button>
            </div>

            {searchErr && <p className="msg-err">{searchErr}</p>}

            {foundUser && (
              <div className="msg-found-card">
                <span className="msg-found-icon">👤</span>
                <div>
                  <div className="msg-found-name">{foundUser.name}</div>
                  <div className="msg-found-email">{foundUser.email}</div>
                </div>
                <span className="msg-checkmark">✓</span>
              </div>
            )}

            {foundUser && (
              <>
                <label className="msg-label">Повідомлення</label>
                <textarea
                  placeholder="Введіть текст повідомлення..."
                  value={msgText}
                  onChange={(e) => setMsgText(e.target.value)}
                  rows={4}
                />
                {sendErr && <p className="msg-err">{sendErr}</p>}
                <button className="msg-send-btn" onClick={handleSend} disabled={sending || !msgText.trim()}>
                  {sending ? "Надсилання..." : "📤 Надіслати"}
                </button>
              </>
            )}
          </div>
        )}

        {loading ? (
          <p className="msg-hint">Завантаження...</p>
        ) : threads.length === 0 ? (
          <p className="msg-hint">У вас ще немає повідомлень. Натисніть «Написати» щоб розпочати!</p>
        ) : (
          threads.map(({ otherId, lastMsg }) => (
            <div key={otherId} className="msg-thread-card" onClick={() => navigate(`/messages/${otherId}`)}>
              <div className="msg-avatar">👤</div>
              <div className="msg-info">
                <div className="msg-name">{userNames[otherId] || `Користувач #${otherId}`}</div>
                <div className="msg-preview">
                  {lastMsg.sender_id === user.id ? "Ви: " : ""}
                  {lastMsg.message_text.slice(0, 60)}{lastMsg.message_text.length > 60 ? "..." : ""}
                </div>
              </div>
              <div className="msg-time">{formatTime(lastMsg.created_at)}</div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default AllMessages;