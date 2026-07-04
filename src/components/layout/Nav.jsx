import { NAV_ITEMS } from "../../constants";
export default function Nav({ role, tab, setTab }) {
  const items = NAV_ITEMS[role] ?? [];
  return (
    <nav className="md:w-56 bg-white border-r border-stone-200 p-3 flex md:flex-col gap-1 overflow-x-auto shrink-0">
      {items.map(item => (
        <button key={item.id} onClick={() => setTab(item.id)} aria-current={tab === item.id ? "page" : undefined}
          className={`text-left px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${tab===item.id?"bg-teal-700 text-white":"text-stone-600 hover:bg-stone-100"}`}>
          {item.label}
        </button>
      ))}
    </nav>
  );
}