import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api.js";

const MAX_LENGTH = 500;

// the public page: /u/:userId
// anyone can open it and send a message without login
export default function SendMessage() {
  const { userId } = useParams();
  const [receiverName, setReceiverName] = useState("");
  const [notFound, setNotFound] = useState(false);
  const [content, setContent] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  // get the name of the user we are sending to
  useEffect(() => {
    api(`/users/${userId}`)
      .then((res) => setReceiverName(res.data.name))
      .catch(() => setNotFound(true));
  }, [userId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await api(`/messages/${userId}`, { method: "POST", body: { content } });
      setSent(true);
      setContent("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (notFound) {
    return (
      <div className="card">
        <h1>User not found</h1>
        <p className="hint">This link is wrong or the account doesn't exist anymore.</p>
      </div>
    );
  }

  if (sent) {
    return (
      <div className="card center">
        <h1>Message sent ✅</h1>
        <p className="hint">{receiverName} will never know who sent it.</p>
        <button onClick={() => setSent(false)}>Send another message</button>
        <p className="links">
          <span>Want your own link? <Link to="/signup">Create an account</Link></span>
        </p>
      </div>
    );
  }

  return (
    <div className="card">
      <h1>Send a message to {receiverName || "..."}</h1>
      <p className="hint">Your message is anonymous. {receiverName} won't know who you are.</p>
      {error && <p className="error">{error}</p>}

      <form onSubmit={handleSubmit}>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          maxLength={MAX_LENGTH}
          rows={6}
          placeholder="Write something nice..."
          required
        />
        <p className="counter">{content.length} / {MAX_LENGTH}</p>
        <button disabled={loading || content.trim().length < 2}>
          {loading ? "Sending..." : "Send"}
        </button>
      </form>
    </div>
  );
}
