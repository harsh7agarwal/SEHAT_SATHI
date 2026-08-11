import { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import { api, clearToken, getToken, setToken } from "./api.js";

export default function App() {
  const [token, setTokenState] = useState(getToken());
  const [mode, setMode] = useState("login");
  const [login, setLogin] = useState({ email: "", password: "" });
  const [register, setRegister] = useState({ name: "", email: "", password: "", phone: "" });
  const [error, setError] = useState("");
  const [tab, setTab] = useState("doctors");
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [booking, setBooking] = useState({ doctorId: "", scheduledAt: "", reason: "" });
  const [chatSession, setChatSession] = useState(null);
  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState([]);
  const [botSessionId, setBotSessionId] = useState(null);
  const [botMessages, setBotMessages] = useState([]);
  const [botInput, setBotInput] = useState("");
  const [activeChatAppt, setActiveChatAppt] = useState(null);
  const [doctorChat, setDoctorChat] = useState([]);
  const [doctorChatInput, setDoctorChatInput] = useState("");
  const socketRef = useRef(null);

  async function loadDoctors() {
    const data = await api("/doctors");
    setDoctors(data);
  }

  async function loadAppointments() {
    const data = await api("/appointments");
    setAppointments(data);
  }

  useEffect(() => {
    if (!token) return;
    loadDoctors().catch((err) => setError(err.message));
    loadAppointments().catch((err) => setError(err.message));
  }, [token]);

  useEffect(() => {
    if (!token || !activeChatAppt) return;

    const socket = io({ auth: { token } });
    socketRef.current = socket;

    socket.emit("join:appointment", { appointmentId: activeChatAppt._id }, (res) => {
      if (res?.ok) setDoctorChat(res.messages || []);
      else setError(res?.message || "Could not join chat");
    });

    socket.on("message:new", (msg) => {
      setDoctorChat((prev) => [...prev, msg]);
    });

    return () => {
      socket.emit("leave:appointment", { appointmentId: activeChatAppt._id });
      socket.disconnect();
    };
  }, [token, activeChatAppt]);

  async function handleLogin(e) {
    e.preventDefault();
    setError("");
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
    try {
      const data = await api("/auth/register", {
        method: "POST",
        body: JSON.stringify(register),
      });
      setToken(data.token);
      setTokenState(data.token);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleBook(e) {
    e.preventDefault();
    setError("");
    try {
      await api("/appointments", {
        method: "POST",
        body: JSON.stringify({
          doctorId: booking.doctorId,
          scheduledAt: new Date(booking.scheduledAt).toISOString(),
          reason: booking.reason,
        }),
      });
      setBooking({ doctorId: "", scheduledAt: "", reason: "" });
      setTab("appointments");
      await loadAppointments();
    } catch (err) {
      setError(err.message);
    }
  }

  async function sendBotMessage(e) {
    e.preventDefault();
    if (!botInput.trim()) return;
    const userMsg = botInput.trim();
    setBotInput("");
    setBotMessages((prev) => [...prev, { role: "user", content: userMsg }]);
    try {
      const data = await api("/chatbot", {
        method: "POST",
        body: JSON.stringify({ message: userMsg, sessionId: botSessionId }),
      });
      setBotSessionId(data.sessionId);
      setBotMessages((prev) => [...prev, { role: "assistant", content: data.reply }]);
    } catch (err) {
      setError(err.message);
    }
  }

  function sendDoctorMessage(e) {
    e.preventDefault();
    if (!doctorChatInput.trim() || !socketRef.current || !activeChatAppt) return;
    const content = doctorChatInput.trim();
    setDoctorChatInput("");
    socketRef.current.emit(
      "message:send",
      { appointmentId: activeChatAppt._id, content },
      (res) => {
        if (!res?.ok) setError(res?.message || "Failed to send message");
      }
    );
  }

  function logout() {
    clearToken();
    setTokenState(null);
    setDoctors([]);
    setAppointments([]);
    setActiveChatAppt(null);
  }

  if (!token) {
    return (
      <div className="app">
        <div className="card auth-card">
          <h1>Patient Portal</h1>
          <div className="tabs">
            <button className={mode === "login" ? "active" : ""} onClick={() => setMode("login")}>Login</button>
            <button className={mode === "register" ? "active" : ""} onClick={() => setMode("register")}>Register</button>
          </div>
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
              <button type="submit">Register</button>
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
          <h1>Patient Dashboard</h1>
          <p className="muted">Book doctors, chat with AI, and consult your doctor</p>
        </div>
        <button className="secondary" onClick={logout}>Logout</button>
      </header>

      <div className="tabs">
        <button className={tab === "doctors" ? "active" : ""} onClick={() => setTab("doctors")}>Doctors</button>
        <button className={tab === "appointments" ? "active" : ""} onClick={() => setTab("appointments")}>Appointments</button>
        <button className={tab === "chatbot" ? "active" : ""} onClick={() => setTab("chatbot")}>AI Chatbot</button>
        <button className={tab === "doctor-chat" ? "active" : ""} onClick={() => setTab("doctor-chat")}>Doctor Chat</button>
      </div>

      {error && <div className="error">{error}</div>}

      {tab === "doctors" && (
        <>
          <section className="card">
            <h2>Available Doctors</h2>
            {doctors.length === 0 ? (
              <p className="muted">No approved doctors yet. Ask admin to approve a doctor first.</p>
            ) : (
              <div className="list">
                {doctors.map((doc) => (
                  <div className="list-item" key={doc._id}>
                    <div>
                      <strong>Dr. {doc.user?.name}</strong>
                      <p className="muted">{doc.specialization} · ₹{doc.consultationFee || "—"}</p>
                      <p>{doc.bio || "Experienced healthcare professional."}</p>
                    </div>
                    <button onClick={() => { setBooking({ ...booking, doctorId: doc._id }); setChatSession(doc._id); }}>Book</button>
                  </div>
                ))}
              </div>
            )}
          </section>

          {chatSession && (
            <section className="card">
              <h2>Book Appointment</h2>
              <form onSubmit={handleBook}>
                <label>Date & Time<input type="datetime-local" value={booking.scheduledAt} onChange={(e) => setBooking({ ...booking, scheduledAt: e.target.value })} required /></label>
                <label>Reason<textarea value={booking.reason} onChange={(e) => setBooking({ ...booking, reason: e.target.value })} rows={3} placeholder="Describe your symptoms..." /></label>
                <div className="actions">
                  <button type="submit">Confirm Booking</button>
                  <button type="button" className="secondary" onClick={() => setChatSession(null)}>Cancel</button>
                </div>
              </form>
            </section>
          )}
        </>
      )}

      {tab === "appointments" && (
        <section className="card">
          <h2>My Appointments</h2>
          {appointments.length === 0 ? (
            <p className="muted">No appointments booked yet.</p>
          ) : (
            <div className="list">
              {appointments.map((appt) => (
                <div className="list-item" key={appt._id}>
                  <div>
                    <strong>Dr. {appt.doctor?.user?.name}</strong>
                    <p className="muted">{appt.doctor?.specialization}</p>
                    <p className="muted">{new Date(appt.scheduledAt).toLocaleString()} · <span className={`badge ${appt.status}`}>{appt.status}</span></p>
                    {appt.reason && <p>{appt.reason}</p>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {tab === "chatbot" && (
        <section className="card chat-panel">
          <h2>Sehat Sathi AI Assistant</h2>
          <div className="chat-box">
            {botMessages.length === 0 && <p className="muted">Ask about symptoms, wellness, or when to see a doctor.</p>}
            {botMessages.map((msg, i) => (
              <div key={i} className={`bubble ${msg.role}`}>{msg.content}</div>
            ))}
          </div>
          <form className="chat-form" onSubmit={sendBotMessage}>
            <input value={botInput} onChange={(e) => setBotInput(e.target.value)} placeholder="Type your health question..." />
            <button type="submit">Send</button>
          </form>
        </section>
      )}

      {tab === "doctor-chat" && (
        <section className="card chat-panel">
          <h2>Chat with Doctor</h2>
          <label>
            Select confirmed appointment
            <select
              value={activeChatAppt?._id || ""}
              onChange={(e) => setActiveChatAppt(appointments.find((a) => a._id === e.target.value) || null)}
            >
              <option value="">Choose appointment</option>
              {appointments.filter((a) => a.status === "confirmed").map((appt) => (
                <option key={appt._id} value={appt._id}>
                  Dr. {appt.doctor?.user?.name} — {new Date(appt.scheduledAt).toLocaleString()}
                </option>
              ))}
            </select>
          </label>
          {activeChatAppt ? (
            <>
              <div className="chat-box">
                {doctorChat.length === 0 && <p className="muted">Start chatting with your doctor.</p>}
                {doctorChat.map((msg) => (
                  <div key={msg._id} className={`bubble ${msg.sender?.role === "patient" ? "user" : "assistant"}`}>
                    <strong>{msg.sender?.name}: </strong>{msg.content}
                  </div>
                ))}
              </div>
              <form className="chat-form" onSubmit={sendDoctorMessage}>
                <input value={doctorChatInput} onChange={(e) => setDoctorChatInput(e.target.value)} placeholder="Message your doctor..." />
                <button type="submit">Send</button>
              </form>
            </>
          ) : (
            <p className="muted">Doctor chat is available for confirmed appointments.</p>
          )}
        </section>
      )}
    </div>
  );
}
