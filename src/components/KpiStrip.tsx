import React from 'react';
import { Users, Send, BookUser, ShieldCheck } from 'lucide-react';

interface KpiStripProps {
  totalGroups: number;
  messagesToday: number;
  directoryContacts: number;
  effectiveness: number;
}

export const KpiStrip: React.FC<KpiStripProps> = ({
  totalGroups,
  messagesToday,
  directoryContacts,
  effectiveness,
}) => {
  const items = [
    {
      label: 'Grupos Totales',
      value: totalGroups.toLocaleString('es-MX'),
      sub: '4 categorías sincronizadas',
      icon: Users,
    },
    {
      label: 'Mensajes Hoy',
      value: messagesToday.toLocaleString('es-MX'),
      sub: 'Publicaciones y respuestas bot',
      icon: Send,
    },
    {
      label: 'Contactos Directorio',
      value: directoryContacts.toLocaleString('es-MX'),
      sub: 'Base Excel indexada en vivo',
      icon: BookUser,
    },
    {
      label: 'Efectividad',
      value: `${effectiveness.toFixed(1)}%`,
      sub: 'Tasa de entrega anti-spam',
      icon: ShieldCheck,
    },
  ];

  return (
    <section aria-label="Indicadores principales" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {items.map((kpi) => {
        const Icon = kpi.icon;
        return (
          <div
            key={kpi.label}
            className="bg-white rounded-xl border border-[#E2E8F0] px-5 py-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-500">{kpi.label}</span>
              <Icon className="h-4 w-4 text-[#128C7E] shrink-0" />
            </div>
            <div className="mt-2 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
              {kpi.value}
            </div>
            <div className="mt-1 text-xs text-slate-500">{kpi.sub}</div>
          </div>
        );
      })}
    </section>
  );
};
