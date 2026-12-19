import React, { useEffect, useState } from 'react';
import {
  QrCode,
  Smartphone,
  CheckCircle2,
  PauseCircle,
  RefreshCw,
  X,
  BatteryCharging,
  Users,
  Send,
} from 'lucide-react';
import { WhatsAppLine } from '../types/app';

interface ConnectedLinesViewProps {
  lines: WhatsAppLine[];
  totalGroups: number;
  selectedGroupsCount: number;
  onToggleLineStatus: (lineId: string) => void;
  onLinkNewSimulatedLine: (phone: string) => void;
}

const QR_MATRIX: number[][] = [
  [1,1,1,1,1,1,1,0,1,0,1,1,0,1,0,1,1,1,1,1,1,1],
  [1,0,0,0,0,0,1,0,0,1,0,1,1,0,0,1,0,0,0,0,0,1],
  [1,0,1,1,1,0,1,0,1,1,0,0,1,1,0,1,0,1,1,1,0,1],
  [1,0,1,1,1,0,1,0,0,0,1,1,0,1,0,1,0,1,1,1,0,1],
  [1,0,1,1,1,0,1,0,1,0,1,0,1,0,0,1,0,1,1,1,0,1],
  [1,0,0,0,0,0,1,0,1,1,0,1,0,1,0,1,0,0,0,0,0,1],
  [1,1,1,1,1,1,1,0,1,0,1,0,1,0,0,1,1,1,1,1,1,1],
  [0,0,0,0,0,0,0,0,1,1,0,1,1,0,0,0,0,0,0,0,0,0],
  [1,0,1,1,0,1,1,1,0,1,1,0,1,1,1,0,1,1,0,1,0,1],
  [0,1,0,1,1,0,0,1,1,0,0,1,0,0,1,1,0,1,1,0,1,0],
  [1,1,0,0,1,1,1,0,1,1,1,0,1,1,0,1,1,0,0,1,1,0],
  [0,1,1,0,0,1,0,1,0,0,1,1,0,1,1,0,1,0,1,1,0,1],
  [1,0,1,1,1,0,1,0,1,1,0,0,1,0,1,1,0,1,0,0,1,1],
  [0,0,0,0,0,0,0,0,1,0,1,1,0,1,0,0,1,1,0,1,0,1],
  [1,1,1,1,1,1,1,0,0,1,0,1,1,0,1,1,0,0,1,0,1,0],
  [1,0,0,0,0,0,1,0,1,1,1,0,0,1,0,1,1,1,0,1,0,1],
  [1,0,1,1,1,0,1,0,0,1,0,1,1,0,1,0,1,0,1,1,1,0],
  [1,0,1,1,1,0,1,0,1,0,1,1,0,1,1,0,0,1,0,0,1,1],
  [1,0,1,1,1,0,1,0,1,1,0,0,1,0,1,1,1,0,1,1,0,1],
  [1,0,0,0,0,0,1,0,0,1,1,0,1,1,0,1,0,1,0,1,1,0],
  [1,1,1,1,1,1,1,0,1,0,1,1,0,0,1,0,1,1,1,0,0,1],
];

