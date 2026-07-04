import { useState, useEffect } from "react";
import { getDoctors } from "../../api/patients";
import { createReservation } from "../../api/consultations";
import { Card, Button, Field, inputCls, Spinner, EmptyState } from "../ui";

export default function PatientReserver({ notify }) {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [form, setForm]   = useState({ consultation_date:"", consultation_start_time:"", consultation_end_time:"", consult_type:"video" });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    getDoctors().then(r => setDoctors(r.data.results || r.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  const submit = async e => {
    e.preventDefault();
    if (!selected) { notify("Veuillez choisir un médecin.", "error"); return; }
    setSubmitting(true);
    try {
      await createReservation({ ...form, doctor: selected.id });
      notify("Réservation envoyée au médecin !");
      setSelected(null);
      setForm({ consultation_date:"", consultation_start_time:"", consultation_end_time:"", consult_type:"video" });
    } catch (err) {
      notify(err.response?.data?.detail || "Erreur lors de la réservation.", "error");
    } finally { setSubmitting(false); }
  };

  if (loading) return <div className="flex justify-center py-12"><Spinner size="lg" /></div>;

  return (
    <div>
      <h2 className="text-xl font-bold text-stone-800 mb-1 font-display">Réserver une consultation</h2>
      <p className="text-sm text-stone-500 mb-4">Choisissez un médecin disponible puis sélectionnez votre créneau.</p>

      {!selected ? (
        <>
          {doctors.length === 0 ? <EmptyState icon="👨‍⚕️" title="Aucun médecin disponible" description="Revenez plus tard." /> : (
            <div className="grid gap-3 sm:grid-cols-2">
              {doctors.map(doc => (
                <Card key={doc.id} className="cursor-pointer hover:border-teal-300 transition-colors" onClick={() => setSelected(doc)}>
                  <div className="font-semibold text-stone-800">Dr. {doc.user?.full_name}</div>
                  <div className="text-xs text-stone-500 mt-0.5">{doc.specialties?.map(s => s.label).join(", ") || "Généraliste"}</div>
                  <div className="text-sm text-teal-700 font-medium mt-2">{Number(doc.tarif).toLocaleString("fr-FR")} FCFA</div>
                  <div className="text-xs text-stone-400">{doc.workspace_name}</div>
                </Card>
              ))}
            </div>
          )}
        </>
      ) : (
        <Card className="max-w-lg">
          <div className="flex items-center gap-3 mb-4 pb-4 border-b border-stone-100">
            <div>
              <div className="font-semibold text-stone-800">Dr. {selected.user?.full_name}</div>
              <div className="text-xs text-stone-500">{selected.specialties?.map(s=>s.label).join(", ")}</div>
            </div>
            <Button variant="ghost" className="ml-auto" onClick={() => setSelected(null)}>Changer</Button>
          </div>
          <form onSubmit={submit}>
            <Field label="Date de consultation">
              <input type="date" className={inputCls} value={form.consultation_date} onChange={set("consultation_date")} required />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Heure de début"><input type="time" className={inputCls} value={form.consultation_start_time} onChange={set("consultation_start_time")} required /></Field>
              <Field label="Heure de fin"><input type="time" className={inputCls} value={form.consultation_end_time} onChange={set("consultation_end_time")} required /></Field>
            </div>
            <Field label="Type de consultation">
              <select className={inputCls} value={form.consult_type} onChange={set("consult_type")}>
                <option value="video">Vidéo</option>
                <option value="chat">Chat</option>
                <option value="in_person">Présentiel</option>
              </select>
            </Field>
            <Button type="submit" disabled={submitting} className="w-full mt-1">{submitting ? "Envoi…" : "Confirmer la réservation"}</Button>
          </form>
        </Card>
      )}
    </div>
  );
}