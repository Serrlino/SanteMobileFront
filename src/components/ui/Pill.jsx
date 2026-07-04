const T={default:"bg-stone-100 text-stone-600",
  teal:"bg-teal-50 text-teal-700 border border-teal-200",
  clay:"bg-orange-50 text-orange-700 border border-orange-200",
  green:"bg-emerald-50 text-emerald-700 border border-emerald-200",
  red:"bg-red-50 text-red-700 border border-red-200"};
export default function Pill({children, tone="default"}){
  return <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${T[tone]}`}>{children}</span>;
}