export const ConnectedLinesView: React.FC<ConnectedLinesViewProps> = ({
  lines,
  totalGroups,
  selectedGroupsCount,
  onToggleLineStatus,
  onLinkNewSimulatedLine,
}) => {
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [qrSeed, setQrSeed] = useState(1);
  const [qrCountdown, setQrCountdown] = useState(45);
  const [customPhone, setCustomPhone] = useState('+52 55 9304 1827');

  useEffect(() => {
    if (!qrModalOpen) return;
    const timer = window.setInterval(() => {
      setQrCountdown((prev) => {
        if (prev <= 1) {
          setQrSeed((s) => s + 1);
          return 45;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [qrModalOpen]);

  const connectedLines = lines.filter((l) => l.status === 'Conectado');

  const activePool = selectedGroupsCount > 0 ? selectedGroupsCount : totalGroups;

  // Rebalance visual group counts across connected lines
  const getAssignedGroupsForLine = (line: WhatsAppLine): number => {
    if (line.status !== 'Conectado' || connectedLines.length === 0) return 0;
    const idx = connectedLines.findIndex((c) => c.id === line.id);
    const base = Math.floor(activePool / connectedLines.length);
    const rem = activePool % connectedLines.length;
    return base + (idx < rem ? 1 : 0);
  };

  const handleSimulateLink = () => {
    onLinkNewSimulatedLine(customPhone.trim() || '+52 55 9304 1827');
    setQrModalOpen(false);
    // Prepare next realistic random number for next time
    const nextFour = Math.floor(1000 + Math.random() * 8999);
    const nextLast = Math.floor(1000 + Math.random() * 8999);
    setCustomPhone(`+52 55 ${nextFour} ${nextLast}`);
  };

  return (
    <div className="space-y-5">
      {/* Header banner */}
      <div className="bg-white rounded-xl border border-[#E2E8F0] px-5 py-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Módulo 3 · Números Conectados (Multi-línea)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Balanceo automático de{' '}
            {selectedGroupsCount < totalGroups && selectedGroupsCount > 0
              ? `${selectedGroupsCount} grupos seleccionados (de ${totalGroups} totales)`
              : `los ${totalGroups} grupos`}{' '}
            entre tus líneas activas de WhatsApp para reducir riesgo de bloqueo
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setQrCountdown(45);
            setQrModalOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#25D366] hover:bg-[#1FAD53] text-white text-xs font-bold transition-colors whitespace-nowrap shrink-0"
        >
          <QrCode className="h-4 w-4" />
          Vincular nuevo número (QR)
        </button>
      </div>

      {/* Lines Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {lines.map((line) => {
          const isConnected = line.status === 'Conectado';
          const assignedGroups = getAssignedGroupsForLine(line);
          return (
            <div
              key={line.id}
              className="bg-white rounded-xl border border-[#E2E8F0] p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] flex flex-col justify-between gap-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div
                    className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${
                      isConnected
                        ? 'bg-[#E7F8EE] text-[#075E54]'
                        : 'bg-slate-100 text-slate-400'
                    }`}
                  >
                    <Smartphone className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-slate-900">
                        {line.label} · {line.role}
                      </h3>
                    </div>
                    <div className="text-xs font-mono text-slate-600 tabular-nums mt-0.5">
                      {line.phone}
                    </div>
                    <div className="mt-1 flex items-center gap-2 text-xs">
                      <span
                        className={`inline-flex items-center gap-1 font-semibold ${
                          isConnected ? 'text-[#128C7E]' : 'text-amber-600'
                        }`}
                      >
                        {isConnected ? (
                          <CheckCircle2 className="h-3.5 w-3.5 text-[#25D366]" />
                        ) : (
                          <PauseCircle className="h-3.5 w-3.5 text-amber-500" />
                        )}
                        {line.status}
                      </span>
                      <span className="text-slate-300" aria-hidden="true">
                        ·
                      </span>
                      <span className="text-slate-500">Última actividad: {line.lastActivity}</span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onToggleLineStatus(line.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                    isConnected
                      ? 'border-[#E2E8F0] bg-white text-slate-600 hover:bg-slate-50'
                      : 'border-[#25D366] bg-[#E7F8EE] text-[#075E54] hover:bg-[#d5f3e2]'
                  }`}
                >
                  {isConnected ? 'Pausar línea' : 'Reconectar'}
                </button>
              </div>

              {/* Metrics row */}
              <div className="grid grid-cols-3 gap-3 pt-3.5 border-t border-[#E2E8F0] text-xs">
                <div>
                  <div className="text-slate-500 flex items-center gap-1">
                    <Users className="h-3.5 w-3.5 text-slate-400" />
                    Grupos asignados
                  </div>
                  <div className="mt-1 text-base font-bold text-slate-900 tabular-nums">
                    {assignedGroups}
                  </div>
                </div>
                <div>
                  <div className="text-slate-500 flex items-center gap-1">
                    <Send className="h-3.5 w-3.5 text-slate-400" />
                    Envíos hoy
                  </div>
                  <div className="mt-1 text-base font-bold text-slate-900 tabular-nums">
                    {line.sentToday.toLocaleString('es-MX')}
                  </div>
                </div>
                <div>
                  <div className="text-slate-500 flex items-center gap-1">
                    <BatteryCharging className="h-3.5 w-3.5 text-slate-400" />
                    Batería equipo
                  </div>
                  <div className="mt-1 text-base font-bold text-slate-900 tabular-nums">
                    {line.battery}%
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* QR Modal */}
      {qrModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50">
          <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-xl max-w-md w-full overflow-hidden">
            <div className="bg-[#075E54] px-5 py-4 flex items-center justify-between text-white">
              <div>
                <h3 className="text-base font-bold">Vincular nuevo número por QR</h3>
                <p className="text-xs text-[#BFEBD0] mt-0.5">
                  Agrega una línea secundaria al reparto automático
                </p>
              </div>
              <button
                type="button"
                onClick={() => setQrModalOpen(false)}
                aria-label="Cerrar modal QR"
                className="p-1.5 rounded-lg hover:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              {/* Simulated QR Code SVG */}
              <div className="flex flex-col items-center">
                <div className="p-3.5 rounded-xl border border-[#E2E8F0] bg-white shadow-xs">
                  <svg
                    viewBox="0 0 22 21"
                    className="h-44 w-44"
                    role="img"
                    aria-label="Código QR de vinculación WhatsApp"
                  >
                    <rect width="22" height="21" fill="#ffffff" />
                    {QR_MATRIX.map((row, rIdx) =>
                      row.map((cell, cIdx) => {
                        const isFinderCorner =
                          (rIdx < 7 && cIdx < 7) ||
                          (rIdx < 7 && cIdx > 14) ||
                          (rIdx > 13 && cIdx < 7);
                        const active = isFinderCorner
                          ? cell === 1
                          : ((cell + (qrSeed * (rIdx + cIdx))) % 2 === 1);
                        return active ? (
                          <rect
                            key={`${rIdx}-${cIdx}`}
                            x={cIdx}
                            y={rIdx}
                            width="1"
                            height="1"
                            fill="#0f172a"
                          />
                        ) : null;
                      })
                    )}
                    {/* Center WhatsApp badge inside QR */}
                    <rect x="8.5" y="8" width="5" height="5" rx="1" fill="#25D366" />
                    <circle cx="11" cy="10.5" r="1.4" fill="#ffffff" />
                  </svg>
                </div>

                <div className="mt-2.5 flex items-center gap-3 text-xs text-slate-500">
                  <span className="tabular-nums">Actualización automática en {qrCountdown}s</span>
                  <button
                    type="button"
                    onClick={() => {
                      setQrSeed((s) => s + 1);
                      setQrCountdown(45);
                    }}
                    className="inline-flex items-center gap-1 font-semibold text-[#128C7E] hover:text-[#075E54]"
                  >
                    <RefreshCw className="h-3 w-3" />
                    Regenerar QR
                  </button>
                </div>
              </div>

              <ol className="text-xs text-slate-600 space-y-1.5 bg-[#F8FAFC] rounded-lg p-3.5 border border-[#E2E8F0] list-decimal list-inside">
                <li>Abre WhatsApp en el teléfono secundario.</li>
                <li>Toca <strong>Menú</strong> o <strong>Configuración</strong> y elige <strong>Dispositivos vinculados</strong>.</li>
                <li>Apunta la cámara a este código QR para sincronizar grupos.</li>
              </ol>

              {/* Demo helper to actually test adding a line */}
              <div className="space-y-2 pt-1 border-t border-[#E2E8F0]">
                <label className="block text-[11px] font-semibold text-slate-600">
                  Número para simular vinculación en vivo (Demo)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={customPhone}
                    onChange={(e) => setCustomPhone(e.target.value)}
                    className="flex-1 rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs font-mono text-slate-800"
                  />
                  <button
                    type="button"
                    onClick={handleSimulateLink}
                    className="px-4 py-2 rounded-lg bg-[#25D366] hover:bg-[#1FAD53] text-white text-xs font-bold whitespace-nowrap shrink-0 transition-colors"
                  >
                    Simular escaneo
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
