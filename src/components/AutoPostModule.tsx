import React, { useRef, useState } from 'react';
import {
  Play,
  Pause,
  Square,
  ImagePlus,
  Trash2,
  ShieldCheck,
  RefreshCw,
  CheckCircle2,
  Layers,
  Clock,
  Sparkles,
  Send,
} from 'lucide-react';
import { CAMPAIGN_TEMPLATES, applySpintax } from '../data/mockData';
import {
  BroadcastFeedItem,
  GroupCategory,
  SimulatedGroup,
  WhatsAppLine,
} from '../types/app';

interface AutoPostModuleProps {
  expanded?: boolean;
  allGroups: SimulatedGroup[];
  selectedCategories: GroupCategory[];
  onToggleCategory: (category: GroupCategory) => void;
  lines: WhatsAppLine[];
  selectedTemplateId: string;
  onSelectTemplate: (templateId: string) => void;
  message: string;
  onChangeMessage: (val: string) => void;
  flyerUrl: string | null;
  flyerLabel: string;
  onChangeFlyer: (url: string | null, label: string) => void;
  antiSpamDelayEnabled: boolean;
  onToggleAntiSpamDelay: () => void;
  spintaxEnabled: boolean;
  onToggleSpintax: () => void;
  productionDelayLabel: string;
  demoSpeedMs: number;
  spintaxGreetings: string[];
  spintaxClosings: string[];
  // Broadcast live state
  broadcastStatus: 'idle' | 'running' | 'paused' | 'completed';
  processedCount: number;
  targetGroupCount: number;
  liveStatusLine: string;
  feed: BroadcastFeedItem[];
  onStartBroadcast: () => void;
  onPauseToggle: () => void;
  onStopBroadcast: () => void;
}

const CATEGORIES: GroupCategory[] = ['CDMX', 'Vecinos', 'Clasificados', 'Oficios'];

