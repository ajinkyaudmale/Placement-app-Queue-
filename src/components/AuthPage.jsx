import { useState } from "react";
import { loginUser, registerUser } from "../auth/authService.js";

export default function AuthPage({ onAuthenticated }) {
  const [mode, setMode] = useState("login"); // "login" | "signup"
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [busy, setBusy] = useState(false);

  const isSignup = mode === "signup";

  const switchMode = (next) => {
    setMode(next);
    setError("");
    setInfo("");
    setPassword("");
    setConfirm("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setInfo("");

    const name = username.trim();
    if (!name || !password) {
      setError("Please fill in all fields.");
      return;
    }
    if (isSignup && password !== confirm) {
      setError("Passwords do not match.");
      return;
    }

    setBusy(true);
    try {
      if (isSignup) {
        await registerUser(name, password);
        switchMode("login");
        setUsername(name);
        setInfo("Account created. Please sign in.");
      } else {
        const user = await loginUser(name, password);
        onAuthenticated(user);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="auth-wrap">
      <section className="auth-card">
        <p className="eyebrow">CBA-2 &middot; Singly Linked List</p>
        <h1>Placement Registration</h1>
        <p className="muted">
          {isSignup ? "Create an account to manage registrations." : "Sign in to manage registrations."}
        </p>

        <form onSubmit={handleSubmit} noValidate>
          <label htmlFor="username">Username</label>
          <input
            id="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
            placeholder="coordinator01"
          />

          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete={isSignup ? "new-password" : "current-password"}
            placeholder="At least 8 characters"
          />

          {isSignup && (
            <>
              <label htmlFor="confirm">Confirm password</label>
              <input
                id="confirm"
                type="password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                autoComplete="new-password"
              />
            </>
          )}

          {error && <p className="msg msg-error" role="alert">{error}</p>}
          {info && <p className="msg msg-ok" role="status">{info}</p>}

          <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
            {busy ? "Please wait..." : isSignup ? "Create account" : "Sign in"}
          </button>
        </form>

        <p className="switch">
          {isSignup ? "Already have an account?" : "No account yet?"}{" "}
          <button type="button" className="link" onClick={() => switchMode(isSignup ? "login" : "signup")}>
            {isSignup ? "Sign in" : "Create one"}
          </button>
        </p>
        <p className="fineprint">Passwords are hashed with bcrypt before they are stored.</p>
      </section>
    </main>
  );
}
