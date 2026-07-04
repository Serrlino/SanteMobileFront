import { useState, useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { Card, Pill, Spinner } from "../ui";
import { getMyHealthData } from "../../api/patients";
import { getConsultations } from "../../api/consultations";
import { getMySubscriptions } from "../../api/misc";
import {formatHealthValue} from "../../utils.js";

export default function PatientDashboard() {
  const { user } = useAuth();
  const [data, setData]     = useState(null);
  const [loading, setLoading] = useState(true);
  const profile = user.profile;

  useEffect(() => {
    Promise.all([
      getMyHealthData(),
      getConsultations(),
      getMySubscriptions(),
    ]).then(([hd, cons, subs]) => {
      setData({ healthData: hd.data.results || hd.data, consultations: cons.data.results || cons.data, subscriptions: subs.data.results || subs.data });
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center py-12"><Spinner size="lg" /></div>;

  const activeConsult = data?.consultations?.find(c => c.status === "ongoing");
  const lastHD = data?.healthData?.[0];
  const activeSub = data?.subscriptions?.find(s => s.status === "ACTIVE");

  return (
    <div>
      <h2 className="text-xl font-bold text-stone-800 mb-1 font-display">
        Bonjour, {profile?.user?.full_name || user.username} 👋
      </h2>
      <p className="text-sm text-stone-500 mb-5">Voici un résumé de votre santé aujourd'hui.</p>

      <div className="grid sm:grid-cols-3 gap-3 mb-5">
        <Card className="text-center">
          <div className="text-2xl font-bold text-teal-700">{data?.consultations?.length ?? 0}</div>
          <div className="text-xs text-stone-500 mt-1">Consultations</div>
        </Card>
        <Card className="text-center">
          <div className="mt-1">{activeSub ? <Pill tone="green">Abonnement actif</Pill> : <Pill tone="default">Sans abonnement</Pill>}</div>
          <div className="text-xs text-stone-500 mt-1">{activeSub ? activeSub.plan_detail?.name : "Aucun plan actif"}</div>
        </Card>
        <Card className="text-center">
          <div className="text-2xl font-bold text-stone-700">{profile?.district || "—"}</div>
          <div className="text-xs text-stone-500 mt-1">District</div>
        </Card>
      </div>
        
      <div className="grid md:grid-cols-2 gap-4">
        <Card>
          <h3 className="font-semibold text-stone-700 mb-3">Profil médical</h3>
          <dl className="space-y-1 text-sm">
            {[["Groupe sanguin", profile?.blood_type ? `${profile.blood_type} ${profile.rhesus === "positive" ? "+" : profile.rhesus === "negative" ? "-" : ""}` : "Non renseigné"],
              ["Taille", profile?.height ? `${profile.height} cm` : "—"],
              ["Poids", profile?.weight ? `${profile.weight} kg` : "—"],
            ].map(([k,v]) => (
              <div key={k} className="flex justify-between"><dt className="text-stone-500">{k}</dt><dd className="font-medium text-stone-800">{v}</dd></div>
            ))}
          </dl>
        </Card>

        <Card>
          <h3 className="font-semibold text-stone-700 mb-3">Dernière mesure</h3>
          {!lastHD ? <p className="text-sm text-stone-500">Aucune mesure enregistrée.</p> : (
            <dl className="space-y-1 text-sm">
              <div className="flex justify-between"><dt className="text-stone-500">Type</dt><dd className="font-medium">{lastHD.type}</dd></div>
              <div className="flex justify-between"><dt className="text-stone-500">Valeur</dt>
                <dd className="font-medium">{formatHealthValue(lastHD.type, lastHD.value)}</dd>
              </div>
              <div className="flex justify-between"><dt className="text-stone-500">Date</dt><dd className="text-stone-400">{new Date(lastHD.date_time).toLocaleString("fr-FR")}</dd></div>
            </dl>
          )}
        </Card>
      </div>

        {activeConsult && (
        <Card className="mt-4 border-orange-200 bg-orange-50">
          <div className="font-semibold text-orange-700">🔴 Consultation en cours</div>
          <p className="text-sm text-orange-600 mt-1">Avec Dr. {activeConsult.doctor_name} — <a href={activeConsult.webrtc_room_url} target="_blank" className="underline">Rejoindre</a></p>
        </Card>
      )}
    </div>
  );
}