import { useAuth } from "../../contexts/AuthContext";
import { ROLE_LABELS } from "../../constants";

export default function Header({ user }) {
  const { logout } = useAuth();
  return (
    <header className="bg-teal-800 text-white px-5 py-4 flex items-center justify-between">
      <div>
        <div className="text-lg font-bold tracking-tight font-display">SantéMobile <span className="text-orange-300">CMR</span></div>
        <div className="text-xs text-teal-200">Télémédecine &amp; dossier médical numérique</div>
      </div>
      <div className="text-right">
        <div className="text-sm font-semibold">{user.profile?.user?.full_name || user.username}</div>
        <div className="flex items-center gap-2 justify-end mt-0.5">
          <span className="text-xs text-teal-200">{ROLE_LABELS[user.role]}</span>
          {user.workspace && <span className="text-xs text-teal-300 hidden md:inline">— {user.workspace.name}</span>}
          <button onClick={logout} className="text-xs underline text-teal-200 hover:text-white transition-colors">Déconnexion</button>
        </div>
      </div>
    </header>
  );
}