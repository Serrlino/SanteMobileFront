import Pill from "./Pill";
const MAP={pending : {tone : "teal", label : "En attente"},
    confirmed : {tone : "teal", label : "Confirmé"},
    waiting : {tone : "teal", label : "En attente"},
    ongoing : {tone : "clay", label : "En cours"},
    completed : {tone : "green", label : "Terminée"},
    cancelled : {tone : "red", label : "Annulé"},
    abandoned : {tone : "red", label : "Abandonné"}};
export default function StatutPill({statut}){const s=MAP[statut];return s?<Pill tone={s.tone}>{s.label}</Pill> : <Pill>{statut}</Pill>;}