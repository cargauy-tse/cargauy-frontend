import { redirect } from "next/navigation";

// Por ahora la única auditoría es la de infracciones
export default function AuditoriaPage() {
  redirect("/auditoria/infracciones");
}
