export const inputCls="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600";
export default function Field({label,children}){
  return <label className="block mb-3"><span className="block text-xs font-semibold uppercase tracking-wide text-stone-500 mb-1">{label}</span>{children}</label>;
}
// /** Classe CSS partagée pour tous les champs de saisie */
// export const inputCls =
//   "w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600";
//
// /**
//  * Enveloppe label + champ avec un espacement cohérent.
//  * Passe `htmlFor` pour lier le label au champ si besoin.
//  */
// export default function Field({ label, htmlFor, children }) {
//   return (
//     <label htmlFor={htmlFor} className="block mb-3">
//       <span className="block text-xs font-semibold uppercase tracking-wide text-stone-500 mb-1">
//         {label}
//       </span>
//       {children}
//     </label>
//   );
// }
