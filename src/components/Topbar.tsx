import React, { useState } from 'react';
import { Menu, Clock, Radio } from 'lucide-react';
import { HAROLD_AVATAR_URL } from '../data/mockData';
import { NavSection } from '../types/app';

interface TopbarProps {
  activeSection: NavSection;
  connectedLinesCount: number;
  totalLinesCount: number;
  lastBroadcastText: string;
  onOpenMobileMenu: () => void;
}

const SECTION_TITLES: Record<NavSection, string> = {
  dashboard: 'Panel General',
  autopost: 'Publicador de Grupos',
  directory: 'Buscador & Directorio Excel',
  lines: 'Números Conectados',
  logs: 'Historial & Logs',
  settings: 'Configuración',
};

export const Topbar: React.FC<TopbarProps> = ({
  activeSection,
  connectedLinesCount,
  totalLinesCount,
  lastBroadcastText,
  onOpenMobileMenu,
}) => {
  const [avatarError, setAvatarError] = useState(false);

  return (
    <header className="sticky top-0 z-20 bg-white border-b border-[#E2E8F0]">
      <div className="flex items-center justify-between gap-4 px-4 sm:px-6 h-16">
        {/* Left: mobile menu + current section + discreet MODO DEMO tag */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Abrir navegación"
            className="lg:hidden p-2 -ml-2 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors shrink-0"
          >
            <Menu className="h-5 w-5" />
          </button>

          <h1 className="text-base sm:text-lg font-bold tracking-tight text-slate-900 truncate">
            {SECTION_TITLES[activeSection]}
          </h1>

          <span className="hidden sm:inline-flex items-center px-2 py-0.5 text-[11px] font-semibold tracking-wide text-[#075E54] bg-[#E7F8EE] border border-[#BFEBD0] rounded whitespace-nowrap shrink-0">
            MODO DEMO
          </span>
        </div>

        {/* Center/Right: server status + last broadcast + user profile */}
        <div className="flex items-center gap-4 xl:gap-6 shrink-0">
          <div className="hidden md:flex items-center gap-2 text-xs text-slate-700 whitespace-nowrap">
            <Radio
              className={`h-3.5 w-3.5 shrink-0 ${
                connectedLinesCount > 0 ? 'text-[#25D366]' : 'text-amber-500'
              }`}
            />
            <span>
              Estado del Servidor:{' '}
              <strong className="font-semibold text-[#075E54]">
                {connectedLinesCount > 0 ? 'En línea' : 'En pausa'}
              </strong>{' '}
              <span className="text-slate-500 tabular-nums">
                ({connectedLinesCount}/{totalLinesCount} líneas conectadas)
              </span>
            </span>
          </div>

          <div className="hidden xl:flex items-center gap-1.5 text-xs text-slate-500 whitespace-nowrap border-l border-[#E2E8F0] pl-5">
            <Clock className="h-3.5 w-3.5 text-slate-400 shrink-0" />
            <span>Último envío: {lastBroadcastText}</span>
          </div>

          <div className="flex items-center gap-2.5 pl-3 sm:border-l border-[#E2E8F0] shrink-0">
            {!avatarError ? (
              <img
                src={HAROLD_AVATAR_URL}
                alt="Harold Anguiano"
                referrerPolicy="no-referrer"
                onError={() => setAvatarError(true)}
                className="h-8 w-8 rounded-full object-cover border border-[#E2E8F0]"
              />
            ) : (
              <div className="h-8 w-8 rounded-full bg-[#075E54] text-white text-xs font-bold flex items-center justify-center">
                HA
              </div>
            )}
            <div className="hidden sm:block leading-tight">
              <div className="text-xs font-semibold text-slate-900 whitespace-nowrap">
                Harold Anguiano
              </div>
              <div className="text-[11px] text-slate-500 whitespace-nowrap">App Design</div>
            </div>
          </div>
        </div>
      </div>

      {/* Compact mobile status strip */}
      <div className="flex md:hidden items-center justify-between gap-2 px-4 py-1.5 bg-[#F8FAFC] border-t border-[#E2E8F0] text-[11px] text-slate-600">
        <span className="flex items-center gap-1.5 truncate">
          <Radio className="h-3 w-3 text-[#25D366] shrink-0" />
          <span className="truncate">
            En línea ({connectedLinesCount}/{totalLinesCount} líneas)
          </span>
        </span>
        <span className="font-semibold text-[#075E54] shrink-0">MODO DEMO</span>
      </div>
    </header>
  );
};
