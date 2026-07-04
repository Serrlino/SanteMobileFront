import { useState, useEffect, useRef } from "react";
import { getReservations } from "../../api/consultations";
import { sendMessage, getMessages } from "../../api/consultations";
import { Card, Pill, Button, Spinner, EmptyState } from "../ui";

const STATUS = {
  pending:   { tone:"teal",    label:"En attente de confirmation" },
  confirmed: { tone:"teal",    label:"Confirmée" },
  cancelled: { tone:"red",     label:"Annulée" },
  completed: { tone:"green",   label:"Terminée" },
};

const CONSULT_STATUS = {
  waiting:   { tone:"teal",  label:"En attente de démarrage" },
  ongoing:   { tone:"clay",  label:"En cours" },
  completed: { tone:"green", label:"Terminée" },
  abandoned: { tone:"red",   label:"Abandonnée" },
};

export default function PatientConsultations({ notify }) {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading]           = useState(true);
  const [chatOpen, setChatOpen]         = useState(null);
  const [msgs, setMsgs]                 = useState([]);
  const [msg, setMsg]                   = useState("");
  const endRef = useRef(null);

  useEffect(() => {
    getReservations()
      .then(r => setReservations(r.data.results || r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const openChat = async consultId => {
    setChatOpen(consultId);
    const r = await getMessages(consultId);
    setMsgs(r.data);
    setTimeout(() => endRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
  };

  const send = async consultId => {
    if (!msg.trim()) return;
    try {
      const r = await sendMessage(consultId, { content: msg.trim() });
      setMsgs(m => [...m, r.data]);
      setMsg("");
      setTimeout(() => endRef.current?.scrollIntoView({ behavior: "smooth" }), 50);
    } catch { notify("Erreur d'envoi.", "error"); }
  };

  if (loading) return <div className="flex justify-center py-12"><Spinner size="lg" /></div>;

  return (
    <div>
      <h2 className="text-xl font-bold text-stone-800 mb-3 font-display">
        Mes consultations
      </h2>

      {reservations.length === 0 ? (
        <EmptyState
          icon="📅"
          title="Aucune consultation"
          description="Réservez votre premier rendez-vous depuis l'onglet Réserver."
        />
      ) : (
        <div className="space-y-3">
          {reservations.map(r => {
            const consult = r.consultation; // null si pas encore confirmée
            const doc     = r.doctor_detail;

            return (
              <Card key={r.id}>
                {/* En-tête */}
                <div className="flex items-start justify-between flex-wrap gap-2 mb-3">
                  <div>
                    <div className="font-semibold text-stone-800">
                      Dr. {doc?.user?.full_name}
                    </div>
                    <div className="text-xs text-stone-500">
                      {doc?.specialties?.map(s => s.label).join(", ") || "Généraliste"}
                    </div>
                    <div className="text-sm text-teal-700 font-medium mt-1">
                      {r.consultation_date} · {r.consultation_start_time} → {r.consultation_end_time}
                    </div>
                    <div className="text-xs text-stone-400 capitalize mt-0.5">
                      {r.consult_type === "video" ? "Vidéo" : r.consult_type === "chat" ? "Chat" : "Présentiel"}
                    </div>
                  </div>

                  {/* Statut réservation */}
                  <div className="flex flex-col items-end gap-1">
                    <Pill tone={STATUS[r.status]?.tone || "default"}>
                      {STATUS[r.status]?.label || r.status}
                    </Pill>
                    {consult && (
                      <Pill tone={CONSULT_STATUS[consult.status]?.tone || "default"}>
                        {CONSULT_STATUS[consult.status]?.label || consult.status}
                      </Pill>
                    )}
                  </div>
                </div>

                {/* Réservation en attente — aucune action disponible */}
                {r.status === "pending" && (
                  <p className="text-xs text-stone-400 border-t border-stone-100 pt-2">
                    En attente de confirmation par le médecin.
                  </p>
                )}

                {/* Consultation créée — affiche les actions selon le statut */}
                {consult && r.status === "confirmed" && (
                  <div className="border-t border-stone-100 pt-3 space-y-3">

                    {/* Lien Jitsi — actif uniquement si en cours */}
                    {consult.status === "ongoing" && consult.webrtc_room_url && (
                      <a
                        href={consult.webrtc_room_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2 bg-teal-700 text-white text-sm font-semibold rounded-xl hover:bg-teal-800 transition-colors"
                      >
                        🎥 Rejoindre la consultation
                      </a>
                    )}

                    {consult.status === "waiting" && (
                      <p className="text-xs text-stone-500">
                        La salle est prête. La consultation démarrera dès que le médecin la lancera.
                      </p>
                    )}

                    {/* Chat */}
                    {consult.status !== "completed" && (
                      <div>
                        <button
                          className="text-sm text-teal-700 font-semibold hover:underline"
                          onClick={() => chatOpen === consult.id ? setChatOpen(null) : openChat(consult.id)}
                        >
                          {chatOpen === consult.id ? "Fermer le chat" : "Discuter avec le médecin"}
                        </button>

                        {chatOpen === consult.id && (
                          <div className="mt-2">
                            <div className="max-h-36 overflow-y-auto space-y-1 mb-2 pr-1">
                              {msgs.length === 0 && (
                                <p className="text-xs text-stone-400">Aucun message.</p>
                              )}
                              {msgs.map((m, i) => (
                                <div key={i}
                                  className={`text-xs px-2 py-1 rounded-lg max-w-xs ${
                                    m.sender?.role === "patient"
                                      ? "bg-teal-50 text-teal-800 ml-auto text-right"
                                      : "bg-stone-100 text-stone-700"
                                  }`}
                                >
                                  <span className="font-semibold">
                                    {m.sender?.full_name} ·{" "}
                                    {new Date(m.sent_at).toLocaleTimeString("fr-FR", { hour:"2-digit", minute:"2-digit" })}
                                  </span>
                                  <br />{m.content}
                                </div>
                              ))}
                              <div ref={endRef} />
                            </div>
                            <div className="flex gap-2">
                              <input
                                className="flex-1 rounded-lg border border-stone-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
                                value={msg}
                                onChange={e => setMsg(e.target.value)}
                                onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(consult.id); }}}
                                placeholder="Votre message…"
                              />
                              <Button onClick={() => send(consult.id)}>Envoyer</Button>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Consultation terminée — diagnostic */}
                {consult?.status === "completed" && (
                  <div className="border-t border-stone-100 pt-3">
                    <div className="font-semibold text-stone-700 text-sm mb-1">
                      Compte-rendu du médecin
                    </div>
                    <p className="text-sm text-stone-600 whitespace-pre-wrap">
                      {consult.diagnostic || "Aucun compte-rendu rédigé."}
                    </p>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}