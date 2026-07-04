import { useState } from "react";
import { useAuth } from "./contexts/AuthContext";
import { DEFAULT_TAB } from "./constants";
import Header from "./components/layout/Header";
import Nav from "./components/layout/Nav";
import AuthScreen from "./components/auth/AuthScreen";
import Content from "./Content";

export default function App() {
  const { user, loading } = useAuth();
  const [tab, setTab]     = useState(null);
  const [toast, setToast] = useState(null);

  const notify = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleLogin = (u) => setTab(DEFAULT_TAB[u.role]);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-teal-700 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!user) return <AuthScreen onLogin={handleLogin} />;

  const currentTab = tab ?? DEFAULT_TAB[user.role];

  return (
    <div className="min-h-screen bg-stone-50">
      <Header user={user} />
      <div className="flex flex-col md:flex-row min-h-[calc(100vh-64px)]">
        <Nav role={user.role} tab={currentTab} setTab={setTab} />
        <main className="flex-1 p-5 overflow-y-auto">
          {toast && (
            <div role="status" aria-live="polite"
              className={`mb-4 px-4 py-2 rounded-lg text-white text-sm inline-block shadow-md ${toast.type === "error" ? "bg-orange-600" : "bg-teal-700"}`}>
              {toast.msg}
            </div>
          )}
          <Content tab={currentTab} notify={notify} />
        </main>
      </div>
    </div>
  );
}