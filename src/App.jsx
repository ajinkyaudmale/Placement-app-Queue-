import { useState } from "react";
import AuthPage from "./components/AuthPage.jsx";
import Dashboard from "./components/Dashboard.jsx";
import { getSession, logout } from "./auth/authService.js";

export default function App() {
  const [user, setUser] = useState(() => getSession());

  const handleLogout = () => {
    logout();
    setUser(null);
  };

  return user ? (
    <Dashboard user={user} onLogout={handleLogout} />
  ) : (
    <AuthPage onAuthenticated={setUser} />
  );
}
