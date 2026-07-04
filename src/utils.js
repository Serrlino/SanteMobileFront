/** Génère un identifiant unique avec préfixe */
export const uid = (prefix) =>
  `${prefix}-${Date.now()}-${Math.floor(Math.random() * 10_000)}`;

/**
 * Formate une date ISO en format lisible (français)
 * Ex : "2026-06-16" → "16 juin 2026"
 */
export const formatDate = (iso) => {
  if (!iso) return "—";
  const d = new Date(iso.includes("T") ? iso : iso + "T00:00:00");
  return d.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
};

/**
 * Formate un horodatage ISO en heure locale
 * Ex : "2026-06-16T08:30:00" → "08:30"
 */
export const formatTime = (iso) => {
  if (!iso) return "—";
  const d = new Date(iso);
  return d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
};

/**
 * Formate un nombre en FCFA
 * Ex : 5000 → "5 000 FCFA"
 */
export const formatFCFA = (n) =>
  `${Number(n).toLocaleString("fr-FR")} FCFA`;

/**
 * Retourne l'heure courante sous forme lisible (HH:MM)
 */
export const heureActuelle = () =>
  new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });

/**
 * Retourne la date et heure courante sous forme ISO tronquée
 * Ex : "2026-06-16 08:30"
 */
export const maintenant = () =>
  new Date().toISOString().slice(0, 16).replace("T", " ");

export function formatHealthValue(type, value) {
  if (!value) return "—";
  switch (type) {
    case "blood_pressure":
      return value.systolic && value.diastolic
        ? `${value.systolic}/${value.diastolic} mmHg`
        : "—";
    case "blood_glucose":
      return value.value != null ? `${value.value} mg/dL` : "—";
    case "temperature":
      return value.value != null ? `${value.value} °C` : "—";
    case "weight":
      return value.value != null ? `${value.value} kg` : "—";
    case "oxygen_saturation":
      return value.value != null ? `${value.value} %` : "—";
    default:
      return JSON.stringify(value); // fallback pour types inconnus
  }
}