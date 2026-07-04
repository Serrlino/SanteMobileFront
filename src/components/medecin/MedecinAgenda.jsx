import { useState, useEffect, useRef } from "react";
import {
  getReservations, updateReservation,
  getConsultations, startConsultation, closeConsultation,
  sendMessage, getMessages,
} from "../../api/consultations";
import { Card, Button, StatutPill, Field, Pill, Spinner, EmptyState, inputCls } from "../ui";

const CONSULT_STATUS = {
  waiting:   { tone:"teal",  label:"Salle prête" },
  ongoing:   { tone:"clay",  label:"En cours" },
  completed: { tone:"green", label:"Terminée" },
  abandoned: { tone:"red",   label:"Abandonnée" },
};

export default function MedecinAgenda({ notify }) {
  const [reservations, setReservations] = useState([]);
  const [consultations, setConsultations] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [closing, setClosing]   = useState(null);
  const [diagnostic, setDiag]   = useState("");
  const [chatOpen, setChatOpen] = useState(null);
  const [msgs, setMsgs]         = useState([]);
  const [msg, setMsg]           = useState("");
  const endRef = useRef(null);

  const load = async () => {
    try {
      const [r, c] = await Promise.all([getReservations(), getConsultations()]);
      setReservations(r.data.results || r.data);
      setConsultations(c.data.results || c.data);
    } catch {}
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  /* Réservations en attente (pas encore de consultation liée) */
  const pending = reservations.filter(r => r.status === "pending");

  /* Consultations actives (waiting ou ongoing) */
  const active = consultations.filter(c => c.status !== "completed" && c.status !== "abandoned");

  /* Consultations terminées */
  const done = consultations.filter(c => c.status === "completed");

  const confirm = async (reservationId) => {
    try {
      await updateReservation(reservationId, { status: "confirmed" });
      notify("Réservation confirmée — la consultation a été créée.");
      load();
    } catch (e) {
      notify(e.response?.data?.detail || "Erreur lors de la confirmation.", "error");
    }
  };

  const decline = async (reservationId) => {
    try {
      await updateReservation(reservationId, { status: "cancelled" });
      notify("Réservation annulée.");
      load();
    } catch {
      notify("Erreur.", "error");
    }
  };

  const start = async (consultId) => {
    try { await startConsultation(consultId); notify("Consultation démarrée."); load(); }
    catch { notify("Erreur.", "error"); }
  };

  const close = async (consultId) => {
    try {
      await closeConsultation(consultId, { diagnostic });
      notify("Consultation clôturée et ajoutée au dossier patient.");
      setClosing(null); setDiag(""); load();
    } catch { notify("Erreur.", "error"); }
  };

  const openChat = async (id) => {
    setChatOpen(id);
    const r = await getMessages(id);
    setMsgs(r.data);
    setTimeout(() => endRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
  };

  const send = async (id) => {
    if (!msg.trim()) return;
    const r = await sendMessage(id, { content: msg.trim() });
    setMsgs(m => [...m, r.data]);
    setMsg("");
  };

  if (loading) return <div className="flex justify-center py-12"><Spinner size="lg" /></div>;

  const isEmpty = pending.length === 0 && active.length === 0 && done.length === 0;

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-stone-800 font-display">Agenda</h2>

      {isEmpty && (
        <EmptyState icon="📅" title="Aucune consultation"
          description="Les réservations de vos patients apparaîtront ici." />
      )}

      {/* ── Demandes en attente de confirmation ── */}
      {pending.length > 0 && (
        <section>
          <h3 className="text-sm font-semibold uppercase tracking-wide text-stone-500 mb-2">
            Demandes à confirmer ({pending.length})
          </h3>
          <div className="space-y-3">
            {pending.map(r => (
              <Card key={r.id}>
                <div className="flex items-start justify-between flex-wrap gap-2 mb-3">
                  <div>
                    <div className="font-semibold text-stone-800">
                      {r.patient_detail?.user?.full_name || "Patient"}
                    </div>
                    <div className="text-sm text-teal-700 font-medium mt-0.5">
                      {r.consultation_date} · {r.consultation_start_time} → {r.consultation_end_time}
                    </div>
                    <div className="text-xs text-stone-400 capitalize mt-0.5">
                      {r.consult_type === "video" ? "Vidéo" : r.consult_type === "chat" ? "Chat" : "Présentiel"}
                    </div>
                  </div>
                  <Pill tone="clay">En attente</Pill>
                </div>
                <div className="flex gap-2">
                  <Button onClick={() => confirm(r.id)}>Confirmer</Button>
                  <Button variant="danger" onClick={() => decline(r.id)}>Refuser</Button>
                </div>
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* ── Consultations en cours / à démarrer ── */}
      {active.length > 0 && (
        <section>
          <h3 className="text-sm font-semibold uppercase tracking-wide text-stone-500 mb-2">
            Consultations actives ({active.length})
          </h3>
          <div className="space-y-3">
            {active.map(c => (
              <Card key={c.id}>
                <div className="flex items-start justify-between flex-wrap gap-2 mb-2">
                  <div>
                    <div className="font-semibold text-stone-800">{c.patient_name}</div>
                    <div className="text-sm text-stone-500">{c.consultation_date} à {c.start_time_slot}</div>
                  </div>
                  <Pill tone={CONSULT_STATUS[c.status]?.tone || "default"}>
                    {CONSULT_STATUS[c.status]?.label || c.status}
                  </Pill>
                </div>

<div className="flex flex-wrap gap-2 items-center border-t border-stone-100 pt-3">
  {c.status === "waiting" && (
    <Button onClick={() => start(c.id)}>▶ Démarrer la consultation</Button>
  )}

  {/* AJOUT : lien vers la session Jitsi une fois la consultation démarrée */}
  {c.status === "ongoing" && c.webrtc_room_url && (
    <a
      href={c.webrtc_room_url}
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center gap-2 px-4 py-2 bg-teal-700 text-white text-sm font-semibold rounded-xl hover:bg-teal-800 transition-colors"
    >
      🎥 Rejoindre la consultation
    </a>
  )}

  {c.status === "ongoing" && closing !== c.id && (
    <Button variant="secondary" onClick={() => { setClosing(c.id); setDiag(""); }}>
      Rédiger le compte-rendu
    </Button>
  )}

  {/* Chat */}
  <button
    className="text-sm text-teal-700 font-semibold hover:underline ml-auto"
    onClick={() => chatOpen === c.id ? setChatOpen(null) : openChat(c.id)}
  >
    {chatOpen === c.id ? "Fermer" : "Chat patient"}
  </button>
</div>

                {/* Compte-rendu */}
                {closing === c.id && (
                  <div className="mt-3 border-t border-stone-100 pt-3">
                    <Field label="Diagnostic / compte-rendu">
                      <textarea className={inputCls} rows={3} value={diagnostic}
                        onChange={e => setDiag(e.target.value)}
                        placeholder="Saisissez le diagnostic et les recommandations…" />
                    </Field>
                    <div className="flex gap-2">
                      <Button onClick={() => close(c.id)}>Enregistrer et terminer</Button>
                      <Button variant="ghost" onClick={() => setClosing(null)}>Annuler</Button>
                    </div>
                  </div>
                )}

                {/* Chat */}
                {chatOpen === c.id && (
                  <div className="mt-2 pt-2 border-t border-stone-100">
                    <div className="max-h-32 overflow-y-auto space-y-1 mb-2">
                      {msgs.length === 0 && <p className="text-xs text-stone-400">Aucun message.</p>}
                      {msgs.map((m, i) => (
                        <div key={i} className={`text-xs px-2 py-1 rounded-lg max-w-xs ${
                          m.sender?.role === "medecin"
                            ? "bg-teal-50 text-teal-800 ml-auto text-right"
                            : "bg-stone-100 text-stone-700"
                        }`}>
                          <span className="font-semibold">{m.sender?.full_name}</span><br />{m.content}
                        </div>
                      ))}
                      <div ref={endRef} />
                    </div>
                    <div className="flex gap-2">
                      <input className="flex-1 rounded-lg border border-stone-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
                        value={msg} onChange={e => setMsg(e.target.value)}
                        onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(c.id); }}}
                        placeholder="Répondre…" />
                      <Button variant="secondary" onClick={() => send(c.id)}>Envoyer</Button>
                    </div>
                  </div>
                )}
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* ── Historique ── */}
      {done.length > 0 && (
        <section>
          <h3 className="text-sm font-semibold uppercase tracking-wide text-stone-500 mb-2">
            Historique ({done.length})
          </h3>
          <div className="space-y-2">
            {done.map(c => (
              <Card key={c.id} className="opacity-80">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium text-stone-800">{c.patient_name}</div>
                    <div className="text-sm text-stone-500">{c.consultation_date}</div>
                    {c.diagnostic && (
                      <p className="text-xs text-stone-400 mt-1 line-clamp-2">{c.diagnostic}</p>
                    )}
                  </div>
                  <Pill tone="green">Terminée</Pill>
                </div>
              </Card>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}