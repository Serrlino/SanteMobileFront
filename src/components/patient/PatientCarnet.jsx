import { useState, useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { getMedicalRecord, getTreatments } from "../../api/patients";
import { Card, Spinner, EmptyState } from "../ui";

export default function PatientCarnet() {
  const { user } = useAuth();
  const [record, setRecord]       = useState(null);
  const [treatments, setTreatments] = useState([]);
  const [loading, setLoading]     = useState(true);
  const profile = user.profile;
  const patientId = profile?.id;

  useEffect(() => {
    if (!patientId) return;
    Promise.all([getMedicalRecord(patientId), getTreatments()]).then(([r, t]) => {
      setRecord(r.data);
      setTreatments(t.data.results || t.data);
    }).catch(() => {}).finally(() => setLoading(false));
  }, [patientId]);

  if (loading) return <div className="flex justify-center py-12"><Spinner size="lg" /></div>;

  return (
    <div>
      <h2 className="text-xl font-bold text-stone-800 mb-3 font-display">Carnet médical</h2>
      <div className="grid gap-4 md:grid-cols-2 mb-4">
        <Card>
          <h3 className="font-semibold text-stone-700 mb-2">Informations biométriques</h3>
          <dl className="space-y-1 text-sm">
            {[["Groupe sanguin", profile?.blood_type ? `${profile.blood_type} ${profile.rhesus === "positive" ? "+" : "-"}` : "Non renseigné"],
              ["Taille", profile?.height ? `${profile.height} cm` : "—"],
              ["Poids", profile?.weight ? `${profile.weight} kg` : "—"],
              ["District", profile?.district || "—"],
            ].map(([k,v]) => (
              <div key={k} className="flex justify-between border-b border-stone-50 pb-1">
                <dt className="text-stone-500">{k}</dt><dd className="font-medium text-stone-800">{v}</dd>
              </div>
            ))}
          </dl>
        </Card>
        <Card>
          <h3 className="font-semibold text-stone-700 mb-2">Documents médicaux</h3>
          {!record?.documents?.length ? (
            <EmptyState icon="📄" title="Aucun document" description="Vos radios, ECG et résultats labo apparaîtront ici." />
          ) : (
            <ul className="space-y-2">
              {record.documents.map(d => (
                <li key={d.id} className="text-sm border-l-2 border-teal-600 pl-3">
                  <div className="font-medium text-stone-800">{d.doc_type}</div>
                  <div className="text-stone-400 text-xs">{new Date(d.uploaded_at).toLocaleDateString("fr-FR")}</div>
                  {d.ocr_text && <p className="text-stone-600 mt-0.5 text-xs">{d.ocr_text.slice(0,120)}…</p>}
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
      <Card>
        <h3 className="font-semibold text-stone-700 mb-2">Traitements en cours</h3>
        {treatments.length === 0 ? (
          <EmptyState icon="💊" title="Aucun traitement actif" description="Vos prescriptions s'afficheront ici après chaque consultation." />
        ) : (
          <div className="space-y-2">
            {treatments.map(t => (
              <div key={t.id} className="border-l-2 border-teal-600 pl-3 text-sm">
                <div className="font-medium text-stone-800">{t.drug?.name}</div>
                <div className="text-stone-500">{t.frequency} — {JSON.stringify(t.dose)}</div>
                {t.start_date && <div className="text-xs text-stone-400">Du {t.start_date}{t.end_date ? ` au ${t.end_date}` : ""}</div>}
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
