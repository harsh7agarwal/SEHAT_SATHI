import { useEffect, useState } from "react";
import { api, clearToken, getToken, setToken } from "./api.js";

export default function App() {
  const [token, setTokenState] = useState(getToken());
  const [email, setEmail] = useState("admin@sehatsathi.com");
  const [password, setPassword] = useState("admin123456");
  const [error, setError] = useState("");
  const [stats, setStats] = useState(null);
  const [pending, setPending] = useState([]);
  const [loading, setLoading] = useState(false);

  async function loadDashboard() {
    setLoading(true);
    setError("");
    try {
      const [statsData, pendingData] = await Promise.all([
        api("/stats"),
        api("/doctors/pending"),
      ]);
      setStats(statsData);
      setPending(pendingData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (token) loadDashboard();
  }, [token]);

  async function handleLogin(e) {
    e.preventDefault();
    setError("");
    try {
      const data = await api("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      setToken(data.token);
      setTokenState(data.token);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleAction(id, action) {
    setError("");
    try {
      await api(`/doctors/${id}/${action}`, { method: "PATCH" });
      await loadDashboard();
    } catch (err) {
      setError(err.message);
    }
  }

  function logout() {
    clearToken();
    setTokenState(null);
    setStats(null);
    setPending([]);
  }

  if (!token) {
    return (
      <div className="app">
        <div className="card auth-card">
          <h1>Admin Portal</h1>
          <p className="muted">Default: admin@sehatsathi.com / admin123456</p>
          {error && <div className="error">{error}</div>}
          <form onSubmit={handleLogin}>
            <label>
              Email
              <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" required />
            </label>
            <label>
              Password
              <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" required />
            </label>
            <button type="submit">Login</button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <header className="topbar">
        <div>
          <h1>Admin Dashboard</h1>
          <p className="muted">Approve doctors and monitor platform stats</p>
        </div>
        <button className="secondary" onClick={logout}>Logout</button>
      </header>

      {error && <div className="error">{error}</div>}
      {loading && <p className="muted">Loading...</p>}

      {stats && (
        <section className="stats-grid">
          <div className="stat-card">
            <span>Patients</span>
            <strong>{stats.totalPatients}</strong>
          </div>
          <div className="stat-card">
            <span>Approved Doctors</span>
            <strong>{stats.totalDoctors}</strong>
          </div>
          <div className="stat-card">
            <span>Appointments</span>
            <strong>{stats.totalAppointments}</strong>
          </div>
        </section>
      )}

      <section className="card">
        <h2>Pending Doctor Applications</h2>
        {pending.length === 0 ? (
          <p className="muted">No pending applications.</p>
        ) : (
          <div className="list">
            {pending.map((doc) => (
              <div className="list-item" key={doc._id}>
                <div>
                  <strong>{doc.user?.name}</strong>
                  <p className="muted">{doc.user?.email} · {doc.specialization}</p>
                  <p className="muted">License: {doc.licenseNumber}</p>
                </div>
                <div className="actions">
                  <button onClick={() => handleAction(doc._id, "approve")}>Approve</button>
                  <button className="danger" onClick={() => handleAction(doc._id, "reject")}>Reject</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
