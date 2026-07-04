export default function EmptyState({icon="📭",title="Aucun résultat",description=""}){
  return(<div className="text-center py-12 text-stone-400"><div className="text-4xl mb-3">{icon}</div><div className="font-semibold text-stone-600">{title}</div>{description&&<p className="text-sm mt-1">{description}</p>}</div>);
}