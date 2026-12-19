import { useEffect, useMemo, useRef, useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { Topbar } from './components/Topbar';
import { KpiStrip } from './components/KpiStrip';
import { AutoPostModule } from './components/AutoPostModule';
import { DirectoryBotModule } from './components/DirectoryBotModule';
import { ConnectedLinesView } from './components/ConnectedLinesView';
import { HistoryLogsView } from './components/HistoryLogsView';
import { SettingsView } from './components/SettingsView';
import {
  BASE_EXTERNAL_CONTACTS_OFFSET,
  CAMPAIGN_TEMPLATES,
  INITIAL_DIRECTORY_RECORDS,
  INITIAL_LINES,
  INITIAL_LOGS,
  INITIAL_SETTINGS,
  SIMULATED_GROUPS,
  applySpintax,
  formatCurrentTime,
} from './data/mockData';
import {
  ActivityLog,
  AppSettings,
  BroadcastFeedItem,
  BusinessRecord,
  ChatMessage,
  GroupCategory,
  NavSection,
  WhatsAppLine,
} from './types/app';
import { searchDirectoryForBot } from './utils/directorySearch';

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Global App Settings
  const [settings, setSettings] = useState<AppSettings>(INITIAL_SETTINGS);

  // KPI & Telemetry state
  const [messagesToday, setMessagesToday] = useState<number>(1420);
  const [lastBroadcastText, setLastBroadcastText] = useState<string>('hace 3 min');

  // Module 3: Multi-line state
  const [lines, setLines] = useState<WhatsAppLine[]>(INITIAL_LINES);

  // Module 1: AutoPost Campaign Editor & Simulation state
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(CAMPAIGN_TEMPLATES[0].id);
  const [campaignMessage, setCampaignMessage] = useState<string>(CAMPAIGN_TEMPLATES[0].message);
  const [flyerUrl, setFlyerUrl] = useState<string | null>(CAMPAIGN_TEMPLATES[0].flyerUrl);
  const [flyerLabel, setFlyerLabel] = useState<string>(CAMPAIGN_TEMPLATES[0].flyerLabel);
  const [selectedCategories, setSelectedCategories] = useState<GroupCategory[]>([
    'CDMX',
    'Vecinos',
    'Clasificados',
    'Oficios',
  ]);
  const [antiSpamDelayEnabled, setAntiSpamDelayEnabled] = useState<boolean>(true);
  const [spintaxEnabled, setSpintaxEnabled] = useState<boolean>(true);

  const [broadcastStatus, setBroadcastStatus] = useState<
    'idle' | 'running' | 'paused' | 'completed'
  >('idle');
  const [processedCount, setProcessedCount] = useState<number>(0);
  const [targetGroupQueue, setTargetGroupQueue] = useState<typeof SIMULATED_GROUPS>([]);
  const [liveStatusLine, setLiveStatusLine] = useState<string>(
    'Listo para iniciar distribución automática en 214 grupos'
  );
  const [broadcastFeed, setBroadcastFeed] = useState<BroadcastFeedItem[]>([]);

  // Refs to keep interval fresh without resetting cadence
  const broadcastIndexRef = useRef<number>(0);
  const queueRef = useRef<typeof SIMULATED_GROUPS>([]);

  // Module 2: Excel Directory & Bot Chat state
  const [excelFileName, setExcelFileName] = useState<string>('directorio_negocios_2026.xlsx');
  const [directoryRecords, setDirectoryRecords] = useState<BusinessRecord[]>(
    INITIAL_DIRECTORY_RECORDS
  );
  const [externalContactsOffset, setExternalContactsOffset] = useState<number>(
    BASE_EXTERNAL_CONTACTS_OFFSET
  );
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-1',
      sender: 'bot',
      text: INITIAL_SETTINGS.botWelcomeMessage,
      timestamp: formatCurrentTime(),
    },
  ]);
  const [botTyping, setBotTyping] = useState<boolean>(false);

  // Module 5: Activity Logs
  const [logs, setLogs] = useState<ActivityLog[]>(INITIAL_LOGS);

  const appendLog = (entry: Omit<ActivityLog, 'id' | 'timestamp'>) => {
    setLogs((prev) => [
      {
        ...entry,
        id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: formatCurrentTime(),
      },
      ...prev.slice(0, 99),
    ]);
  };

  const connectedLines = useMemo(
    () => lines.filter((l) => l.status === 'Conectado'),
    [lines]
  );

  const totalDisplayedContacts = externalContactsOffset + directoryRecords.length;

  // Broadcast live simulation timer
  useEffect(() => {
    if (broadcastStatus !== 'running') return;

    const tickMs = antiSpamDelayEnabled ? settings.demoSpeedMs : 350;

    const timer = window.setInterval(() => {
      const queue = queueRef.current;
      const idx = broadcastIndexRef.current;

      if (idx >= queue.length) {
        setBroadcastStatus('completed');
        setLiveStatusLine(
          `Envío completado: ${queue.length} / ${queue.length} grupos publicados con éxito`
        );
        appendLog({
          type: 'autopost',
          title: `Campaña finalizada (${queue.length} grupos)`,
          detail: `Distribución completada en ${connectedLines.length} líneas activas sin bloqueos`,
          source: 'AutoPost Multi-Línea',
          status: 'Exitoso',
        });
        window.clearInterval(timer);
        return;
      }

      const activeLines = lines.filter((l) => l.status === 'Conectado');
      if (activeLines.length === 0) {
        setBroadcastStatus('paused');
        setLiveStatusLine('Envío pausado: no hay líneas conectadas disponibles');
        return;
      }

      const group = queue[idx];
      const assignedLine = activeLines[idx % activeLines.length];
      const variedText = applySpintax(
        campaignMessage,
        idx,
        spintaxEnabled,
        settings.spintaxGreetings,
        settings.spintaxClosings
      );
      const timeNow = formatCurrentTime();
      const currentNumber = idx + 1;

      setLiveStatusLine(
        `${assignedLine.label} → Grupo ${currentNumber}: ${group.name} [Publicando...]`
      );
      setProcessedCount(currentNumber);
      setMessagesToday((prev) => prev + 1);
      setLastBroadcastText('hace unos segundos');

      setLines((prevLines) =>
        prevLines.map((l) =>
          l.id === assignedLine.id
            ? { ...l, sentToday: l.sentToday + 1, lastActivity: 'ahora mismo' }
            : l
        )
      );

      setBroadcastFeed((prev) => [
        {
          id: `feed-${Date.now()}-${currentNumber}`,
          groupIndex: currentNumber,
          groupName: group.name,
          category: group.category,
          lineLabel: assignedLine.label,
          messagePreview: variedText,
          hasFlyer: Boolean(flyerUrl),
          timestamp: timeNow,
        },
        ...prev.slice(0, 49),
      ]);

      if (currentNumber === 1 || currentNumber % 10 === 0 || currentNumber === queue.length) {
        appendLog({
          type: 'autopost',
          title: `${assignedLine.label} publicó en ${group.name}`,
          detail: `Grupo ${currentNumber}/${queue.length} · ${group.category}${
            spintaxEnabled ? ' · Spintax activo' : ''
          }`,
          source: assignedLine.label,
          status: 'Exitoso',
        });
      }

      broadcastIndexRef.current = currentNumber;
    }, tickMs);

    return () => window.clearInterval(timer);
  }, [
    broadcastStatus,
    antiSpamDelayEnabled,
    settings.demoSpeedMs,
    settings.spintaxGreetings,
    settings.spintaxClosings,
    campaignMessage,
    spintaxEnabled,
    flyerUrl,
    lines,
    connectedLines.length,
  ]);

  // Handlers: Module 1
  const handleSelectTemplate = (templateId: string) => {
    const found = CAMPAIGN_TEMPLATES.find((t) => t.id === templateId);
    if (!found) return;
    setSelectedTemplateId(found.id);
    setCampaignMessage(found.message);
    setFlyerUrl(found.flyerUrl);
    setFlyerLabel(found.flyerLabel);
  };

  const handleToggleCategory = (category: GroupCategory) => {
    setSelectedCategories((prev) =>
      prev.includes(category) ? prev.filter((c) => c !== category) : [...prev, category]
    );
  };

  const handleStartBroadcast = () => {
    const queue = SIMULATED_GROUPS.filter((g) => selectedCategories.includes(g.category));
    if (queue.length === 0 || connectedLines.length === 0) return;

    queueRef.current = queue;
    broadcastIndexRef.current = 0;
    setTargetGroupQueue(queue);
    setProcessedCount(0);
    setBroadcastFeed([]);
    setBroadcastStatus('running');
    setLiveStatusLine(
      `${connectedLines[0].label} → Grupo 1: ${queue[0].name} [Iniciando envío...]`
    );
    appendLog({
      type: 'autopost',
      title: `Campaña iniciada en ${queue.length} grupos`,
      detail: `Reparto automático en ${connectedLines.length} líneas activas (${selectedCategories.join(', ')})`,
      source: 'AutoPost Multi-Línea',
      status: 'Exitoso',
    });
  };

  const handlePauseToggle = () => {
    if (broadcastStatus === 'running') {
      setBroadcastStatus('paused');
      setLiveStatusLine(
        `Campaña pausada en ${processedCount} / ${targetGroupQueue.length} grupos`
      );
    } else if (broadcastStatus === 'paused') {
      setBroadcastStatus('running');
    }
  };

  const handleStopBroadcast = () => {
    setBroadcastStatus('idle');
    setLiveStatusLine(
      `Envío detenido manualmente (${processedCount} grupos publicados en esta sesión)`
    );
  };

  // Handlers: Module 2
  const handleSendChatQuery = (query: string) => {
    const cleanQuery = query.trim();
    if (!cleanQuery || botTyping) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: cleanQuery,
      timestamp: formatCurrentTime(),
    };

    setChatMessages((prev) => [...prev, userMsg]);
    setBotTyping(true);

    window.setTimeout(() => {
      const result = searchDirectoryForBot(cleanQuery, directoryRecords);
      const botMsg: ChatMessage = {
        id: `bot-${Date.now()}`,
        sender: 'bot',
        text: result.replyText,
        timestamp: formatCurrentTime(),
        matches: result.matches,
        isFallback: result.isFallback,
        requestedColonia: result.detectedColonia,
        requestedGiro: result.detectedGiro,
      };
      setChatMessages((prev) => [...prev, botMsg]);
      setBotTyping(false);
      setMessagesToday((prev) => prev + 1);

      appendLog({
        type: 'bot',
        title: `Consulta: "${cleanQuery}"`,
        detail:
          result.matches.length > 0
            ? result.isFallback
              ? `${result.matches.length} opciones sugeridas en colonias cercanas`
              : `${result.matches.length} coincidencias enviadas con enlace wa.me`
            : 'Sin coincidencias exactas; se envió guía de búsqueda',
        source: 'Bot Directorio MX',
        status: result.isFallback ? 'Sugerencia' : 'Exitoso',
      });
    }, 680);
  };

  const handleResetChat = () => {
    setChatMessages([
      {
        id: `welcome-${Date.now()}`,
        sender: 'bot',
        text: settings.botWelcomeMessage,
        timestamp: formatCurrentTime(),
      },
    ]);
  };

  const handleImportExcelRecords = (
    newRecords: BusinessRecord[],
    fileName: string,
    mode: 'replace' | 'merge'
  ) => {
    setExcelFileName(fileName);
    if (mode === 'replace') {
      setDirectoryRecords(newRecords);
      setExternalContactsOffset(0);
    } else {
      setDirectoryRecords((prev) => [...newRecords, ...prev]);
    }
    appendLog({
      type: 'excel',
      title: `Excel importado: ${fileName}`,
      detail:
        mode === 'replace'
          ? `Base reemplazada con ${newRecords.length} registros activos`
          : `Se sumaron ${newRecords.length} nuevos negocios al directorio`,
      source: 'Gestor Excel',
      status: 'Actualizado',
    });
  };

  const handleAddBusinessRecord = (record: Omit<BusinessRecord, 'id'>) => {
    const newItem: BusinessRecord = {
      ...record,
      id: `manual-${Date.now()}`,
    };
    setDirectoryRecords((prev) => [newItem, ...prev]);
    appendLog({
      type: 'excel',
      title: `Negocio agregado: ${record.nombre}`,
      detail: `${record.giro} en Col. ${record.colonia} · Tel. ${record.telefono}`,
      source: 'Directorio Excel',
      status: 'Actualizado',
    });
  };

  const handleDeleteBusinessRecord = (id: string) => {
    setDirectoryRecords((prev) => prev.filter((item) => item.id !== id));
  };

  // Handlers: Module 3
  const handleToggleLineStatus = (lineId: string) => {
    setLines((prev) =>
      prev.map((l) =>
        l.id === lineId
          ? {
              ...l,
              status: l.status === 'Conectado' ? 'Pausado' : 'Conectado',
              lastActivity: 'ahora mismo',
            }
          : l
      )
    );
  };

  const handleLinkNewSimulatedLine = (phone: string) => {
    const nextNumber = lines.length + 1;
    const newLine: WhatsAppLine = {
      id: `line-${Date.now()}`,
      label: `Línea ${nextNumber}`,
      role: 'Secundaria',
      phone,
      status: 'Conectado',
      assignedGroups: 0,
      sentToday: 0,
      lastActivity: 'recién vinculada',
      battery: 96,
    };
    setLines((prev) => [...prev, newLine]);
    appendLog({
      type: 'line',
      title: `${newLine.label} vinculada por QR`,
      detail: `Número ${phone} conectado y agregado al reparto automático de grupos`,
      source: 'Monitor QR',
      status: 'Exitoso',
    });
  };

  // Handlers: Settings & Reset
  const handleResetDemoData = () => {
    setSettings(INITIAL_SETTINGS);
    setMessagesToday(1420);
    setLastBroadcastText('hace 3 min');
    setLines(INITIAL_LINES);
    setSelectedTemplateId(CAMPAIGN_TEMPLATES[0].id);
    setCampaignMessage(CAMPAIGN_TEMPLATES[0].message);
    setFlyerUrl(CAMPAIGN_TEMPLATES[0].flyerUrl);
    setFlyerLabel(CAMPAIGN_TEMPLATES[0].flyerLabel);
    setSelectedCategories(['CDMX', 'Vecinos', 'Clasificados', 'Oficios']);
    setBroadcastStatus('idle');
    setProcessedCount(0);
    setBroadcastFeed([]);
    setLiveStatusLine('Listo para iniciar distribución automática en 214 grupos');
    setExcelFileName('directorio_negocios_2026.xlsx');
    setDirectoryRecords(INITIAL_DIRECTORY_RECORDS);
    setExternalContactsOffset(BASE_EXTERNAL_CONTACTS_OFFSET);
    setLogs(INITIAL_LOGS);
    setChatMessages([
      {
        id: `welcome-reset-${Date.now()}`,
        sender: 'bot',
        text: INITIAL_SETTINGS.botWelcomeMessage,
        timestamp: formatCurrentTime(),
      },
    ]);
  };

  const autoPostSharedProps = {
    allGroups: SIMULATED_GROUPS,
    selectedCategories,
    onToggleCategory: handleToggleCategory,
    lines,
    selectedTemplateId,
    onSelectTemplate: handleSelectTemplate,
    message: campaignMessage,
    onChangeMessage: setCampaignMessage,
    flyerUrl,
    flyerLabel,
    onChangeFlyer: (url: string | null, label: string) => {
      setFlyerUrl(url);
      setFlyerLabel(label);
    },
    antiSpamDelayEnabled,
    onToggleAntiSpamDelay: () => setAntiSpamDelayEnabled((prev) => !prev),
    spintaxEnabled,
    onToggleSpintax: () => setSpintaxEnabled((prev) => !prev),
    productionDelayLabel: settings.productionDelayLabel,
    demoSpeedMs: settings.demoSpeedMs,
    spintaxGreetings: settings.spintaxGreetings,
    spintaxClosings: settings.spintaxClosings,
    broadcastStatus,
    processedCount,
    targetGroupCount: targetGroupQueue.length || SIMULATED_GROUPS.length,
    liveStatusLine,
    feed: broadcastFeed,
    onStartBroadcast: handleStartBroadcast,
    onPauseToggle: handlePauseToggle,
    onStopBroadcast: handleStopBroadcast,
  };

  const directorySharedProps = {
    excelFileName,
    totalDisplayedContacts,
    records: directoryRecords,
    chatMessages,
    botTyping,
    onSendChatQuery: handleSendChatQuery,
    onResetChat: handleResetChat,
    onImportExcelRecords: handleImportExcelRecords,
    onAddBusinessRecord: handleAddBusinessRecord,
    onDeleteBusinessRecord: handleDeleteBusinessRecord,
  };

  return (
    <div className="min-h-screen bg-[#F0F2F5] text-slate-900 flex">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        connectedLinesCount={connectedLines.length}
        totalLinesCount={lines.length}
        isBroadcasting={broadcastStatus === 'running'}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      {/* Main Content Shell */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
        <Topbar
          activeSection={activeSection}
          connectedLinesCount={connectedLines.length}
          totalLinesCount={lines.length}
          lastBroadcastText={lastBroadcastText}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        <main className="flex-1 p-4 sm:p-6 max-w-[1480px] w-full mx-auto space-y-6">
          {/* 4 KPI Cards on main dashboard & primary views */}
          {(activeSection === 'dashboard' ||
            activeSection === 'autopost' ||
            activeSection === 'directory') && (
            <KpiStrip
              totalGroups={SIMULATED_GROUPS.length}
              messagesToday={messagesToday}
              directoryContacts={totalDisplayedContacts}
              effectiveness={99.4}
            />
          )}

          {activeSection === 'dashboard' && (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
              <div className="xl:col-span-7">
                <AutoPostModule {...autoPostSharedProps} expanded={false} />
              </div>
              <div className="xl:col-span-5">
                <DirectoryBotModule {...directorySharedProps} expanded={false} />
              </div>
            </div>
          )}

          {activeSection === 'autopost' && (
            <AutoPostModule {...autoPostSharedProps} expanded={true} />
          )}

          {activeSection === 'directory' && (
            <DirectoryBotModule {...directorySharedProps} expanded={true} />
          )}

          {activeSection === 'lines' && (
            <ConnectedLinesView
              lines={lines}
              totalGroups={SIMULATED_GROUPS.length}
              onToggleLineStatus={handleToggleLineStatus}
              onLinkNewSimulatedLine={handleLinkNewSimulatedLine}
            />
          )}

          {activeSection === 'logs' && <HistoryLogsView logs={logs} />}

          {activeSection === 'settings' && (
            <SettingsView
              settings={settings}
              onUpdateSettings={setSettings}
              onResetDemoData={handleResetDemoData}
            />
          )}

          <footer className="pt-2 pb-4 text-center text-xs text-slate-400">
            WA Directorio & AutoPost · Desarrollado por App Design · Demo interactiva en navegador
          </footer>
        </main>
      </div>
    </div>
  );
}
