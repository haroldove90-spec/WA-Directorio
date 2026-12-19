import React, { useMemo, useState } from 'react';
import { Search, Download, Send, MessageSquare, FileSpreadsheet, Smartphone } from 'lucide-react';
import { ActivityLog } from '../types/app';
import { exportLogsToCsv } from '../utils/directorySearch';

interface HistoryLogsViewProps {
  logs: ActivityLog[];
}

type FilterType = 'all' | 'autopost' | 'bot' | 'excel' | 'line';

const FILTER_LABELS: Array<{ id: FilterType; label: string }> = [
  { id: 'all', label: 'Todos' },
  { id: 'autopost', label: 'Publicaciones en Grupos' },
  { id: 'bot', label: 'Consultas del Bot' },
  { id: 'excel', label: 'Base Excel' },
  { id: 'line', label: 'Líneas QR' },
];

export const HistoryLogsView: React.FC<HistoryLogsViewProps> = ({ logs }) => {
  const [filter, setFilter] = useState<FilterType>('all');
  const [search, setSearch] = useState('');

  const filteredLogs = useMemo(() => {
    const q = search.toLowerCase().trim();
    return logs.filter((log) => {
      if (filter !== 'all' && log.type !== filter) return false;
      if (!q) return true;
      return (
        log.title.toLowerCase().includes(q) ||
        log.detail.toLowerCase().includes(q) ||
        log.source.toLowerCase().includes(q)
      );
    });
  }, [logs, filter, search]);

  const getTypeIcon = (type: ActivityLog['type']) => {
    switch (type) {
      case 'autopost':
        return <Send className="h-3.5 w-3.5 text-[#25D366]" />;
      case 'bot':
        return <MessageSquare className="h-3.5 w-3.5 text-[#128C7E]" />;
      case 'excel':
        return <FileSpreadsheet className="h-3.5 w-3.5 text-[#075E54]" />;
      case 'line':
        return <Smartphone className="h-3.5 w-3.5 text-slate-600" />;
    }
  };

  return (
    <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-[0_1px_2px_rgba(15,23,42,0.03)] overflow-hidden">
      <div className="px-5 py-4 border-b border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">Historial & Logs en Vivo</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Bitácora auditable de publicaciones en grupos, consultas del bot y cambios en tu Excel
          </p>
        </div>

        <button
          type="button"
          onClick={() => exportLogsToCsv(filteredLogs)}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E2E8F0] bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors whitespace-nowrap shrink-0"
        >
          <Download className="h-3.5 w-3.5 text-[#128C7E]" />
          Exportar CSV ({filteredLogs.length})
        </button>
      </div>

      {/* Filters toolbar */}
      <div className="px-5 py-3.5 bg-[#F8FAFC] border-b border-[#E2E8F0] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {FILTER_LABELS.map((item) => {
            const active = filter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setFilter(item.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#075E54] text-white'
                    : 'bg-white border border-[#E2E8F0] text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filtrar por grupo, consulta o línea..."
            className="w-full rounded-lg border border-[#E2E8F0] bg-white pl-8 pr-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-[#128C7E]"
          />
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead className="bg-white border-b border-[#E2E8F0] text-slate-500">
            <tr>
              <th className="py-3 px-5 font-semibold">Hora</th>
              <th className="py-3 px-4 font-semibold">Módulo</th>
              <th className="py-3 px-4 font-semibold">Evento</th>
              <th className="py-3 px-4 font-semibold">Detalle</th>
              <th className="py-3 px-5 font-semibold text-right">Estado</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0]">
            {filteredLogs.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-10 text-center text-slate-500">
                  No se encontraron registros con los filtros seleccionados.
                </td>
              </tr>
            ) : (
              filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-[#F8FAFC] transition-colors">
                  <td className="py-3 px-5 font-mono text-slate-500 tabular-nums whitespace-nowrap">
                    {log.timestamp}
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                      {getTypeIcon(log.type)}
                      {log.source}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-semibold text-slate-900">{log.title}</td>
                  <td className="py-3 px-4 text-slate-600 max-w-md">{log.detail}</td>
                  <td className="py-3 px-5 text-right whitespace-nowrap">
                    <span
                      className={`font-semibold ${
                        log.status === 'Exitoso'
                          ? 'text-[#128C7E]'
                          : log.status === 'Sugerencia'
                          ? 'text-amber-700'
                          : 'text-[#075E54]'
                      }`}
                    >
                      {log.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
