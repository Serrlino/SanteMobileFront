import { useState, useEffect } from "react";
import { getConsultations } from "../../api/consultations";
import { getUsers } from "../../api/misc";
import { Card, Pill, Spinner, EmptyState } from "../ui";

export default function ComptableBilan() {
  const [doctors, setDoctors] = useState([]);
  const [consults, setConsults] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      getUsers({ role:"medecin" }),
      getConsultations(),
    ]).then(([u, c]) => {
      setDoctors(u.data.results || u.data);
      setConsults(c.data.results || c.data);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center py-12"><Spinner size="lg" /></div>;

  const stats = doctors.map(doc => {
    const mine = consults.filter(c => c.doctor_id === doc.doctor_profile?.id || c.doctor_name === doc.full_name);
    return { doc, total:mine.length, completed:mine.filter(c=>c.status==="completed").length, ongoing:mine.filter(c=>c.status==="ongoing").length, waiting:mine.filter(c=>c.status==="waiting").length };
  });

  const totalConsults = stats.reduce((s,d) => s + d.total, 0);
  const totalDone     = stats.reduce((s,d) => s + d.completed, 0);

  return (
    <div>
      <h2 className="text-xl font-bold text-stone-800 mb-3 font-display">Bilan des consultations</h2>
      <div className="grid grid-cols-2 gap-3 mb-4">
        <Card className="text-center"><div className="text-2xl font-bold text-teal-700">{totalConsults}</div><div className="text-xs text-stone-500 mt-1">Total consultations</div></Card>
        <Card className="text-center"><div className="text-2xl font-bold text-emerald-600">{totalDone}</div><div className="text-xs text-stone-500 mt-1">Terminées</div></Card>
      </div>
      {stats.length === 0 ? <EmptyState icon="👨‍⚕️" title="Aucun médecin enregistré" /> : (
        <div className="grid sm:grid-cols-2 gap-3">
          {stats.map(s => (
            <Card key={s.doc.id}>
              <h3 className="font-semibold text-stone-800">{s.doc.full_name}</h3>
              <p className="text-xs text-stone-500 mb-2">{s.doc.doctor_profile?.workspace_name}</p>
              <div className="flex gap-2 flex-wrap">
                <Pill tone="green">{s.completed} terminées</Pill>
                <Pill tone="clay">{s.ongoing} en cours</Pill>
                <Pill tone="teal">{s.waiting} en attente</Pill>
              </div>
              <p className="text-sm text-stone-500 mt-2">Total : {s.total}</p>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}