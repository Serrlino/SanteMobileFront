import { useState, useEffect } from "react";
import { getPatients, getMedicalRecord, getHealthData } from "../../api/patients";
import { Card, Spinner, EmptyState, Pill } from "../ui";
import {formatHealthValue} from "../../utils.js";

export default function MedecinPatients() {
  const [patients, setPatients]   = useState([]);
  const [selected, setSelected]   = useState(null);
  const [record, setRecord]       = useState(null);
  const [hd, setHd]               = useState([]);
  const [loading, setLoading]     = useState(true);
  const [detailLoading, setDL]    = useState(false);

  useEffect(() => {
    getPatients().then(r => setPatients(r.data.results || r.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const select = async p => {
    setSelected(p); setRecord(null); setHd([]); setDL(true);
    try {
      const [r, h] = await Promise.all([getMedicalRecord(p.id), getHealthData(p.id)]);
      setRecord(r.data);
      setHd(h.data);
    } catch {}
    finally { setDL(false); }
  };

  if (loading) return <div className="flex justify-center py-12"><Spinner size="lg" /></div>;

  return (
    <div>
      <h2 className="text-xl font-bold text-stone-800 mb-3 font-display">Dossiers patients</h2>
      {patients.length === 0 ? <EmptyState icon="👤" title="Aucun patient" description="Vos patients apparaîtront ici après vos premières consultations." /> : (
        <div className="grid md:grid-cols-3 gap-4">
          <Card>
            <h3 className="font-semibold text-stone-700 mb-2">Patients ({patients.length})</h3>
            <ul className="space-y-1">
              {patients.map(p => (
                <li key={p.id}>
                  <button onClick={() => select(p)} className={`w-full text-left px-2 py-2 rounded-lg text-sm transition-colors ${selected?.id===p.id?"bg-teal-700 text-white":"hover:bg-stone-100 text-stone-700"}`}>
                    <div className="font-medium">{p.user?.full_name}</div>
                    <div className={`text-xs ${selected?.id===p.id?"text-teal-200":"text-stone-400"}`}>{p.district || "District non renseigné"}</div>
                  </button>
                </li>
              ))}
            </ul>
          </Card>
          <Card className="md:col-span-2">
            {!selected ? <p className="text-sm text-stone-500">Sélectionnez un patient.</p> : detailLoading ? <Spinner /> : (
              <>
                <div className="flex items-center gap-2 mb-4">
                  <h3 className="font-semibold text-stone-800 text-base">{selected.user?.full_name}</h3>
                  {selected.has_subscription && <Pill tone="green">Abonné</Pill>}
                </div>
                <dl className="grid grid-cols-2 gap-2 text-sm mb-4">
                  {[["Groupe sanguin", selected.blood_type ? `${selected.blood_type} ${selected.rhesus==="positive"?"+":"-"}` : "—"],
                    ["Taille", selected.height ? `${selected.height} cm` : "—"],
                    ["Poids", selected.weight ? `${selected.weight} kg` : "—"],
                    ["District", selected.district || "—"],
                    ["E-mail", selected.user?.email],
                  ].map(([k,v]) => (
                    <div key={k}><dt className="text-xs text-stone-500 uppercase tracking-wide">{k}</dt><dd className="font-medium text-stone-800 mt-0.5">{v}</dd></div>
                  ))}
                </dl>
                {hd.length > 0 && (
                  <div>
                    <h4 className="font-semibold text-stone-700 text-sm mb-2">Dernières constantes</h4>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead><tr className="text-left text-stone-500 border-b border-stone-200"><th className="py-1 pr-3">Date</th><th className="pr-3">Type</th><th>Valeur</th></tr></thead>
                        <tbody>
                          {hd.slice(0,6).map(d => (
                            <tr key={d.id} className="border-b border-stone-100">
                              <td className="py-1 pr-3 text-stone-400 text-xs whitespace-nowrap">{new Date(d.date_time).toLocaleString("fr-FR")}</td>
                              <td className="pr-3">{d.type}</td>
                              <td className="font-medium">{formatHealthValue(d.type, d.value)}</td>

                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
                {record?.documents?.length > 0 && (
                  <div className="mt-4">
                    <h4 className="font-semibold text-stone-700 text-sm mb-2">Documents ({record.documents.length})</h4>
                    <ul className="space-y-1 text-sm">
                      {record.documents.map(d => (
                        <li key={d.id} className="border-l-2 border-teal-600 pl-2">{d.doc_type} — {new Date(d.uploaded_at).toLocaleDateString("fr-FR")}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}