import React, { useEffect, useState } from 'react';
import { Save, RotateCcw, CheckCircle2 } from 'lucide-react';
import { AppSettings } from '../types/app';

interface SettingsViewProps {
  settings: AppSettings;
  onUpdateSettings: (next: AppSettings) => void;
  onResetDemoData: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  onUpdateSettings,
  onResetDemoData,
}) => {
  const [demoSpeedMs, setDemoSpeedMs] = useState(settings.demoSpeedMs);
  const [productionDelayLabel, setProductionDelayLabel] = useState(
    settings.productionDelayLabel
  );
  const [botWelcomeMessage, setBotWelcomeMessage] = useState(
    settings.botWelcomeMessage
  );
  const [greetingsText, setGreetingsText] = useState(
    settings.spintaxGreetings.join('\n')
  );
  const [closingsText, setClosingsText] = useState(
    settings.spintaxClosings.join('\n')
  );
  const [noticeText, setNoticeText] = useState<string | null>(null);

  useEffect(() => {
    setDemoSpeedMs(settings.demoSpeedMs);
    setProductionDelayLabel(settings.productionDelayLabel);
    setBotWelcomeMessage(settings.botWelcomeMessage);
    setGreetingsText(settings.spintaxGreetings.join('\n'));
    setClosingsText(settings.spintaxClosings.join('\n'));
  }, [settings]);

  const showTempNotice = (text: string) => {
    setNoticeText(text);
    window.setTimeout(() => setNoticeText(null), 2600);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const greetings = greetingsText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    const closings = closingsText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);

    onUpdateSettings({
      demoSpeedMs,
      productionDelayLabel: productionDelayLabel.trim() || '2 a 5 min',
      botWelcomeMessage: botWelcomeMessage.trim() || settings.botWelcomeMessage,
      spintaxGreetings: greetings.length > 0 ? greetings : settings.spintaxGreetings,
      spintaxClosings: closings.length > 0 ? closings : settings.spintaxClosings,
    });
    showTempNotice('Cambios guardados y aplicados al simulador.');
  };

  const handleResetClick = () => {
    onResetDemoData();
    showTempNotice('Demo restablecida a los valores iniciales.');
  };

  return (
    <form
      onSubmit={handleSave}
      className="bg-white rounded-xl border border-[#E2E8F0] shadow-[0_1px_2px_rgba(15,23,42,0.03)] overflow-hidden"
    >
      <div className="px-5 py-4 border-b border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Configuración de Plataforma & Anti-Spam
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Personaliza los tiempos de demostración, textos Spintax y saludo automático del bot
          </p>
        </div>

        <button
          type="button"
          onClick={handleResetClick}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E2E8F0] bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors whitespace-nowrap shrink-0"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Restablecer demo inicial
        </button>
      </div>

      <div className="p-5 space-y-6">
        {/* Speed & anti-spam */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Velocidad de simulación en vivo (Modo Demo)
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { label: 'Rápida (0.6s)', value: 600 },
                { label: 'Normal (1.2s)', value: 1200 },
                { label: 'Pausada (2.0s)', value: 2000 },
              ].map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setDemoSpeedMs(opt.value)}
                  className={`px-3 py-2 rounded-lg border text-xs font-semibold transition-colors ${
                    demoSpeedMs === opt.value
                      ? 'border-[#25D366] bg-[#E7F8EE] text-[#075E54]'
                      : 'border-[#E2E8F0] bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <p className="text-[11px] text-slate-500 mt-1.5">
              Controla qué tan rápido avanza el simulador en pantalla durante la presentación comercial.
            </p>
          </div>

          <div>
            <label
              htmlFor="prod-delay"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Intervalo anti-spam en producción
            </label>
            <input
              id="prod-delay"
              type="text"
              value={productionDelayLabel}
              onChange={(e) => setProductionDelayLabel(e.target.value)}
              className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] focus:bg-white px-3.5 py-2 text-sm text-slate-800 focus:outline-none focus:border-[#128C7E]"
            />
            <p className="text-[11px] text-slate-500 mt-1.5">
              Rango aleatorio recomendado entre publicaciones por línea (ej. 2 a 5 min).
            </p>
          </div>
        </div>

        {/* Spintax pools */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-5 border-t border-[#E2E8F0]">
          <div>
            <label
              htmlFor="spintax-greetings"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Variaciones Spintax de saludo (una por línea)
            </label>
            <textarea
              id="spintax-greetings"
              rows={5}
              value={greetingsText}
              onChange={(e) => setGreetingsText(e.target.value)}
              className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] focus:bg-white px-3.5 py-2.5 text-xs text-slate-800 leading-relaxed focus:outline-none focus:border-[#128C7E]"
            />
          </div>

          <div>
            <label
              htmlFor="spintax-closings"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Variaciones Spintax de cierre (una por línea)
            </label>
            <textarea
              id="spintax-closings"
              rows={5}
              value={closingsText}
              onChange={(e) => setClosingsText(e.target.value)}
              className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] focus:bg-white px-3.5 py-2.5 text-xs text-slate-800 leading-relaxed focus:outline-none focus:border-[#128C7E]"
            />
          </div>
        </div>

        {/* Bot welcome message */}
        <div className="pt-5 border-t border-[#E2E8F0]">
          <label
            htmlFor="bot-welcome"
            className="block text-xs font-semibold text-slate-700 mb-1.5"
          >
            Mensaje de bienvenida del Bot Buscador
          </label>
          <textarea
            id="bot-welcome"
            rows={3}
            value={botWelcomeMessage}
            onChange={(e) => setBotWelcomeMessage(e.target.value)}
            className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] focus:bg-white px-3.5 py-2.5 text-xs text-slate-800 leading-relaxed focus:outline-none focus:border-[#128C7E]"
          />
        </div>

        {/* Footer actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#E2E8F0]">
          <div className="text-xs text-[#075E54] font-medium flex items-center gap-1.5">
            {noticeText && (
              <>
                <CheckCircle2 className="h-4 w-4 text-[#25D366]" />
                <span>{noticeText}</span>
              </>
            )}
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#25D366] hover:bg-[#1FAD53] text-white text-xs font-bold transition-colors whitespace-nowrap"
          >
            <Save className="h-4 w-4" />
            Guardar configuración
          </button>
        </div>
      </div>
    </form>
  );
};
