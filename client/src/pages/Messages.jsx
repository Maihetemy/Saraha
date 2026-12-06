import { useEffect, useState } from "react";
import { api } from "../api.js";

export default function Messages() {
  const [user, setUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  // load my profile (for the share link) and my messages when the page opens
  useEffect(() => {
    const loadData = async () => {
      try {
        const profileRes = await api("/users", { auth: true });
        const messagesRes = await api("/messages", { auth: true });
        setUser(profileRes.data);
        setMessages(messagesRes.data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  // the public link that the user shares with people
  const shareLink = user ? `${window.location.origin}/u/${user._id}` : "";

  const handleCopy = async () => {
    await navigator.clipboard.writeText(shareLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this message?")) return;
    try {
      await api(`/messages/${id}`, { method: "DELETE", auth: true });
      // remove it from the list without loading everything again
      setMessages(messages.filter((message) => message._id !== id));
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <p className="center">Loading...</p>;

  return (
    <div className="page">
      {user && (
        <div className="card share">
          <h1>Hi, {user.name} 👋</h1>
          <p className="hint">Share this link and people can send you anonymous messages:</p>
          <div className="share-row">
            <input value={shareLink} readOnly />
            <button onClick={handleCopy}>{copied ? "Copied!" : "Copy"}</button>
          </div>
        </div>
      )}

      {error && <p className="error">{error}</p>}

      <h2>Your messages ({messages.length})</h2>
      {messages.length === 0 ? (
        <p className="hint">No messages yet. Share your link to get some!</p>
      ) : (
        <ul className="messages">
          {messages.map((message) => (
            <li key={message._id} className="message">
              <p>{message.content}</p>
              <div className="message-footer">
                <span>{new Date(message.createdAt).toLocaleString()}</span>
                <button className="danger small" onClick={() => handleDelete(message._id)}>
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
