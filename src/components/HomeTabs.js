import { NavLink } from "react-router-dom";

export default function HomeTabs() {
  return (
    <div className="pp-tabs">
      <NavLink to="/" end>Esplora DOI</NavLink>
      <NavLink to="/mine">I miei commenti classificati</NavLink>
    </div>
  );
}
