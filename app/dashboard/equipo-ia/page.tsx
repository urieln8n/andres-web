import { AGENTES } from "@/lib/equipo-ia";
import { EquipoIA } from "@/components/dashboard/EquipoIA";

export const metadata = { title: "Equipo IA · Dashboard", robots: { index: false, follow: false } };

export default function EquipoIAPage() {
  const agentes = AGENTES.map(({ id, nombre, rol, ejemplo }) => ({ id, nombre, rol, ejemplo }));
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Equipo IA</h1>
        <p className="mt-1 text-sm text-slate-500">
          11 agentes para tu agencia. Elige uno, dile qué necesitas y pasa su respuesta al siguiente: oferta → copy → ventas.
        </p>
      </div>
      <EquipoIA agentes={agentes} />
    </div>
  );
}
