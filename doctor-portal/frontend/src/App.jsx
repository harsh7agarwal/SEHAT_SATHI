import { useEffect, useState } from "react";
import { api, clearToken, getToken, setToken } from "./api.js";

const emptyRegister = {
  name: "",
  email: "",
  password: "",
  phone: "",
  specialization: "",
  licenseNumber: "",
  experienceYears: "",
  consultationFee: "",
  bio: "",
};

export default function App() {
  const [token, setTokenState] = useState(getToken());
  const [mode, setMode] = useState("login");
  const [login, setLogin] = useState({ email: "", password: "" });
  const [register, setRegister] = useState(emptyRegister);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [appointments, setAppointments] = useState([]);
  const [tab, setTab] = useState("appointments");
  const [remedy, setRemedy] = useState({ appointmentId: "", title: "", note: "" });

  async function loadAppointments() {
    setError("");
    try {
      const data = await api("/appointments");
      setAppointments(data);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    if (token) loadAppointments();
  }, [token]);

  async function handleLogin(e) {
    e.preventDefault();
    setError("");
    setMessage("");
    try {
      const data = await api("/auth/login", {
        method: "POST",
        body: JSON.stringify(login),
      });
      setToken(data.token);
      setTokenState(data.token);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleRegister(e) {
    e.preventDefault();
    setError("");
    setMessage("");
    try {
      const data = await api("/auth/register", {
        method: "POST",
        body: JSON.stringify({
          ...register,
          experienceYears: register.experienceYears ? Number(register.experienceYears) : undefined,
          consultationFee: register.consultationFee ? Number(register.consultationFee) : undefined,
        }),
      });
      setMessage(data.message);
      setMode("login");
      setLogin({ email: register.email, password: register.password });
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleAction(id, action) {
    setError("");
    try {
      await api(`/appointments/${id}/${action}`, { method: "PATCH" });
      await loadAppointments();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleRemedy(e) {
    e.preventDefault();
    setError("");
    setMessage("");
    try {
      const appt = appointments.find((a) => a._id === remedy.appointmentId);
      if (!appt) throw new Error("Select an appointment");

      await api("/home-remedies", {
        method: "POST",
        body: JSON.stringify({
          patientId: appt.patient._id,
          appointmentId: appt._id,
          title: remedy.title,
          note: remedy.note,
        }),
      });
      setMessage("Home remedy note saved for patient.");
      setRemedy({ appointmentId: "", title: "", note: "" });
    } catch (err) {
      setError(err.message);
    }
  }

  function logout() {
    clearToken();
    setTokenState(null);
    setAppointments([]);
  }

  if (!token) {
    return (
      <div className="app">
        <div className="card auth-card">
          <h1>Doctor Portal</h1>
          <div className="tabs">
            <button className={mode === "login" ? "active" : ""} onClick={() => setMode("login")}>Login</button>
            <button className={mode === "register" ? "active" : ""} onClick={() => setMode("register")}>Register</button>
          </div>
          {message && <div className="success">{message}</div>}
          {error && <div className="error">{error}</div>}

          {mode === "login" ? (
            <form onSubmit={handleLogin}>
              <label>Email<input value={login.email} onChange={(e) => setLogin({ ...login, email: e.target.value })} type="email" required /></label>
              <label>Password<input value={login.password} onChange={(e) => setLogin({ ...login, password: e.target.value })} type="password" required /></label>
              <button type="submit">Login</button>
            </form>
          ) : (
            <form onSubmit={handleRegister}>
              <label>Name<input value={register.name} onChange={(e) => setRegister({ ...register, name: e.target.value })} required /></label>
              <label>Email<input value={register.email} onChange={(e) => setRegister({ ...register, email: e.target.value })} type="email" required /></label>
              <label>Password<input value={register.password} onChange={(e) => setRegister({ ...register, password: e.target.value })} type="password" minLength={6} required /></label>
              <label>Phone<input value={register.phone} onChange={(e) => setRegister({ ...register, phone: e.target.value })} /></label>
              <label>Specialization<input value={register.specialization} onChange={(e) => setRegister({ ...register, specialization: e.target.value })} required /></label>
              <label>License Number<input value={register.licenseNumber} onChange={(e) => setRegister({ ...register, licenseNumber: e.target.value })} required /></label>
              <label>Experience (years)<input value={register.experienceYears} onChange={(e) => setRegister({ ...register, experienceYears: e.target.value })} type="number" min="0" /></label>
              <label>Consultation Fee<input value={register.consultationFee} onChange={(e) => setRegister({ ...register, consultationFee: e.target.value })} type="number" min="0" /></label>
              <label>Bio<textarea value={register.bio} onChange={(e) => setRegister({ ...register, bio: e.target.value })} rows={3} /></label>
              <button type="submit">Submit for Approval</button>
            </form>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <header className="topbar">
        <div>
          <h1>Doctor Dashboard</h1>
          <p className="muted">Manage appointments and patient remedies</p>
        </div>
        <button className="secondary" onClick={logout}>Logout</button>
      </header>

      <div className="tabs">
        <button className={tab === "appointments" ? "active" : ""} onClick={() => setTab("appointments")}>Appointments</button>
        <button className={tab === "remedy" ? "active" : ""} onClick={() => setTab("remedy")}>Home Remedy</button>
      </div>

      {message && <div className="success">{message}</div>}
      {error && <div className="error">{error}</div>}

      {tab === "appointments" && (
        <section className="card">
          <h2>Your Appointments</h2>
          {appointments.length === 0 ? (
            <p className="muted">No appointments yet.</p>
          ) : (
            <div className="list">
              {appointments.map((appt) => (
                <div className="list-item" key={appt._id}>
                  <div>
                    <strong>{appt.patient?.name}</strong>
                    <p className="muted">{appt.patient?.email}</p>
                    <p className="muted">{new Date(appt.scheduledAt).toLocaleString()} · {appt.status}</p>
                    {appt.reason && <p>{appt.reason}</p>}
                  </div>
                  <div className="actions">
                    {appt.status === "pending" && (
                      <>
                        <button onClick={() => handleAction(appt._id, "accept")}>Accept</button>
                        <button className="danger" onClick={() => handleAction(appt._id, "decline")}>Decline</button>
                      </>
                    )}
                    {appt.status === "confirmed" && (
                      <button className="danger" onClick={() => handleAction(appt._id, "decline")}>Cancel</button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {tab === "remedy" && (
        <section className="card">
          <h2>Attach Home Remedy Note</h2>
          <form onSubmit={handleRemedy}>
            <label>
              Appointment
              <select value={remedy.appointmentId} onChange={(e) => setRemedy({ ...remedy, appointmentId: e.target.value })} required>
                <option value="">Select appointment</option>
                {appointments.map((appt) => (
                  <option key={appt._id} value={appt._id}>
                    {appt.patient?.name} — {new Date(appt.scheduledAt).toLocaleDateString()}
                  </option>
                ))}
              </select>
            </label>
            <label>Title<input value={remedy.title} onChange={(e) => setRemedy({ ...remedy, title: e.target.value })} placeholder="e.g. Post-consultation care" /></label>
            <label>Note<textarea value={remedy.note} onChange={(e) => setRemedy({ ...remedy, note: e.target.value })} rows={4} required placeholder="Home remedy instructions..." /></label>
            <button type="submit">Save Note</button>
          </form>
        </section>
      )}
    </div>
  );
}
