import { useState, useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { updateWorkspace, getUsers } from "../../api/misc";
import { Card, Button, Field, Pill, Spinner, inputCls } from "../ui";

const STATUS_TONE  = { active:"green", suspended:"red", pending_payment:"clay", closed:"default" };
const STATUS_LABEL = { active:"Actif", suspended:"Suspendu", pending_payment:"En attente de paiement", closed:"Fermé" };

export default function AdminMonEspace({ notify }) {
  const { user, refreshUser } = useAuth();
  const ws = user.workspace; // déjà chargé dans /auth/me/

  const [form, setForm]     = useState({ name: ws?.name || "", city: ws?.city || "", description: ws?.description || "" });
  const [saving, setSaving] = useState(false);
  const [stats, setStats]   = useState({ doctors: 0, accountants: 0, patients: 0 });

  useEffect(() => {
    if (!ws) return;
    // Compte les professionnels du workspace
    Promise.all([
      getUsers({ role: "medecin", workspace: ws.id }),
      getUsers({ role: "comptable", workspace: ws.id }),
    ]).then(([docs, cpts]) => {
      setStats({
        doctors:    (docs.data.results || docs.data).length,
        accountants:(cpts.data.results || cpts.data).length,
      });
    }).catch(() => {});
  }, [ws?.id]);

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  const submit = async () => {
    if (!form.name.trim()) { notify("Le nom est requis.", "error"); return; }
    setSaving(true);
    try {
      await updateWorkspace(ws.id, {
        name:        form.name.trim(),
        city:        form.city.trim(),
        description: form.description.trim(),
      });
      await refreshUser(); // met à jour les infos dans le header
      notify("Espace mis à jour.");
    } catch (e) {
      const msgs = Object.values(e.response?.data || {}).flat();
      notify(msgs.join(" ") || "Erreur lors de la mise à jour.", "error");
    } finally { setSaving(false); }
  };

  if (!ws) return (
    <div className="text-sm text-stone-500 py-8 text-center">
      Aucun espace de santé associé à ce compte administrateur.
    </div>
  );

  return (
    <div>
      <h2 className="text-xl font-bold text-stone-800 mb-1 font-display">Mon espace de santé</h2>
      <p className="text-sm text-stone-500 mb-5">Gérez les informations de votre établissement.</p>

      {/* Statut + chiffres clés */}
      <div className="grid grid-cols-3 gap-3 mb-5">
        <Card className="text-center">
          <div className="text-2xl font-bold text-teal-700">{stats.doctors}</div>
          <div className="text-xs text-stone-500 mt-1">Médecin(s)</div>
        </Card>
        <Card className="text-center">
          <div className="text-2xl font-bold text-stone-700">{stats.accountants}</div>
          <div className="text-xs text-stone-500 mt-1">Comptable(s)</div>
        </Card>
        <Card className="text-center">
          <div className="mt-1">
            <Pill tone={STATUS_TONE[ws.status] || "default"}>
              {STATUS_LABEL[ws.status] || ws.status}
            </Pill>
          </div>
          <div className="text-xs text-stone-500 mt-1">Statut</div>
        </Card>
      </div>

      {/* Formulaire d'édition */}
      <Card className="max-w-lg">
        <h3 className="font-semibold text-stone-700 mb-3">Informations de l'espace</h3>
        <Field label="Nom de l'établissement">
          <input className={inputCls} value={form.name} onChange={set("name")} />
        </Field>
        <Field label="Ville">
          <input className={inputCls} value={form.city} onChange={set("city")} />
        </Field>
        <Field label="Description">
          <textarea className={inputCls} rows={3} value={form.description} onChange={set("description")} placeholder="Courte présentation de l'établissement…" />
        </Field>

        <div className="flex items-center justify-between mt-1">
          <Button onClick={submit} disabled={saving}>
            {saving ? "Enregistrement…" : "Enregistrer les modifications"}
          </Button>
          <span className="text-xs text-stone-400">Slug : {ws.slug}</span>
        </div>
      </Card>
    </div>
  );
}
