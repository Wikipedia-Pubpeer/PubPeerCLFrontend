import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  const handleLogout = () => {
    close();
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <header className="pp-nav">
      <div className="pp-nav-inner">
        <Link to="/" className="pp-logo" onClick={close}>
          <img src="/logo.png" alt="" width="28" height="28" />
          <span>PubPeer <em>Classifier</em></span>
        </Link>

        <button className="pp-nav-toggle" aria-label="Menu" onClick={() => setOpen(!open)}>
          ☰
        </button>

        <nav className={`pp-nav-links ${open ? "open" : ""}`}>
          <NavLink to="/" end onClick={close}>Esplora</NavLink>
          <NavLink to="/random" onClick={close}>DOI casuale</NavLink>
          <NavLink to="/mine" onClick={close}>I miei commenti</NavLink>
          <NavLink to="/about" onClick={close}>About</NavLink>
          <span className="pp-nav-spacer" />
          <span className="pp-nav-user">👤 {user.username}</span>
          <button className="pp-btn pp-btn-primary pp-btn-sm" onClick={handleLogout}>
            Logout
          </button>
        </nav>
      </div>
    </header>
  );
}
