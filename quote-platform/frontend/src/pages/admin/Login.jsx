import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api, setToken } from "../../api";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const nav = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setErr("");
    try {
      const r = await api.post("/api/admin/login", { email, password });
      setToken(r.token);
      nav("/admin/builder", { replace: true });
    } catch (ex) {
      setErr(ex.status === 429 ? "Too many attempts. Please wait a minute." : ex.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="login-wrap">
      <form className="card login-card stack" onSubmit={submit}>
        <div>
          <h2>Team login</h2>
          <p className="muted small">Admin access to the quote generator.</p>
        </div>
        <label className="field">
          <span className="label">Email</span>
          <input type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <label className="field">
          <span className="label">Password</span>
          <input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </label>
        {err && <div className="error">{err}</div>}
        <button className="btn primary" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
        <Link to="/" className="small">← Back to client site</Link>
      </form>
    </div>
  );
}
