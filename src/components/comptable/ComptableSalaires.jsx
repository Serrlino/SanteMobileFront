import { useState, useEffect } from "react";
import { getUsers } from "../../api/misc";
import { getConsultations } from "../../api/consultations";
import { Card, Spinner, EmptyState } from "../ui";

const TAUX = 0.6;

export default function ComptableSalaires() {
  const [doctors, setDoctors]   = useState([]);
  const [consults, setConsults] = useState([]);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    Promise.all([getUsers({ role:"medecin" }), getConsultations()])
      .then(([u, c]) => { setDoctors(u.data.results || u.data); setConsults(c.data.results || c.data); })
      .catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center py-12"><Spinner size="lg" /></div>;

  const calcul = doctors.map(doc => {
    const completed = consults.filter(c => c.status === "completed" && (c.doctor_name === doc.full_name)).length;
    const tarif  = doc.doctor_profile?.tarif || 5000;
    const brut   = completed * Number(tarif);
    const part   = Math.round(brut * TAUX);
    return { doc, completed, tarif, brut, part, plateforme: brut - part };
  });

  const totalAVerser   = calcul.reduce((s,c) => s + c.part, 0);
  const totalPlatform  = calcul.reduce((s,c) => s + c.plateforme, 0);
  const fmt = n => Number(n).toLocaleString("fr-FR");

  return (
    <div>
      <h2 className="text-xl font-bold text-stone-800 mb-1 font-display">Calcul des salaires</h2>
      <p className="text-sm text-stone-500 mb-4">Rétrocession de {TAUX*100}% sur les consultations terminées.</p>
      <div className="grid grid-cols-2 gap-3 mb-4">
        <Card className="text-center"><div className="text-xl font-bold text-teal-700">{fmt(totalAVerser)} FCFA</div><div className="text-xs text-stone-500 mt-1">Total à verser</div></Card>
        <Card className="text-center"><div className="text-xl font-bold text-stone-700">{fmt(totalPlatform)} FCFA</div><div className="text-xs text-stone-500 mt-1">Part plateforme</div></Card>
      </div>
      {calcul.length === 0 ? <EmptyState icon="💰" title="Aucun médecin" /> : (
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="text-left text-stone-500 border-b border-stone-200">
                <th className="py-1 pr-3">Médecin</th><th className="pr-3">Consult.</th><th className="pr-3">Tarif</th><th className="pr-3">CA</th><th>Part (60%)</th>
              </tr></thead>
              <tbody>
                {calcul.map(c => (
                  <tr key={c.doc.id} className="border-b border-stone-100">
                    <td className="py-1.5 pr-3 font-medium text-stone-800">{c.doc.full_name}</td>
                    <td className="pr-3">{c.completed}</td>
                    <td className="pr-3">{fmt(c.tarif)} FCFA</td>
                    <td className="pr-3">{fmt(c.brut)} FCFA</td>
                    <td className="font-semibold text-teal-700">{fmt(c.part)} FCFA</td>
                  </tr>
                ))}
              </tbody>
              <tfoot><tr className="font-semibold text-stone-700 border-t-2 border-stone-200">
                <td className="pt-2 pr-3" colSpan={4}>Total à verser ce mois</td>
                <td className="pt-2 text-teal-700">{fmt(totalAVerser)} FCFA</td>
              </tr></tfoot>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}