import { useState, useEffect } from "react";
import { getWorkspaces, createWorkspace } from "../../api/misc";
import { Card, Button, Field, Pill, Spinner, EmptyState, inputCls } from "../ui";

const STATUS_TONE  = { active:"green", suspended:"red", pending_payment:"clay", closed:"default" };
const STATUS_LABEL = { active:"Actif", suspended:"Suspendu", pending_payment:"En attente", closed:"Fermé" };

const slugify = str =>
  str.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"")
     .replace(/[^a-z0-9]+/g,"-").replace(/(^-|-$)/g,"");

export default function SuperAdminEspaces({ notify }) {
  const [workspaces, setWs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm]       = useState({ name:"", city:"", description:"" });
  const [saving, setSaving]   = useState(false);

  const load = () =>
    getWorkspaces()
      .then(r => setWs(r.data.results || r.data))
      .catch(() => {})
      .finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  const submit = async () => {
    if (!form.name.trim()) { notify("Le nom est requis.", "error"); return; }
    setSaving(true);
    try {
      await createWorkspace({ name:form.name.trim(), slug:slugify(form.name), city:form.city.trim(), description:form.description.trim(), status:"active" });
      notify("Espace créé !");
      setForm({ name:"", city:"", description:"" });
      load();
    } catch (e) {
      const msgs = Object.values(e.response?.data || {}).flat();
      notify(msgs.join(" ") || "Erreur.", "error");
    } finally { setSaving(false); }
  };

  if (loading) return <div className="flex justify-center py-12"><Spinner size="lg" /></div>;

  return (
    <div>
      <h2 className="text-xl font-bold text-stone-800 mb-3 font-display">Espaces de santé</h2>

      <Card className="mb-5 max-w-lg">
        <h3 className="font-semibold text-stone-700 mb-3">Créer un espace</h3>
        <Field label="Nom"><input className={inputCls} value={form.name} onChange={set("name")} placeholder="ex : Clinique Biyem-Assi" /></Field>
        <Field label="Ville"><input className={inputCls} value={form.city} onChange={set("city")} placeholder="ex : Yaoundé" /></Field>
        <Field label="Description"><input className={inputCls} value={form.description} onChange={set("description")} /></Field>
        <Button onClick={submit} disabled={saving}>{saving ? "Création…" : "Créer l'espace"}</Button>
      </Card>

      {workspaces.length === 0 ? <EmptyState icon="🏥" title="Aucun espace" /> : (
        <div className="grid sm:grid-cols-2 gap-3">
          {workspaces.map(w => (
            <Card key={w.id}>
              <div className="flex items-start justify-between gap-2 mb-1">
                <h3 className="font-semibold text-stone-800">{w.name}</h3>
                <Pill tone={STATUS_TONE[w.status] || "default"}>{STATUS_LABEL[w.status] || w.status}</Pill>
              </div>
              <p className="text-xs text-stone-500">{[w.city, w.country].filter(Boolean).join(", ")}</p>
              {w.description && <p className="text-sm text-stone-600 mt-1">{w.description}</p>}
              <p className="text-xs text-stone-400 mt-2">Créé le {new Date(w.created_at).toLocaleDateString("fr-FR")}</p>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