export const AutoPostModule: React.FC<AutoPostModuleProps> = ({
  expanded = false,
  allGroups,
  selectedCategories,
  onToggleCategory,
  lines,
  selectedTemplateId,
  onSelectTemplate,
  message,
  onChangeMessage,
  flyerUrl,
  flyerLabel,
  onChangeFlyer,
  antiSpamDelayEnabled,
  onToggleAntiSpamDelay,
  spintaxEnabled,
  onToggleSpintax,
  productionDelayLabel,
  demoSpeedMs,
  spintaxGreetings,
  spintaxClosings,
  broadcastStatus,
  processedCount,
  targetGroupCount,
  liveStatusLine,
  feed,
  onStartBroadcast,
  onPauseToggle,
  onStopBroadcast,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [flyerImgError, setFlyerImgError] = useState(false);
  const [spintaxSampleIndex, setSpintaxSampleIndex] = useState(0);

  const connectedLines = lines.filter((l) => l.status === 'Conectado');
  const principalConnected = connectedLines.some((l) => l.role === 'Principal');
  const secondaryConnectedCount = connectedLines.filter((l) => l.role === 'Secundaria').length;

  const linesBannerText =
    connectedLines.length === 0
      ? 'Sin líneas activas · Reconecta una línea en Números Conectados'
      : principalConnected
      ? `Línea principal + ${secondaryConnectedCount} ${
          secondaryConnectedCount === 1 ? 'línea secundaria' : 'líneas secundarias'
        } activas (reparto automático)`
      : `${secondaryConnectedCount} ${
          secondaryConnectedCount === 1 ? 'línea secundaria activa' : 'líneas secundarias activas'
        } (principal pausada · reparto automático)`;

  const selectedGroups = allGroups.filter((g) => selectedCategories.includes(g.category));
  const selectedCount = selectedGroups.length;

  // Compute live distribution across connected lines
  const lineDistribution = connectedLines.map((line, idx) => {
    const base = connectedLines.length > 0 ? Math.floor(selectedCount / connectedLines.length) : 0;
    const remainder = connectedLines.length > 0 ? selectedCount % connectedLines.length : 0;
    const count = base + (idx < remainder ? 1 : 0);
    return { line, count };
  });

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setFlyerImgError(false);
        onChangeFlyer(reader.result, file.name);
      }
    };
    reader.readAsDataURL(file);
    event.target.value = '';
  };

  const progressDenominator = broadcastStatus === 'idle' ? selectedCount : targetGroupCount;
  const displayProcessed =
    broadcastStatus === 'idle' ? 0 : Math.min(processedCount, progressDenominator);
  const progressPct =
    progressDenominator > 0
      ? Math.min(100, Math.round((displayProcessed / progressDenominator) * 100))
      : 0;

  const spintaxSample = applySpintax(
    message,
    spintaxSampleIndex,
    spintaxEnabled,
    spintaxGreetings,
    spintaxClosings
  );

  const canStart =
    selectedCount > 0 && connectedLines.length > 0 && message.trim().length > 0;

  return (
    <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-[0_1px_2px_rgba(15,23,42,0.03)] flex flex-col">
      {/* Module header */}
      <div className="px-5 py-4 border-b border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Módulo 1 · Publicador Masivo en Grupos
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Envío inteligente en más de 200 grupos con reparto multi-línea y rotación Spintax
          </p>
        </div>
        <div
          className={`text-xs font-medium rounded-lg px-3 py-1.5 self-start sm:self-auto border ${
            connectedLines.length === 0
              ? 'text-amber-800 bg-amber-50 border-amber-200'
              : 'text-[#075E54] bg-[#E7F8EE] border-[#C6EED6]'
          }`}
        >
          {linesBannerText}
        </div>
      </div>

      {/* Main body */}
      <div
        className={`p-5 ${
          expanded ? 'grid grid-cols-1 xl:grid-cols-12 gap-6' : 'space-y-5'
        }`}
      >
        {/* Left column: Editor + Group Selector + Protections */}
        <div className={expanded ? 'xl:col-span-7 space-y-5' : 'space-y-5'}>
          {/* Template Selector */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold text-slate-700">
                Plantillas precargadas de campaña
              </label>
              <span className="text-xs text-slate-400">Selecciona o edita libremente</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {CAMPAIGN_TEMPLATES.map((tpl) => {
                const isSelected = selectedTemplateId === tpl.id;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => {
                      setFlyerImgError(false);
                      onSelectTemplate(tpl.id);
                    }}
                    disabled={broadcastStatus === 'running'}
                    className={`px-3 py-2.5 rounded-lg border text-left transition-colors disabled:opacity-60 ${
                      isSelected
                        ? 'border-[#25D366] bg-[#F2FCF5] text-[#075E54]'
                        : 'border-[#E2E8F0] bg-white hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <div className="text-xs font-semibold truncate">{tpl.title}</div>
                    <div className="text-[11px] text-slate-500 truncate mt-0.5">
                      {tpl.category}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Message Editor & Flyer Preview */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-7 flex flex-col">
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="campaign-message"
                  className="text-xs font-semibold text-slate-700"
                >
                  Mensaje del anuncio
                </label>
                <span className="text-[11px] text-slate-400 tabular-nums">
                  {message.length} caracteres
                </span>
              </div>
              <textarea
                id="campaign-message"
                rows={5}
                value={message}
                onChange={(e) => onChangeMessage(e.target.value)}
                disabled={broadcastStatus === 'running'}
                placeholder="Escribe el texto de tu promoción para grupos de WhatsApp..."
                className="w-full flex-1 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] focus:bg-white px-3.5 py-2.5 text-sm text-slate-800 leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#25D366]/30 focus:border-[#25D366] transition-colors resize-none disabled:opacity-70"
              />
            </div>

            {/* Flyer attachment */}
            <div className="md:col-span-5 flex flex-col">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-semibold text-slate-700">
                  Imagen adjunta (Flyer)
                </span>
                {flyerUrl && (
                  <button
                    type="button"
                    onClick={() => onChangeFlyer(null, '')}
                    disabled={broadcastStatus === 'running'}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-rose-600 hover:text-rose-700 disabled:opacity-50"
                  >
                    <Trash2 className="h-3 w-3" />
                    Quitar
                  </button>
                )}
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />

              {flyerUrl ? (
                <div className="flex-1 flex flex-col rounded-lg border border-[#E2E8F0] overflow-hidden bg-slate-50">
                  <div className="relative h-28 w-full bg-slate-100 overflow-hidden">
                    {!flyerImgError ? (
                      <img
                        src={flyerUrl}
                        alt={flyerLabel || 'Flyer de campaña'}
                        referrerPolicy="no-referrer"
                        onError={() => setFlyerImgError(true)}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="h-full w-full flex flex-col items-center justify-center text-slate-400 text-xs">
                        <ImagePlus className="h-6 w-6 mb-1" />
                        <span>Vista previa lista</span>
                      </div>
                    )}
                  </div>
                  <div className="px-2.5 py-2 bg-white border-t border-[#E2E8F0] flex items-center justify-between gap-2">
                    <span className="text-[11px] text-slate-500 truncate">{flyerLabel}</span>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={broadcastStatus === 'running'}
                      className="text-[11px] font-semibold text-[#128C7E] hover:text-[#075E54] whitespace-nowrap shrink-0 disabled:opacity-50"
                    >
                      Cambiar imagen
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={broadcastStatus === 'running'}
                  className="flex-1 min-h-[132px] rounded-lg border border-dashed border-slate-300 bg-[#F8FAFC] hover:bg-slate-50 hover:border-[#25D366] transition-colors flex flex-col items-center justify-center gap-1.5 px-3 text-center disabled:opacity-50"
                >
                  <ImagePlus className="h-5 w-5 text-slate-400" />
                  <span className="text-xs font-semibold text-slate-700">
                    Subir imagen o flyer
                  </span>
                  <span className="text-[11px] text-slate-400">JPG, PNG o WEBP</span>
                </button>
              )}
            </div>
          </div>

          {/* Target Groups Selector */}
          <div className="pt-4 border-t border-[#E2E8F0]">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
              <div className="flex items-center gap-2">
                <Layers className="h-4 w-4 text-[#128C7E]" />
                <span className="text-xs font-semibold text-slate-800">
                  Selector de grupos destino
                </span>
              </div>
              <span className="text-xs font-bold text-[#075E54] tabular-nums">
                {selectedCount} grupos seleccionados
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => {
                const count = allGroups.filter((g) => g.category === cat).length;
                const active = selectedCategories.includes(cat);
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => onToggleCategory(cat)}
                    disabled={broadcastStatus === 'running'}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 disabled:opacity-60 ${
                      active
                        ? 'bg-[#075E54] text-white border-[#075E54]'
                        : 'bg-white text-slate-600 border-[#E2E8F0] hover:bg-slate-50'
                    }`}
                  >
                    {cat}{' '}
                    <span className={`tabular-nums ${active ? 'text-[#BFEBD0]' : 'text-slate-400'}`}>
                      ({count})
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Automatic line distribution summary */}
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600 bg-[#F8FAFC] rounded-lg px-3.5 py-2.5 border border-[#E2E8F0]">
              <span className="font-semibold text-slate-700">Reparto automático:</span>
              {lineDistribution.length > 0 ? (
                lineDistribution.map(({ line, count }) => (
                  <span key={line.id} className="tabular-nums whitespace-nowrap">
                    <span className="font-medium text-slate-800">{line.label}</span>
                    {line.role === 'Principal' ? ' (Principal)' : ''}:{' '}
                    <strong className="text-[#075E54]">{count}</strong> grupos
                  </span>
                ))
              ) : (
                <span className="text-amber-700 font-medium">
                  Activa al menos una línea en Números Conectados.
                </span>
              )}
            </div>
          </div>

          {/* Anti-Spam Protections */}
          <div className="pt-4 border-t border-[#E2E8F0] space-y-2.5">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[#128C7E]" />
              <span className="text-xs font-semibold text-slate-800">
                Protecciones Anti-Spam
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex items-start justify-between gap-3 rounded-lg border border-[#E2E8F0] px-3.5 py-2.5 bg-[#F8FAFC]">
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-[#128C7E] shrink-0" />
                    <span>Pausas aleatorias: {productionDelayLabel}</span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Acelerado en demo a {(demoSpeedMs / 1000).toFixed(1)}s para verlo en vivo
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onToggleAntiSpamDelay}
                  disabled={broadcastStatus === 'running'}
                  className={`px-2.5 py-1 rounded text-[11px] font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    antiSpamDelayEnabled
                      ? 'bg-[#E7F8EE] text-[#075E54]'
                      : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  {antiSpamDelayEnabled ? 'Activo' : 'Inactivo'}
                </button>
              </div>

              <div className="flex items-start justify-between gap-3 rounded-lg border border-[#E2E8F0] px-3.5 py-2.5 bg-[#F8FAFC]">
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5 text-[#128C7E] shrink-0" />
                    <span>Rotación de textos (Spintax)</span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Varía saludo y cierre para evitar mensajes idénticos
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onToggleSpintax}
                  disabled={broadcastStatus === 'running'}
                  className={`px-2.5 py-1 rounded text-[11px] font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    spintaxEnabled
                      ? 'bg-[#E7F8EE] text-[#075E54]'
                      : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  {spintaxEnabled ? 'Activo' : 'Inactivo'}
                </button>
              </div>
            </div>

            {expanded && spintaxEnabled && (
              <div className="rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-3">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-[11px] font-semibold text-slate-600">
                    Vista previa de variación Spintax (Ejemplo #{spintaxSampleIndex + 1})
                  </span>
                  <button
                    type="button"
                    onClick={() => setSpintaxSampleIndex((prev) => prev + 1)}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#128C7E] hover:text-[#075E54]"
                  >
                    <RefreshCw className="h-3 w-3" />
                    Generar otra variación
                  </button>
                </div>
                <p className="text-xs text-slate-700 whitespace-pre-line leading-relaxed line-clamp-4">
                  {spintaxSample}
                </p>
              </div>
            )}
          </div>

          {/* Primary Action Bar */}
          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            {broadcastStatus === 'idle' || broadcastStatus === 'completed' ? (
              <button
                type="button"
                onClick={onStartBroadcast}
                disabled={!canStart}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#25D366] hover:bg-[#1FAD53] active:scale-[0.99] text-white text-sm font-bold tracking-wide shadow-xs transition-all whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Play className="h-4 w-4 fill-current" />
                INICIAR ENVÍO EN {selectedCount} GRUPOS
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onPauseToggle}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#075E54] hover:bg-[#064c44] text-white text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  {broadcastStatus === 'running' ? (
                    <>
                      <Pause className="h-4 w-4" />
                      Pausar envío
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4 fill-current" />
                      Reanudar envío
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={onStopBroadcast}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  <Square className="h-3.5 w-3.5 fill-current" />
                  Detener
                </button>
              </>
            )}

            {broadcastStatus === 'completed' && (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#075E54]">
                <CheckCircle2 className="h-4 w-4 text-[#25D366]" />
                Campaña completada sin bloqueos
              </span>
            )}
          </div>
        </div>

        {/* Right / Bottom column: Real-time simulation & feed */}
        <div
          className={`${
            expanded
              ? 'xl:col-span-5 xl:border-l xl:border-[#E2E8F0] xl:pl-6 flex flex-col'
              : 'pt-4 border-t border-[#E2E8F0]'
          }`}
        >
          {/* Progress header */}
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="text-xs font-semibold text-slate-800 tabular-nums">
              Progreso: {displayProcessed} / {progressDenominator} grupos procesados
            </span>
            <span className="text-xs font-mono font-semibold text-[#075E54] tabular-nums">
              {progressPct}%
            </span>
          </div>

          {/* Progress bar */}
          <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden border border-[#E2E8F0]">
            <div
              className="h-full bg-[#25D366] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          {/* Live status indicator */}
          <div className="mt-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] px-3.5 py-2.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Send
                className={`h-3.5 w-3.5 shrink-0 ${
                  broadcastStatus === 'running' ? 'text-[#25D366]' : 'text-slate-400'
                }`}
              />
              <span className="text-xs font-medium text-slate-700 truncate font-mono">
                {liveStatusLine}
              </span>
            </div>
            <span className="text-[11px] font-semibold text-slate-500 whitespace-nowrap shrink-0">
              {broadcastStatus === 'running'
                ? 'En vivo'
                : broadcastStatus === 'paused'
                ? 'Pausado'
                : broadcastStatus === 'completed'
                ? 'Finalizado'
                : 'En espera'}
            </span>
          </div>

          {/* Live Published Feed */}
          <div className="mt-4 flex-1 flex flex-col min-h-0">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-700">
                Actividad inmediata de publicaciones
              </span>
              <span className="text-[11px] text-slate-400 tabular-nums">
                {feed.length} {feed.length === 1 ? 'envío reciente' : 'envíos recientes'}
              </span>
            </div>

            {feed.length === 0 ? (
              <div className="rounded-lg border border-dashed border-[#E2E8F0] bg-[#F8FAFC] px-4 py-6 text-center">
                <p className="text-xs font-medium text-slate-600">
                  Presiona “INICIAR ENVÍO EN {selectedCount} GRUPOS” para ver la distribución
                  en tiempo real por línea y las variaciones Spintax.
                </p>
              </div>
            ) : (
              <div
                className={`space-y-2 overflow-y-auto custom-scroll pr-1 ${
                  expanded ? 'max-h-[430px]' : 'max-h-[230px]'
                }`}
              >
                {feed.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2.5 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="font-semibold text-slate-800 truncate">
                        <span className="text-[#075E54]">{item.lineLabel}</span>
                        <span className="mx-1.5 text-slate-300">→</span>
                        <span>
                          Grupo {item.groupIndex}: {item.groupName}
                        </span>
                      </div>
                      <span className="text-[11px] font-mono text-slate-400 tabular-nums shrink-0">
                        {item.timestamp}
                      </span>
                    </div>
                    <p className="mt-1 text-slate-600 line-clamp-2 leading-relaxed">
                      {item.messagePreview}
                    </p>
                    <div className="mt-1.5 flex items-center gap-2 text-[11px] text-slate-400">
                      <span>{item.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.hasFlyer ? 'Con flyer adjunto' : 'Solo texto'}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#128C7E] font-medium">Publicado</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
