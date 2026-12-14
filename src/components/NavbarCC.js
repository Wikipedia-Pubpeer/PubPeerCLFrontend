import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext";
import { useI18n } from "../i18n";
import LanguageSwitcher from "./LanguageSwitcher";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { t } = useI18n();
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

        <button className="pp-nav-toggle" aria-label={t("nav.menu")} onClick={() => setOpen(!open)}>
          ☰
        </button>

        <nav className={`pp-nav-links ${open ? "open" : ""}`}>
          <NavLink to="/" end onClick={close}>{t("nav.explore")}</NavLink>
          <NavLink to="/random" onClick={close}>{t("nav.random")}</NavLink>
          <NavLink to="/mine" onClick={close}>{t("nav.mine")}</NavLink>
          <NavLink to="/leaderboard" onClick={close}>{t("nav.leaderboard")}</NavLink>
          <NavLink to="/about" onClick={close}>{t("nav.about")}</NavLink>
          <span className="pp-nav-spacer" />
          <LanguageSwitcher />
          <span className="pp-nav-user">👤 {user.username}</span>
          <button className="pp-btn pp-btn-primary pp-btn-sm" onClick={handleLogout}>
            {t("nav.logout")}
          </button>
        </nav>
      </div>
    </header>
  );
}
