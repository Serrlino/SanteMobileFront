import Button from "./Button";
export default function ConfirmDialog({config,onClose}){
  if(!config)return null;
  const{title,message,onConfirm,danger=false}=config;
  return(<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={onClose}><div className="bg-white rounded-2xl shadow-xl p-6 max-w-sm w-full mx-4" onClick={e=>e.stopPropagation()}><h3 className="font-bold text-stone-800 text-base mb-2">{title}</h3><p className="text-sm text-stone-600 mb-5">{message}</p><div className="flex gap-2 justify-end"><Button variant="ghost" onClick={onClose}>Annuler</Button><Button variant={danger?"danger":"primary"} onClick={()=>{onConfirm();onClose();}}>Confirmer</Button></div></div></div>);
}


// import Button from "./Button";
//
// /**
//  * Modale de confirmation pour les actions destructives.
//  * Usage :
//  *   const [confirm, setConfirm] = useState(null);
//  *   <ConfirmDialog config={confirm} onClose={() => setConfirm(null)} />
//  *
//  * Config : { title, message, onConfirm, danger? }
//  */
// export default function ConfirmDialog({ config, onClose }) {
//   if (!config) return null;
//
//   const { title, message, onConfirm, danger = false } = config;
//
//   return (
//     <div
//       className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
//       onClick={onClose}
//     >
//       <div
//         className="bg-white rounded-2xl shadow-xl p-6 max-w-sm w-full mx-4"
//         onClick={(e) => e.stopPropagation()}
//       >
//         <h3 className="font-bold text-stone-800 text-base mb-2">{title}</h3>
//         <p className="text-sm text-stone-600 mb-5">{message}</p>
//         <div className="flex gap-2 justify-end">
//           <Button variant="ghost" onClick={onClose}>Annuler</Button>
//           <Button
//             variant={danger ? "danger" : "primary"}
//             onClick={() => { onConfirm(); onClose(); }}
//           >
//             Confirmer
//           </Button>
//         </div>
//       </div>
//     </div>
//   );
// }
