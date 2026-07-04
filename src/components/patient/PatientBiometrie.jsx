import { useState, useEffect } from "react";
import { getMyHealthData, postMyHealthData } from "../../api/patients";
import { Card, Button, Field, inputCls, Spinner } from "../ui";
import {formatHealthValue} from "../../utils.js";

const TYPES = [
  { key:"blood_pressure", label:"Tension", fields:[{k:"systolic",l:"Systolique (mmHg)"},{k:"diastolic",l:"Diastolique (mmHg)"}] },
  { key:"blood_glucose",  label:"Glycémie", fields:[{k:"value",l:"Valeur (mg/dL)"}] },
  { key:"temperature",    label:"Température", fields:[{k:"value",l:"Valeur (°C)"}] },
  { key:"weight",         label:"Poids", fields:[{k:"value",l:"Valeur (kg)"}] },
  { key:"oxygen_saturation", label:"SpO₂", fields:[{k:"value",l:"Valeur (%)"}] },
];

export default function PatientBiometrie({ notify }) {
  const [items, setItems]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [type, setType]       = useState(TYPES[0].key);
  const [values, setValues]   = useState({});
  const [saving, setSaving]   = useState(false);

  const load = () => getMyHealthData().then(r => setItems(r.data.results || r.data)).catch(() => {}).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const setV = k => e => setValues(v => ({ ...v, [k]: e.target.value }));

  const save = async () => {
    const currentType = TYPES.find(t => t.key === type);
    const value = {};
    currentType.fields.forEach(f => { if (values[f.k]) value[f.k] = parseFloat(values[f.k]); });
    if (!Object.keys(value).length) { notify("Renseignez au moins une valeur.", "error"); return; }
    setSaving(true);
    try {
      await postMyHealthData({ type, value, source:"manual" });
      notify("Mesure enregistrée !");
      setValues({});
      load();
    } catch { notify("Erreur lors de l'enregistrement.", "error"); }
    finally { setSaving(false); }
  };

  const currentFields = TYPES.find(t => t.key === type)?.fields || [];

  if (loading) return <div className="flex justify-center py-12"><Spinner size="lg" /></div>;

  return (
    <div>
      <h2 className="text-xl font-bold text-stone-800 mb-3 font-display">Données biométriques</h2>
      <Card className="mb-4">
        <Field label="Type de mesure">
          <select className={inputCls} value={type} onChange={e => { setType(e.target.value); setValues({}); }}>
            {TYPES.map(t => <option key={t.key} value={t.key}>{t.label}</option>)}
          </select>
        </Field>
        <div className={`grid gap-3 ${currentFields.length > 1 ? "grid-cols-2" : "grid-cols-1"}`}>
          {currentFields.map(f => (
            <Field key={f.k} label={f.l}>
              <input type="number" step="0.1" className={inputCls} value={values[f.k] || ""} onChange={setV(f.k)} />
            </Field>
          ))}
        </div>
        <Button onClick={save} disabled={saving}>{saving ? "Enregistrement…" : "Enregistrer la mesure"}</Button>
      </Card>
      <Card>
        <h3 className="font-semibold text-stone-700 mb-2">Historique</h3>
        {items.length === 0 ? <p className="text-sm text-stone-500">Aucune mesure enregistrée.</p> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="text-left text-stone-500 border-b border-stone-200">
                <th className="py-1 pr-3">Date</th><th className="pr-3">Type</th><th className="pr-3">Valeur</th><th>Source</th>
              </tr></thead>
              <tbody>
                {items.map(d => (
                  <tr key={d.id} className="border-b border-stone-100">
                    <td className="py-1.5 pr-3 text-stone-500 whitespace-nowrap">{new Date(d.date_time).toLocaleString("fr-FR")}</td>
                    <td className="pr-3">{d.type}</td>
                    <td className="pr-3 font-medium">{formatHealthValue(d.type, d.value)}</td>
                    <td className="text-stone-400">{d.source}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}