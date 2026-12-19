import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  FileSpreadsheet,
  Upload,
  Table2,
  Download,
  Send,
  Search,
  RotateCcw,
  Plus,
  Trash2,
  CheckCheck,
  Phone,
  MapPin,
  Copy,
  Check,
  X,
  ExternalLink,
} from 'lucide-react';
import { BusinessRecord, ChatMessage } from '../types/app';
import { downloadExcelTemplate, parseDirectoryFile } from '../utils/directorySearch';

interface DirectoryBotModuleProps {
  expanded?: boolean;
  excelFileName: string;
  totalDisplayedContacts: number;
  records: BusinessRecord[];
  chatMessages: ChatMessage[];
  botTyping: boolean;
  onSendChatQuery: (query: string) => void;
  onResetChat: () => void;
  onImportExcelRecords: (
    newRecords: BusinessRecord[],
    fileName: string,
    mode: 'replace' | 'merge'
  ) => void;
  onAddBusinessRecord: (record: Omit<BusinessRecord, 'id'>) => void;
  onDeleteBusinessRecord: (id: string) => void;
}

const QUICK_PROMPTS = [
  'arquitecto en centro',
  'plomero roma',
  'electricista',
  'cerrajero del valle',
  'veterinario polanco',
];

function renderFormattedWhatsAppText(text: string): React.ReactNode {
  const lines = text.split('\n');
  return lines.map((line, lineIdx) => {
    const parts = line.split(/(\*[^*]+\*|_[^_]+_)/g);
    return (
      <React.Fragment key={lineIdx}>
        {parts.map((part, idx) => {
          if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
            return (
              <strong key={idx} className="font-semibold text-slate-900">
                {part.slice(1, -1)}
              </strong>
            );
          }
          if (part.startsWith('_') && part.endsWith('_') && part.length > 2) {
            return (
              <em key={idx} className="italic text-slate-700">
                {part.slice(1, -1)}
              </em>
            );
          }
          return <React.Fragment key={idx}>{part}</React.Fragment>;
        })}
        {lineIdx < lines.length - 1 && <br />}
      </React.Fragment>
    );
  });
}

