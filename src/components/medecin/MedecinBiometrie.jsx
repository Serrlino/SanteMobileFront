import { useState, useEffect } from "react";
import { getPatients, getHealthData } from "../../api/patients";
import { Card, Spinner, EmptyState, Pill } from "../ui";

export default function MedecinBiometrie() {
  const [patients, setPatients] = useState([]);
  const [alerts, setAlerts]     = useState([]);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    getPatients().then(async r => {
      const pats = r.data.results || r.data;
      setPatients(pats);
      const newAlerts = [];
      for (const p of pats) {
        try {
          const hd = await getHealthData(p.id, { type:"blood_pressure" });
          const data = hd.data;
          if (data.length) {
            const last = data[0];
            if (last.value?.systolic >= 140) newAlerts.push({ patient:p, last });
          }
        } catch {}
      }
      setAlerts(newAlerts);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center py-12"><Spinner size="lg" /></div>;

  return (
    <div>
      <h2 className="text-xl font-bold text-stone-800 mb-3 font-display">Suivi biométrique</h2>
      {alerts.length > 0 && (
        <div className="mb-4 bg-orange-50 border border-orange-300 rounded-2xl p-4">
          <h3 className="font-semibold text-orange-700 mb-2">⚠ Alertes tension élevée ({alerts.length})</h3>
          <ul className="text-sm text-orange-700 space-y-1">
            {alerts.map(a => (
              <li key={a.patient.id}>{a.patient.user?.full_name} — tension <strong>{a.last.value.systolic}/{a.last.value.diastolic}</strong> mmHg</li>
            ))}
          </ul>
        </div>
      )}
      {patients.length === 0 ? <EmptyState icon="📊" title="Aucun patient" /> : (
        <div className="space-y-3">
          {patients.map(p => {
            const hasAlert = alerts.some(a => a.patient.id === p.id);
            return (
              <Card key={p.id}>
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-semibold text-stone-800">{p.user?.full_name}</h3>
                  {hasAlert && <Pill tone="clay">Alerte tension</Pill>}
                </div>
                <p className="text-xs text-stone-400">Groupe : {p.blood_type || "—"} | Poids : {p.weight ? `${p.weight}kg` : "—"} | Taille : {p.height ? `${p.height}cm` : "—"}</p>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}