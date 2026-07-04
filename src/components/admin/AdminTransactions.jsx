import { useState, useEffect } from "react";
import { getTransactions, getTransactionSummary } from "../../api/misc";
import { Card, Pill, Spinner, EmptyState } from "../ui";

const statusTone = { pending:"clay", completed:"green", failed:"red", refunded:"default" };
const opLabel = { payment:"Paiement", refund:"Remboursement", subscription:"Abonnement", b2b:"Partenariat" };

export default function AdminTransactions() {
  const [items, setItems]     = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getTransactions(), getTransactionSummary()])
      .then(([t, s]) => { setItems(t.data.results || t.data); setSummary(s.data); })
      .catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center py-12"><Spinner size="lg" /></div>;

  return (
    <div>
      <h2 className="text-xl font-bold text-stone-800 mb-3 font-display">Transactions</h2>
      {summary && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-4">
          <Card className="text-center"><div className="text-2xl font-bold text-teal-700">{Number(summary.total).toLocaleString("fr-FR")}</div><div className="text-xs text-stone-500 mt-1">Total FCFA</div></Card>
          <Card className="text-center"><div className="text-2xl font-bold text-stone-700">{summary.count}</div><div className="text-xs text-stone-500 mt-1">Transactions</div></Card>
        </div>
      )}
      {items.length === 0 ? <EmptyState icon="💳" title="Aucune transaction" /> : (
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="text-left text-stone-500 border-b border-stone-200">
                <th className="py-1 pr-3">Date</th><th className="pr-3">Patient</th><th className="pr-3">Type</th><th className="pr-3">Montant</th><th className="pr-3">Méthode</th><th>Statut</th>
              </tr></thead>
              <tbody>
                {items.map(t => (
                  <tr key={t.id} className="border-b border-stone-100">
                    <td className="py-1.5 pr-3 text-stone-400 whitespace-nowrap text-xs">{new Date(t.date_time).toLocaleString("fr-FR")}</td>
                    <td className="pr-3">{t.patient_name || "—"}</td>
                    <td className="pr-3">{opLabel[t.operation_type] || t.operation_type}</td>
                    <td className="pr-3 font-semibold">{Number(t.final_amount).toLocaleString("fr-FR")} FCFA</td>
                    <td className="pr-3 text-stone-500">{t.method}</td>
                    <td><Pill tone={statusTone[t.status] || "default"}>{t.status}</Pill></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}