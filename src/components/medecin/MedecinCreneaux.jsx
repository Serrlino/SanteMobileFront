import { useState } from "react";
import { uid } from "../../db";
import { Card, Button, Field, Pill, inputCls } from "../ui";

export default function MedecinCreneaux({ user, db, persist, notify }) {
  const [date, setDate]   = useState("");
  const [heure, setHeure] = useState("");

  const mes = db.creneaux
    .filter((c) => c.medecinId === user.id)
    .sort((a, b) => (a.date + a.heure > b.date + b.heure ? 1 : -1));

  const ajouter = () => {
    if (!date || !heure) { notify("Indiquez une date et une heure."); return; }
    const doublon = db.creneaux.some(
      (c) => c.medecinId === user.id && c.date === date && c.heure === heure
    );
    if (doublon) { notify("Ce créneau existe déjà."); return; }

    const next = {
      ...db,
      creneaux: [
        ...db.creneaux,
        { id: uid("cre"), medecinId: user.id, date, heure, reserve: false, patientId: null },
      ],
    };
    persist(next);
    notify("Créneau ajouté à votre agenda.");
    setDate(""); setHeure("");
  };

  const supprimer = (id) => {
    persist({ ...db, creneaux: db.creneaux.filter((c) => c.id !== id) });
    notify("Créneau supprimé.");
  };

  return (
    <div>
      <h2 className="text-xl font-bold text-stone-800 mb-3 font-display">
        Mes créneaux de disponibilité
      </h2>

      <Card className="mb-4">
        <div className="flex flex-wrap gap-3 items-end">
          <Field label="Date">
            <input
              type="date"
              className={inputCls}
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </Field>
          <Field label="Heure">
            <input
              type="time"
              className={inputCls}
              value={heure}
              onChange={(e) => setHeure(e.target.value)}
            />
          </Field>
          <Button onClick={ajouter}>Ajouter le créneau</Button>
        </div>
      </Card>

      {mes.length === 0 ? (
        <Card>
          <p className="text-sm text-stone-500">
            Vous n'avez aucun créneau. Ajoutez des disponibilités pour que les
            patients puissent vous réserver.
          </p>
        </Card>
      ) : (
        <div className="grid gap-2 sm:grid-cols-2">
          {mes.map((c) => {
            const pat = db.users.find((u) => u.id === c.patientId);
            return (
              <Card key={c.id} className="flex items-center justify-between gap-3">
                <div>
                  <div className="font-medium text-stone-800">
                    {c.date} à {c.heure}
                  </div>
                  {c.reserve ? (
                    <Pill tone="clay">Réservé — {pat?.nom}</Pill>
                  ) : (
                    <Pill tone="green">Disponible</Pill>
                  )}
                </div>
                {!c.reserve && (
                  <Button variant="ghost" onClick={() => supprimer(c.id)}>
                    Supprimer
                  </Button>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
