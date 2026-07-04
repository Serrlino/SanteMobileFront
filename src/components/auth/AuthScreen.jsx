import { useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { Card, Button, Field, inputCls } from "../ui";

export default function AuthScreen({ onLogin }) {
  const { login, register } = useAuth();
  const [mode, setMode]     = useState("login");
  const [form, setForm]     = useState({ username:"", email:"", password:"", first_name:"", last_name:"", district:"" });
  const [error, setError]   = useState("");
  const [loading, setLoading] = useState(false);

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      let user;
      if (mode === "login") {
        user = await login({ username: form.username, password: form.password });
      } else {
        user = await register(form);
      }
      onLogin(user);
    } catch (err) {
      const data = err.response?.data;
      if (data) {
        const msgs = Object.values(data).flat();
        setError(msgs.join(" ") || "Erreur de connexion.");
      } else {
        setError("Impossible de joindre le serveur.");
      }
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-teal-900 flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        <div className="text-center mb-6 text-white">
          <div className="text-3xl font-bold font-display">SantéMobile <span className="text-orange-300">CMR</span></div>
          <p className="text-teal-200 text-sm mt-2">Téléconsultation et dossier de santé numérique pour le Cameroun.</p>
        </div>
        <Card>
          <div className="flex mb-4 rounded-lg overflow-hidden border border-stone-200">
            {["login","register"].map(m => (
              <button key={m} onClick={() => { setMode(m); setError(""); }}
                className={`flex-1 py-2 text-sm font-semibold transition-colors ${mode===m?"bg-teal-700 text-white":"bg-white text-stone-600 hover:bg-stone-50"}`}>
                {m === "login" ? "Se connecter" : "Créer un compte"}
              </button>
            ))}
          </div>
          {error && <div className="mb-3 text-sm text-orange-700 bg-orange-50 border border-orange-200 rounded-lg px-3 py-2">{error}</div>}
          <form onSubmit={handleSubmit}>
            {mode === "register" && (
              <>
                <div className="grid grid-cols-2 gap-2">
                  <Field label="Prénom"><input className={inputCls} value={form.first_name} onChange={set("first_name")} required /></Field>
                  <Field label="Nom"><input className={inputCls} value={form.last_name} onChange={set("last_name")} required /></Field>
                </div>
                <Field label="Nom d'utilisateur"><input className={inputCls} value={form.username} onChange={set("username")} required /></Field>
                <Field label="District sanitaire"><input className={inputCls} value={form.district} onChange={set("district")} placeholder="ex : Mfoundi" /></Field>
                <Field label="E-mail"><input className={inputCls} type="email" value={form.email} onChange={set("email")} required /></Field>
              </>
            )}
            {mode === "login" && (
              <Field label="Nom d'utilisateur"><input className={inputCls} value={form.username} onChange={set("username")} autoComplete="username" required /></Field>
            )}
            <Field label="Mot de passe"><input className={inputCls} type="password" value={form.password} onChange={set("password")} autoComplete={mode==="login"?"current-password":"new-password"} required /></Field>
            <Button type="submit" disabled={loading} className="w-full mt-1">{loading ? "…" : mode === "login" ? "Se connecter" : "Créer mon compte"}</Button>
            {/* {mode === "login" && (
              <div className="mt-4 text-xs text-stone-500 bg-stone-50 rounded-lg p-3 border border-stone-100">
                <strong>Comptes de démo :</strong><br/>
                brice_talla / patient123 · paul_ngono / medecin123<br/>
                admin_yaounde / admin123 · sandra_eyenga / compta123
              </div>
            )} */}
          </form>
        </Card>
      </div>
    </div>
  );
}