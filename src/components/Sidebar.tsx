import React from 'react';
import {
  LayoutDashboard,
  Send,
  FileSpreadsheet,
  Smartphone,
  History,
  Settings,
  X,
  MessageSquareText,
} from 'lucide-react';
import { NavSection } from '../types/app';

interface SidebarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  connectedLinesCount: number;
  totalLinesCount: number;
  isBroadcasting: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: Array<{
  id: NavSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'dashboard', label: 'Panel General', icon: LayoutDashboard },
  { id: 'autopost', label: 'Publicador de Grupos', icon: Send },
  { id: 'directory', label: 'Buscador & Directorio Excel', icon: FileSpreadsheet },
  { id: 'lines', label: 'Números Conectados', icon: Smartphone },
  { id: 'logs', label: 'Historial & Logs', icon: History },
  { id: 'settings', label: 'Configuración', icon: Settings },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeSection,
  onSelectSection,
  connectedLinesCount,
  totalLinesCount,
  isBroadcasting,
  mobileOpen,
  onCloseMobile,
}) => {
  const sidebarBody = (
    <div className="flex h-full flex-col bg-white border-r border-[#E2E8F0]">
      {/* Brand header */}
      <div className="flex items-center justify-between px-5 py-5 border-b border-[#E2E8F0]">
        <button
          type="button"
          onClick={() => {
            onSelectSection('dashboard');
            onCloseMobile();
          }}
          className="flex items-center gap-3 text-left group focus:outline-none"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#25D366] text-white shadow-xs">
            <MessageSquareText className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="text-[15px] font-bold tracking-tight text-slate-900 leading-tight truncate">
              WA Directorio & AutoPost
            </div>
            <div className="text-xs text-slate-500 mt-0.5">por App Design</div>
          </div>
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Cerrar menú"
          className="lg:hidden p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Navegación principal">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectSection(item.id);
                onCloseMobile();
              }}
              className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors text-left ${
                isActive
                  ? 'bg-[#E7F8EE] text-[#075E54]'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon
                  className={`h-[18px] w-[18px] shrink-0 ${
                    isActive ? 'text-[#128C7E]' : 'text-slate-400'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </span>

              {item.id === 'autopost' && isBroadcasting && (
                <span className="text-[11px] font-semibold text-[#128C7E] shrink-0">
                  En curso
                </span>
              )}

              {item.id === 'lines' && (
                <span className="text-xs font-mono tabular-nums text-slate-500 shrink-0">
                  {connectedLinesCount}/{totalLinesCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer note */}
      <div className="px-5 py-4 border-t border-[#E2E8F0] text-xs text-slate-500">
        <div className="font-medium text-slate-700">App Design México</div>
        <div className="mt-0.5">Demo comercial interactiva</div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="hidden lg:block lg:w-64 lg:shrink-0 lg:fixed lg:inset-y-0 lg:left-0 z-30">
        {sidebarBody}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative w-72 max-w-[85vw] h-full shadow-xl z-10">
            {sidebarBody}
          </div>
        </div>
      )}
    </>
  );
};
