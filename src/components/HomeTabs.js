import { NavLink } from "react-router-dom";
import { useI18n } from "../i18n";

export default function HomeTabs() {
  const { t } = useI18n();
  return (
    <div className="pp-tabs">
      <NavLink to="/" end>{t("tabs.explore")}</NavLink>
      <NavLink to="/mine">{t("tabs.mine")}</NavLink>
      <NavLink to="/leaderboard">{t("tabs.leaderboard")}</NavLink>
    </div>
  );
}
