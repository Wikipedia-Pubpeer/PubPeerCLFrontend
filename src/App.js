import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { AuthProvider, useAuth } from "./AuthContext";
import Navbar from "./components/NavbarCC";
import AuthPage from "./components/AuthPage";
import ExplorePage from "./components/ExplorePage";
import MyClassificationsPage from "./components/MyClassificationsPage";
import DoiPage from "./components/DoiPage";
import RandomRedirect from "./components/RandomRedirect";
import AboutPage from "./components/AboutPage";
import AdminDashPage from "./components/AdminDashPage";
import LeaderboardPage from "./components/LeaderboardPage";
import { useI18n } from "./i18n";
import "./styles/pubpeer.css";

function RequireAuth({ children }) {
  const { user } = useAuth();
  const location = useLocation();
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  return children;
}

function PublicOnly({ children }) {
  const { user } = useAuth();
  if (user) return <Navigate to="/" replace />;
  return children;
}

function Shell() {
  const { user, ready } = useAuth();
  const { t } = useI18n();

  if (!ready) {
    return (
      <div className="pp-fullscreen">
        <div className="pp-spinner" />
        <p>{t("session.verifying")}</p>
      </div>
    );
  }

  return (
    <div className="pp-app">
      {user && <Navbar />}
      <Routes>
        <Route path="/login" element={<PublicOnly><AuthPage mode="login" /></PublicOnly>} />
        <Route path="/register" element={<PublicOnly><AuthPage mode="register" /></PublicOnly>} />
        <Route path="/" element={<RequireAuth><ExplorePage /></RequireAuth>} />
        <Route path="/leaderboard" element={<RequireAuth><LeaderboardPage /></RequireAuth>} />
        <Route path="/mine" element={<RequireAuth><MyClassificationsPage /></RequireAuth>} />
        <Route path="/doi" element={<RequireAuth><DoiPage /></RequireAuth>} />
        <Route path="/random" element={<RequireAuth><RandomRedirect /></RequireAuth>} />
        <Route path="/about" element={<RequireAuth><AboutPage /></RequireAuth>} />
        <Route path="/admin-dash" element={<AdminDashPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Shell />
    </AuthProvider>
  );
}