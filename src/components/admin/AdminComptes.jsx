import { useState, useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { getUsers, createUser, deleteUser } from "../../api/misc";
import { getSpecialties } from "../../api/patients";
import { Card, Button, Field, Pill, ConfirmDialog, Spinner, EmptyState, inputCls } from "../ui";

const ROLE_LABELS = { patient:"Patient", medecin:"Médecin", admin:"Admin", comptable:"Comptable", superadmin:"Super Admin" };
const ROLE_TONES  = { medecin:"teal", admin:"clay", comptable:"green", patient:"default", superadmin:"red" };

export default function AdminComptes({ notify }) {
  const { user } = useAuth();
  // L'espace de l'admin, injecté automatiquement à la création
  const workspaceId = user.workspace?.id;

  const [users, setUsers]     = useState([]);
  const [specs, setSpecs]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [confirm, setConfirm] = useState(null);
  const [form, setForm] = useState({
    username:"", email:"", password:"",
    first_name:"", last_name:"",
    role:"medecin",
    specialties:[], tarif:5000, mat:"",
  });

  const load = () =>
    getUsers()
      .then(r => setUsers(r.data.results || r.data))
      .catch(() => {})
      .finally(() => setLoading(false));

  useEffect(() => {
    Promise.all([
      load(),
      getSpecialties().then(r => setSpecs(r.data.results || r.data)),
    ]);
  }, []);

  const set   = k => e => setForm(f => ({ ...f, [k]: e.target.value }));
  const setSpec = e => {
    const id = parseInt(e.target.value);
    setForm(f => ({ ...f, specialties: id ? [id] : [] }));
  };

  const submit = async () => {
    if (!form.username.trim() || !form.email.trim() || !form.password.trim()) {
      notify("Nom d'utilisateur, e-mail et mot de passe sont requis.", "error");
      return;
    }
    try {
      await createUser({
        ...form,
        workspace_id: workspaceId,   // ← injecté automatiquement
        tarif: parseFloat(form.tarif) || 5000,
      });
      notify("Compte créé avec succès.");
      setForm({ username:"", email:"", password:"", first_name:"", last_name:"", role:"medecin", specialties:[], tarif:5000, mat:"" });
      load();
    } catch (e) {
      const msgs = Object.values(e.response?.data || {}).flat();
      notify(msgs.join(" ") || "Erreur lors de la création.", "error");
    }
  };

  const del = (id, nom) => setConfirm({
    title: "Supprimer ce compte ?",
    message: `Le compte de ${nom} sera définitivement supprimé.`,
    onConfirm: async () => { await deleteUser(id); notify("Compte supprimé."); load(); },
    danger: true,
  });

  if (loading) return <div className="flex justify-center py-12"><Spinner size="lg" /></div>;

  return (
    <div>
      <h2 className="text-xl font-bold text-stone-800 mb-3 font-display">Gestion des comptes</h2>
      <ConfirmDialog config={confirm} onClose={() => setConfirm(null)} />

      {/* ── Formulaire de création ── */}
      <Card className="mb-5">
        <h3 className="font-semibold text-stone-700 mb-3">Créer un professionnel</h3>
        <div className="grid sm:grid-cols-2 gap-3">
          <Field label="Prénom">
            <input className={inputCls} value={form.first_name} onChange={set("first_name")} />
          </Field>
          <Field label="Nom">
            <input className={inputCls} value={form.last_name} onChange={set("last_name")} />
          </Field>
          <Field label="Nom d'utilisateur">
            <input className={inputCls} value={form.username} onChange={set("username")} autoComplete="off" />
          </Field>
          <Field label="E-mail">
            <input className={inputCls} type="email" value={form.email} onChange={set("email")} />
          </Field>
          <Field label="Mot de passe">
            <input className={inputCls} type="password" value={form.password} onChange={set("password")} autoComplete="new-password" />
          </Field>
          <Field label="Rôle">
            <select className={inputCls} value={form.role} onChange={set("role")}>
              <option value="medecin">Médecin</option>
              <option value="comptable">Comptable</option>
              <option value="admin">Administrateur</option>
            </select>
          </Field>

          {/* Champs spécifiques aux médecins */}
          {form.role === "medecin" && (
            <>
              <Field label="Spécialité">
                <select className={inputCls} value={form.specialties[0] || ""} onChange={setSpec}>
                  <option value="">— Choisir une spécialité —</option>
                  {specs.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
                </select>
              </Field>
              <Field label="Tarif consultation (FCFA)">
                <input type="number" className={inputCls} value={form.tarif} onChange={set("tarif")} min={0} />
              </Field>
              <Field label="Matricule (optionnel)">
                <input className={inputCls} value={form.mat} onChange={set("mat")} placeholder="ex : CM-2020-0123" />
              </Field>
            </>
          )}
        </div>
        <Button onClick={submit} className="mt-2">Créer le compte</Button>
      </Card>

      {/* ── Tableau des comptes ── */}
      <Card>
        <h3 className="font-semibold text-stone-700 mb-3">
          Tous les comptes ({users.length})
        </h3>
        {users.length === 0 ? (
          <EmptyState icon="👥" title="Aucun compte" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-stone-500 border-b border-stone-200">
                  <th className="py-1 pr-4">Nom</th>
                  <th className="pr-4">Username</th>
                  <th className="pr-4">E-mail</th>
                  <th className="pr-4">Rôle</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id} className="border-b border-stone-100">
                    <td className="py-1.5 pr-4 font-medium text-stone-800">
                      {u.full_name || `${u.first_name} ${u.last_name}`.trim() || u.username}
                    </td>
                    <td className="pr-4 text-stone-500">{u.username}</td>
                    <td className="pr-4 text-stone-500">{u.email}</td>
                    <td className="pr-4">
                      <Pill tone={ROLE_TONES[u.role] || "default"}>
                        {ROLE_LABELS[u.role] || u.role || "—"}
                        {u.id === user.id ? " (vous)" : ""}
                      </Pill>
                    </td>
                    <td>
                      {u.id !== user.id && (
                        <button
                          className="text-xs text-orange-600 hover:underline"
                          onClick={() => del(u.id, u.full_name || u.username)}
                        >
                          Supprimer
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}