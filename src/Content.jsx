import { useAuth } from "./contexts/AuthContext";
import PatientDashboard   from "./components/patient/PatientDashboard";
import PatientReserver    from "./components/patient/PatientReserver";
import PatientConsultations from "./components/patient/PatientConsultations";
import PatientCarnet      from "./components/patient/PatientCarnet";
import PatientBiometrie   from "./components/patient/PatientBiometrie";
import PatientAbonnement  from "./components/patient/PatientAbonnement";
import PatientPharmacies  from "./components/patient/PatientPharmacies";
import MedecinAgenda      from "./components/medecin/MedecinAgenda";
import MedecinPatients    from "./components/medecin/MedecinPatients";
import MedecinBiometrie   from "./components/medecin/MedecinBiometrie";
import AdminMonEspace    from "./components/admin/AdminMonEspace";
import SuperAdminEspaces from "./components/admin/SuperAdminEspaces";
import AdminComptes       from "./components/admin/AdminComptes";
import AdminTransactions  from "./components/admin/AdminTransactions";
import ComptableBilan     from "./components/comptable/ComptableBilan";
import ComptableSalaires  from "./components/comptable/ComptableSalaires";

export default function Content({ tab, notify }) {
  const { user } = useAuth();
  const p = { notify };

  if (user.role === "patient") {
    if (tab === "dashboard")     return <PatientDashboard {...p} />;
    if (tab === "reserver")      return <PatientReserver {...p} />;
    if (tab === "consultations") return <PatientConsultations {...p} />;
    if (tab === "carnet")        return <PatientCarnet {...p} />;
    if (tab === "biometrie")     return <PatientBiometrie {...p} />;
    if (tab === "abonnement")    return <PatientAbonnement {...p} />;
    if (tab === "pharmacies")    return <PatientPharmacies {...p} />;
  }
  if (user.role === "medecin") {
    if (tab === "agenda")    return <MedecinAgenda {...p} />;
    if (tab === "patients")  return <MedecinPatients {...p} />;
    if (tab === "biometrie") return <MedecinBiometrie {...p} />;
  }
  if (user.role === "admin") {
    if (tab === "espaces") return <AdminMonEspace {...p} />;
    if (tab === "comptes")      return <AdminComptes {...p} />;
    if (tab === "transactions") return <AdminTransactions {...p} />;
  }
  if (user.role === "superadmin") {
    if (tab === "espaces") return <SuperAdminEspaces {...p} />;
  }
  
  if (user.role === "comptable") {
    if (tab === "bilan")        return <ComptableBilan {...p} />;
    if (tab === "salaires")     return <ComptableSalaires {...p} />;
    if (tab === "transactions") return <AdminTransactions {...p} />;
  }
  return null;
}