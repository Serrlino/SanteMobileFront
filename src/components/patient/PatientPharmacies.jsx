import { useState, useEffect } from "react";
import { getPharmacies } from "../../api/misc";
import { Card, Pill, Spinner, Field, inputCls, EmptyState } from "../ui";

export default function PatientPharmacies() {
  const [pharmacies, setPharmacies] = useState([]);
  const [loading, setLoading]       = useState(true);
  const [search, setSearch]         = useState("");

  useEffect(() => {
    getPharmacies().then(r => setPharmacies(r.data.results || r.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const filtered = pharmacies.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.district.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <div className="flex justify-center py-12"><Spinner size="lg" /></div>;

  return (
    <div>
      <h2 className="text-xl font-bold text-stone-800 mb-3 font-display">Pharmacies proches</h2>
      <div className="mb-4">
        <Field label="Rechercher"><input className={inputCls} value={search} onChange={e=>setSearch(e.target.value)} placeholder="Nom ou district…" /></Field>
      </div>
      {filtered.length === 0 ? <EmptyState icon="🏥" title="Aucune pharmacie trouvée" /> : (
        <div className="grid gap-3 sm:grid-cols-2">
          {filtered.map(p => (
            <Card key={p.id}>
              <div className="flex items-start justify-between">
                <h3 className="font-semibold text-stone-800">{p.name}</h3>
                {p.is_open_24h && <Pill tone="green">24h/24</Pill>}
              </div>
              <p className="text-sm text-stone-500 mt-1">{p.address}</p>
              <div className="flex items-center gap-3 mt-2 text-xs text-stone-500">
                <span>📍 {p.district}</span>
                {p.phone && <a href={`tel:${p.phone}`} className="text-teal-600 hover:underline">📞 {p.phone}</a>}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}