export const DirectoryBotModule: React.FC<DirectoryBotModuleProps> = ({
  expanded = false,
  excelFileName,
  totalDisplayedContacts,
  records,
  chatMessages,
  botTyping,
  onSendChatQuery,
  onResetChat,
  onImportExcelRecords,
  onAddBusinessRecord,
  onDeleteBusinessRecord,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const chatScrollRef = useRef<HTMLDivElement | null>(null);

  const [importMode, setImportMode] = useState<'merge' | 'replace'>('merge');
  const [uploadFeedback, setUploadFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  // Table drawer/toggle state
  const [showTable, setShowTable] = useState(expanded);
  const [tableSearch, setTableSearch] = useState('');
  const [tableGiroFilter, setTableGiroFilter] = useState('Todos');
  const [tableColoniaFilter, setTableColoniaFilter] = useState('Todas');
  const [showAddForm, setShowAddForm] = useState(false);

  // Add business form state
  const [newNombre, setNewNombre] = useState('');
  const [newGiro, setNewGiro] = useState('Plomero');
  const [newColonia, setNewColonia] = useState('Roma');
  const [newServicio, setNewServicio] = useState('');
  const [newTelefono, setNewTelefono] = useState('');

  // Chat input & quick test bar
  const [chatInput, setChatInput] = useState('');
  const [quickGiro, setQuickGiro] = useState('arquitecto');
  const [quickColonia, setQuickColonia] = useState('Centro');

  // In-app WhatsApp contact preview modal (avoids window.open inside iframe)
  const [selectedContact, setSelectedContact] = useState<BusinessRecord | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (expanded) setShowTable(true);
  }, [expanded]);

  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [chatMessages, botTyping]);

  const uniqueGiros = useMemo(
    () => Array.from(new Set(records.map((r) => r.giro))).sort(),
    [records]
  );

  const uniqueColonias = useMemo(
    () => Array.from(new Set(records.map((r) => r.colonia))).sort(),
    [records]
  );

  useEffect(() => {
    if (quickColonia !== 'Todas' && !uniqueColonias.includes(quickColonia)) {
      setQuickColonia(uniqueColonias[0] ?? 'Todas');
    }
    if (tableColoniaFilter !== 'Todas' && !uniqueColonias.includes(tableColoniaFilter)) {
      setTableColoniaFilter('Todas');
    }
  }, [uniqueColonias, quickColonia, tableColoniaFilter]);

  useEffect(() => {
    if (tableGiroFilter !== 'Todos' && !uniqueGiros.includes(tableGiroFilter)) {
      setTableGiroFilter('Todos');
    }
  }, [uniqueGiros, tableGiroFilter]);

  const filteredRecords = useMemo(() => {
    const q = tableSearch.toLowerCase().trim();
    return records.filter((r) => {
      if (tableGiroFilter !== 'Todos' && r.giro !== tableGiroFilter) return false;
      if (tableColoniaFilter !== 'Todas' && r.colonia !== tableColoniaFilter) return false;
      if (!q) return true;
      return (
        r.nombre.toLowerCase().includes(q) ||
        r.giro.toLowerCase().includes(q) ||
        r.colonia.toLowerCase().includes(q) ||
        r.servicio.toLowerCase().includes(q) ||
        r.telefono.toLowerCase().includes(q)
      );
    });
  }, [records, tableSearch, tableGiroFilter, tableColoniaFilter]);

  const handleExcelFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadFeedback(null);

    try {
      const parsed = await parseDirectoryFile(file);
      onImportExcelRecords(parsed, file.name, importMode);
      setUploadFeedback({
        type: 'success',
        text:
          importMode === 'replace'
            ? `Archivo "${file.name}" cargado: ${parsed.length} registros activos reemplazaron la base.`
            : `Archivo "${file.name}" integrado: se sumaron ${parsed.length} negocios al directorio.`,
      });
    } catch (err) {
      setUploadFeedback({
        type: 'error',
        text:
          err instanceof Error
            ? err.message
            : 'No se pudo procesar el archivo seleccionado.',
      });
    } finally {
      e.target.value = '';
    }
  };

  const handleChatSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = chatInput.trim();
    if (!trimmed) return;
    onSendChatQuery(trimmed);
    setChatInput('');
  };

  const handleQuickTest = () => {
    const g = quickGiro.trim();
    if (!g && quickColonia === 'Todas') return;
    const query =
      quickColonia === 'Todas'
        ? g
        : g
        ? `${g} en ${quickColonia}`
        : quickColonia;
    onSendChatQuery(query);
  };

  const handleAddRecordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNombre.trim() || !newGiro.trim() || !newColonia.trim()) return;
    const cleanPhone = newTelefono.trim() || '55 5123 4567';
    const digits = cleanPhone.replace(/\D/g, '');
    const wa = digits.length >= 10 ? (digits.startsWith('52') ? digits : `52${digits}`) : '525551234567';
    onAddBusinessRecord({
      nombre: newNombre.trim(),
      giro: newGiro.trim(),
      colonia: newColonia.trim(),
      servicio: newServicio.trim() || 'Atención directa y cotización inmediata por WhatsApp',
      telefono: cleanPhone,
      whatsapp: wa,
    });
    setNewNombre('');
    setNewServicio('');
    setNewTelefono('');
    setShowAddForm(false);
  };

  const handleCopyText = (id: string, value: string) => {
    navigator.clipboard?.writeText(value).catch(() => {});
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-[0_1px_2px_rgba(15,23,42,0.03)] flex flex-col">
      {/* Header */}
      <div className="px-5 py-4 border-b border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Módulo 2 · Bot Buscador & Directorio Excel
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Respuestas automáticas desde tu hoja de cálculo con búsqueda por giro y colonia
          </p>
        </div>
        <button
          type="button"
          onClick={() => downloadExcelTemplate(records)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#075E54] hover:text-[#128C7E] self-start sm:self-auto whitespace-nowrap"
        >
          <Download className="h-3.5 w-3.5" />
          Descargar plantilla .xlsx
        </button>
      </div>

      {/* Excel Management Strip */}
      <div className="px-5 py-4 bg-[#F8FAFC] border-b border-[#E2E8F0] space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <div className="h-10 w-10 rounded-lg bg-[#E7F8EE] border border-[#C6EED6] flex items-center justify-center shrink-0">
              <FileSpreadsheet className="h-5 w-5 text-[#075E54]" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-bold text-slate-900 truncate font-mono">
                {excelFileName}
              </div>
              <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-600 tabular-nums">
                <span>
                  <strong className="text-slate-800">
                    {totalDisplayedContacts.toLocaleString('es-MX')}
                  </strong>{' '}
                  negocios en índice ({records.length} visibles en demo)
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  <strong className="text-slate-800">{uniqueGiros.length}</strong> giros
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  <strong className="text-slate-800">{uniqueColonias.length}</strong> colonias
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.xls,.csv"
              onChange={handleExcelFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#075E54] hover:bg-[#128C7E] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <Upload className="h-3.5 w-3.5" />
              Subir / Actualizar Excel (.xlsx / .csv)
            </button>
            <button
              type="button"
              onClick={() => setShowTable((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#E2E8F0] bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <Table2 className="h-3.5 w-3.5 text-[#128C7E]" />
              {showTable ? 'Ocultar tabla' : 'Ver / Filtrar directorio'}
            </button>
          </div>
        </div>

        {/* Upload mode radio */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
          <div className="flex items-center gap-3">
            <span className="font-medium text-slate-700">Al subir Excel:</span>
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="radio"
                name="excel-import-mode"
                checked={importMode === 'merge'}
                onChange={() => setImportMode('merge')}
                className="accent-[#075E54]"
              />
              <span>Sumar a la base actual</span>
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="radio"
                name="excel-import-mode"
                checked={importMode === 'replace'}
                onChange={() => setImportMode('replace')}
                className="accent-[#075E54]"
              />
              <span>Reemplazar base</span>
            </label>
          </div>
        </div>

        {uploadFeedback && (
          <div
            className={`rounded-lg px-3 py-2 text-xs font-medium flex items-center justify-between gap-2 ${
              uploadFeedback.type === 'success'
                ? 'bg-[#E7F8EE] text-[#075E54] border border-[#C6EED6]'
                : 'bg-rose-50 text-rose-700 border border-rose-200'
            }`}
          >
            <span>{uploadFeedback.text}</span>
            <button
              type="button"
              onClick={() => setUploadFeedback(null)}
              aria-label="Cerrar aviso"
              className="p-0.5 hover:opacity-75"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Main Content: Phone Simulator + (Optional/Expanded) Directory Table */}
      <div
        className={`p-5 ${
          expanded && showTable
            ? 'grid grid-cols-1 xl:grid-cols-12 gap-6 items-start'
            : 'space-y-5'
        }`}
      >
        {/* WhatsApp Interactive Phone Simulator */}
        <div className={expanded && showTable ? 'xl:col-span-5' : 'w-full'}>
          {/* Phone bezel */}
          <div className="mx-auto max-w-[420px] rounded-[26px] border-[6px] border-slate-800 bg-slate-800 shadow-md overflow-hidden">
            {/* Phone top notch bar */}
            <div className="bg-[#054D44] px-4 pt-2 pb-1 flex items-center justify-between text-[10px] text-white/80 font-mono">
              <span>9:41</span>
              <div className="h-3 w-20 rounded-full bg-slate-900/60" />
              <span>5G · 94%</span>
            </div>

            {/* WhatsApp Chat Header */}
            <div className="bg-[#075E54] px-3.5 py-2.5 flex items-center justify-between text-white">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="h-9 w-9 rounded-full bg-[#25D366] text-white font-bold text-xs flex items-center justify-center shrink-0">
                  DMX
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-semibold leading-tight truncate">
                    Bot Directorio MX
                  </div>
                  <div className="text-[11px] text-[#BFEBD0] leading-tight mt-0.5">
                    {botTyping ? 'escribiendo...' : 'en línea · respuesta automática'}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={onResetChat}
                title="Reiniciar conversación"
                className="p-1.5 rounded-full hover:bg-white/10 transition-colors text-white/90"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>

            {/* Chat Canvas */}
            <div
              ref={chatScrollRef}
              className="wa-chat-wallpaper h-[350px] overflow-y-auto custom-scroll px-3 py-3 space-y-2.5"
            >
              <div className="flex justify-center">
                <span className="bg-white/90 text-slate-600 text-[10px] font-medium px-2.5 py-0.5 rounded-md shadow-2xs">
                  HOY
                </span>
              </div>

              {chatMessages.map((msg) => {
                const isUser = msg.sender === 'user';
                return (
                  <div
                    key={msg.id}
                    className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[88%] rounded-xl px-3 py-2 text-[12.5px] leading-relaxed shadow-[0_1px_1px_rgba(0,0,0,0.08)] ${
                        isUser
                          ? 'bg-[#DCF8C6] text-slate-900 rounded-tr-xs'
                          : 'bg-white text-slate-800 rounded-tl-xs'
                      }`}
                    >
                      <div>{renderFormattedWhatsAppText(msg.text)}</div>

                      {/* Structured business match cards inside WhatsApp bubble */}
                      {msg.matches && msg.matches.length > 0 && (
                        <div className="mt-2 space-y-2 border-t border-slate-100 pt-2">
                          {msg.matches.map((biz, idx) => (
                            <div
                              key={`${msg.id}-${biz.id}`}
                              className="rounded-lg bg-[#F8FAFC] border border-slate-200/80 px-2.5 py-2"
                            >
                              <div className="font-semibold text-slate-900 text-[12px]">
                                {idx + 1}. {biz.nombre}
                              </div>
                              <div className="text-[11px] text-slate-600 mt-0.5">
                                {biz.servicio}
                              </div>
                              <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] text-slate-600">
                                <span className="inline-flex items-center gap-1">
                                  <MapPin className="h-3 w-3 text-[#128C7E]" />
                                  Col. {biz.colonia}
                                </span>
                                <span className="inline-flex items-center gap-1 tabular-nums">
                                  <Phone className="h-3 w-3 text-[#128C7E]" />
                                  {biz.telefono}
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() => setSelectedContact(biz)}
                                className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-[#128C7E] hover:text-[#075E54] underline underline-offset-2"
                              >
                                <ExternalLink className="h-3 w-3" />
                                wa.me/{biz.whatsapp}
                              </button>
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="mt-1 flex items-center justify-end gap-1 text-[10px] text-slate-500 tabular-nums">
                        <span>{msg.timestamp}</span>
                        {isUser && <CheckCheck className="h-3.5 w-3.5 text-[#34B7F1]" />}
                      </div>
                    </div>
                  </div>
                );
              })}

              {botTyping && (
                <div className="flex justify-start">
                  <div className="bg-white rounded-xl rounded-tl-xs px-3.5 py-2.5 shadow-[0_1px_1px_rgba(0,0,0,0.08)] flex items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-slate-400 animate-bounce [animation-delay:-0.2s]" />
                    <span className="h-1.5 w-1.5 rounded-full bg-slate-400 animate-bounce [animation-delay:-0.1s]" />
                    <span className="h-1.5 w-1.5 rounded-full bg-slate-400 animate-bounce" />
                  </div>
                </div>
              )}
            </div>

            {/* Chat Input Bar */}
            <form
              onSubmit={handleChatSubmit}
              className="bg-[#F0F2F5] px-2.5 py-2 flex items-center gap-2 border-t border-slate-200"
            >
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder='Ej. "arquitecto en centro" o "plomero roma"'
                className="flex-1 rounded-full bg-white border border-slate-200 px-3.5 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#25D366]"
              />
              <button
                type="submit"
                aria-label="Enviar consulta"
                disabled={!chatInput.trim() || botTyping}
                className="h-9 w-9 rounded-full bg-[#25D366] hover:bg-[#1FAD53] text-white flex items-center justify-center shrink-0 transition-colors disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>

          {/* Quick Test Controls underneath phone */}
          <div className="mt-4 mx-auto max-w-[420px] rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 space-y-2.5">
            <div className="text-xs font-semibold text-slate-700">
              Prueba rápida del Bot Buscador
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="text"
                value={quickGiro}
                onChange={(e) => setQuickGiro(e.target.value)}
                placeholder="Giro (ej. arquitecto, plomero)"
                className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-[#128C7E]"
              />
              <select
                value={quickColonia}
                onChange={(e) => setQuickColonia(e.target.value)}
                className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-[#128C7E]"
              >
                <option value="Todas">Todas las colonias</option>
                {uniqueColonias.map((col) => (
                  <option key={col} value={col}>
                    Colonia {col}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={handleQuickTest}
              disabled={botTyping}
              className="w-full py-2 px-4 rounded-lg bg-[#128C7E] hover:bg-[#075E54] text-white text-xs font-semibold transition-colors disabled:opacity-50"
            >
              Probar respuesta del Bot
            </button>

            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <span className="text-[11px] text-slate-500 mr-0.5">Consultas rápidas:</span>
              {QUICK_PROMPTS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => onSendChatQuery(q)}
                  disabled={botTyping}
                  className="px-2 py-1 rounded bg-white border border-[#E2E8F0] hover:border-[#25D366] hover:text-[#075E54] text-[11px] font-medium text-slate-600 transition-colors"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Directory Table (visible when toggled or in expanded view) */}
        {showTable && (
          <div className={expanded ? 'xl:col-span-7 space-y-3' : 'pt-4 border-t border-[#E2E8F0] space-y-3'}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900">
                Registros en el directorio ({filteredRecords.length})
              </h3>
              <button
                type="button"
                onClick={() => setShowAddForm((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#E7F8EE] hover:bg-[#d5f3e2] text-[#075E54] text-xs font-semibold transition-colors whitespace-nowrap"
              >
                <Plus className="h-3.5 w-3.5" />
                Agregar negocio
              </button>
            </div>

            {showAddForm && (
              <form
                onSubmit={handleAddRecordSubmit}
                className="rounded-lg border border-[#C6EED6] bg-[#F2FCF5] p-3.5 space-y-2.5"
              >
                <div className="text-xs font-semibold text-[#075E54]">
                  Nuevo negocio en memoria (actualiza el bot y KPI al instante)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    required
                    value={newNombre}
                    onChange={(e) => setNewNombre(e.target.value)}
                    placeholder="Nombre del negocio *"
                    className="rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    required
                    value={newGiro}
                    onChange={(e) => setNewGiro(e.target.value)}
                    placeholder="Giro (ej. Plomero) *"
                    className="rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    required
                    value={newColonia}
                    onChange={(e) => setNewColonia(e.target.value)}
                    placeholder="Colonia (ej. Roma) *"
                    className="rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    value={newServicio}
                    onChange={(e) => setNewServicio(e.target.value)}
                    placeholder="Servicio breve"
                    className="sm:col-span-2 rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    value={newTelefono}
                    onChange={(e) => setNewTelefono(e.target.value)}
                    placeholder="Teléfono (ej. 55 4123 9900)"
                    className="rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs"
                  />
                </div>
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-3.5 py-1.5 rounded-lg bg-[#25D366] hover:bg-[#1FAD53] text-white text-xs font-semibold"
                  >
                    Guardar registro
                  </button>
                </div>
              </form>
            )}

            {/* Filters */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <div className="relative">
                <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={tableSearch}
                  onChange={(e) => setTableSearch(e.target.value)}
                  placeholder="Buscar negocio o servicio..."
                  className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] focus:bg-white pl-8 pr-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-[#128C7E]"
                />
              </div>
              <select
                value={tableGiroFilter}
                onChange={(e) => setTableGiroFilter(e.target.value)}
                className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1.5 text-xs text-slate-700"
              >
                <option value="Todos">Todos los giros</option>
                {uniqueGiros.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
              <select
                value={tableColoniaFilter}
                onChange={(e) => setTableColoniaFilter(e.target.value)}
                className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1.5 text-xs text-slate-700"
              >
                <option value="Todas">Todas las colonias</option>
                {uniqueColonias.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            {/* Data table */}
            <div className="rounded-lg border border-[#E2E8F0] overflow-hidden">
              <div className="overflow-x-auto max-h-[420px] overflow-y-auto custom-scroll">
                <table className="w-full text-left border-collapse text-xs">
                  <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] sticky top-0 z-10 text-slate-500">
                    <tr>
                      <th className="py-2.5 px-3 font-semibold">Negocio</th>
                      <th className="py-2.5 px-3 font-semibold">Giro</th>
                      <th className="py-2.5 px-3 font-semibold">Colonia</th>
                      <th className="py-2.5 px-3 font-semibold">Teléfono</th>
                      <th className="py-2.5 px-3 font-semibold text-right">Acción</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0] bg-white">
                    {filteredRecords.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-8 text-center text-slate-500">
                          No hay negocios que coincidan con los filtros actuales.
                        </td>
                      </tr>
                    ) : (
                      filteredRecords.map((biz) => (
                        <tr key={biz.id} className="hover:bg-[#F8FAFC] transition-colors">
                          <td className="py-2.5 px-3">
                            <div className="font-semibold text-slate-900">{biz.nombre}</div>
                            <div className="text-[11px] text-slate-500 line-clamp-1">
                              {biz.servicio}
                            </div>
                          </td>
                          <td className="py-2.5 px-3 text-slate-700 whitespace-nowrap">
                            {biz.giro}
                          </td>
                          <td className="py-2.5 px-3 text-slate-700 whitespace-nowrap">
                            {biz.colonia}
                          </td>
                          <td className="py-2.5 px-3 font-mono tabular-nums text-slate-700 whitespace-nowrap">
                            {biz.telefono}
                          </td>
                          <td className="py-2.5 px-3 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() =>
                                  onSendChatQuery(
                                    `${biz.giro.toLowerCase()} en ${biz.colonia.toLowerCase()}`
                                  )
                                }
                                className="text-[11px] font-semibold text-[#128C7E] hover:text-[#075E54]"
                              >
                                Probar
                              </button>
                              <button
                                type="button"
                                onClick={() => onDeleteBusinessRecord(biz.id)}
                                aria-label={`Eliminar ${biz.nombre}`}
                                className="p-1 text-slate-400 hover:text-rose-600 transition-colors"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* In-app WhatsApp Contact Link Preview Modal */}
      {selectedContact && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45">
          <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-xl max-w-md w-full overflow-hidden">
            <div className="bg-[#075E54] px-5 py-4 flex items-center justify-between text-white">
              <div>
                <div className="text-xs text-[#BFEBD0]">Enlace directo de WhatsApp</div>
                <h3 className="text-base font-bold">{selectedContact.nombre}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedContact(null)}
                aria-label="Cerrar"
                className="p-1.5 rounded-lg hover:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-5 space-y-3 text-sm">
              <div className="text-xs text-slate-500">
                {selectedContact.giro} · Colonia {selectedContact.colonia}
              </div>
              <p className="text-slate-700 leading-relaxed">{selectedContact.servicio}</p>
              <div className="rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] px-3.5 py-2.5 space-y-1.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-500">Teléfono:</span>
                  <span className="font-mono font-semibold text-slate-900 tabular-nums">
                    {selectedContact.telefono}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-500">Enlace wa.me:</span>
                  <span className="font-mono font-semibold text-[#128C7E] truncate">
                    https://wa.me/{selectedContact.whatsapp}
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() =>
                    handleCopyText(
                      selectedContact.id,
                      `https://wa.me/${selectedContact.whatsapp}`
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#25D366] hover:bg-[#1FAD53] text-white text-xs font-semibold transition-colors"
                >
                  {copiedId === selectedContact.id ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      Enlace copiado
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copiar enlace WhatsApp
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedContact(null)}
                  className="px-4 py-2 rounded-lg border border-[#E2E8F0] text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
