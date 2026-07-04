import { useState, useEffect } from "react";
import { getPlans, getMySubscriptions, subscribe } from "../../api/misc";
import { Card, Button, Pill, Spinner } from "../ui";

export default function PatientAbonnement({ notify }) {
  const [plans, setPlans]   = useState([]);
  const [subs, setSubs]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving]   = useState(null);

  const load = () => Promise.all([getPlans(), getMySubscriptions()]).then(([p, s]) => {
    setPlans(p.data.results || p.data);
    setSubs(s.data.results || s.data);
  }).catch(() => {}).finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  const activeSub = subs.find(s => s.status === "ACTIVE");

  const doSubscribe = async planId => {
    setSaving(planId);
    try {
      await subscribe({ plan: planId });
      notify("Abonnement activé !");
      load();
    } catch (e) {
      notify(e.response?.data?.detail || "Erreur lors de la souscription.", "error");
    } finally { setSaving(null); }
  };

  if (loading) return <div className="flex justify-center py-12"><Spinner size="lg" /></div>;

  return (
    <div>
      <h2 className="text-xl font-bold text-stone-800 mb-3 font-display">Abonnement</h2>
      {activeSub && (
        <Card className="mb-4 border-emerald-200 bg-emerald-50">
          <div className="flex items-center gap-3">
            <Pill tone="green">✓ Abonnement actif</Pill>
            <div>
              <div className="font-semibold text-emerald-700">{activeSub.plan_detail?.name}</div>
              <div className="text-xs text-emerald-600">Valide jusqu'au {new Date(activeSub.end_date).toLocaleDateString("fr-FR")}</div>
            </div>
          </div>
        </Card>
      )}
      <div className="grid sm:grid-cols-2 gap-4">
        {plans.map(plan => {
          const isActive = activeSub?.plan === plan.id;
          return (
            <Card key={plan.id} className={isActive ? "border-teal-300" : ""}>
              <h3 className="font-bold text-stone-800 text-base">{plan.name}</h3>
              <p className="text-sm text-stone-500 mt-1 mb-3">{plan.description}</p>
              <div className="text-2xl font-bold text-teal-700 mb-1">{Number(plan.price_cfa).toLocaleString("fr-FR")} FCFA</div>
              <div className="text-xs text-stone-400 mb-4">{plan.duration_days} jours</div>
              {isActive ? <Pill tone="green">Plan actuel</Pill> : (
                <Button onClick={() => doSubscribe(plan.id)} disabled={saving === plan.id}>
                  {saving === plan.id ? "…" : "Souscrire"}
                </Button>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}