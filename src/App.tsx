import { Command, Moon, Sun } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { ArchitectureView } from './components/ArchitectureView';
import { CommandItem, CommandPalette, languageLabel } from './components/CommandPalette';
import { DesktopPreview, WindowTabId } from './components/DesktopPreview';
import { SourceExplorerView } from './components/SourceExplorerView';
import { initialConnections } from './data/previewMockData';
import { downloadSolutionZip } from './data/solutionCatalog';
import { AppLanguage, LanguageSwitcher, useLocale } from './i18n/LocaleContext';

type AppView = 'architecture' | 'code' | 'preview';

export default function App() {
  const { setLang, t } = useLocale();
  const [view, setView] = useState<AppView>('architecture');
  const [requestedTab, setRequestedTab] = useState<{ id: WindowTabId; nonce: number } | null>(null);
  const [selectedFilePath, setSelectedFilePath] = useState<string>(
    'src/NetWatch.Core/Services/NetworkCollectorService.cs'
  );
  const [isDark, setIsDark] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) root.classList.add('dark');
    else root.classList.remove('dark');
  }, [isDark]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((open) => !open);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const openPreviewTab = (id: WindowTabId) => {
    setRequestedTab({ id, nonce: Date.now() });
    setView('preview');
  };

  const handleOpenFile = (path: string) => {
    setSelectedFilePath(path);
    setView('code');
  };

  const handleDownloadZip = async () => {
    setIsExporting(true);
    try {
      await downloadSolutionZip();
    } finally {
      setIsExporting(false);
    }
  };

  const commands = useMemo<CommandItem[]>(() => {
    const tabEntries: Array<{ id: WindowTabId; label: string; group: string }> = [
      { id: 'network', label: t.preview.tabs.network, group: t.palette.groupModules },
      { id: 'scanner21', label: t.preview.tabs.scanner21, group: t.palette.groupModules },
      { id: 'efi_audit', label: t.preview.tabs.efi_audit, group: t.palette.groupModules },
      { id: 'thelper_dm', label: t.preview.tabs.thelper_dm, group: t.palette.groupModules },
      { id: 'winre', label: t.preview.tabs.winre, group: t.palette.groupModules },
      { id: 'winre_ci', label: t.preview.tabs.winre_ci, group: t.palette.groupModules },
      { id: 'simple_unlocker', label: t.preview.tabs.simple_unlocker, group: t.palette.groupModules },
      { id: 'autorun', label: t.preview.tabs.autorun, group: t.palette.groupModules },
      { id: 'uninstall', label: t.preview.tabs.uninstall, group: t.palette.groupModules },
      { id: 'nhelper', label: t.preview.tabs.nhelper, group: t.palette.groupModules },
      { id: 'process_hacker', label: t.preview.tabs.process_hacker, group: t.palette.groupModules },
      { id: 'unlocker', label: t.preview.tabs.unlocker, group: t.palette.groupModules },
      { id: 'cleaner', label: t.preview.tabs.cleaner, group: t.palette.groupModules },
      { id: 'explorer', label: t.preview.tabs.explorer, group: t.palette.groupModules },
      { id: 'snapshots', label: t.preview.tabs.snapshots, group: t.palette.groupModules },
      { id: 'ioc_rules', label: t.preview.tabs.ioc_rules, group: t.palette.groupModules },
      { id: 'safemode', label: t.preview.tabs.safemode, group: t.palette.groupModules },
      { id: 'timeline', label: t.preview.tabs.timeline, group: t.palette.groupModules },
      { id: 'hash_history', label: t.preview.tabs.hash_history, group: t.palette.groupModules },
      { id: 'process_graph', label: t.preview.tabs.process_graph, group: t.palette.groupModules },
      { id: 'quarantine', label: t.preview.tabs.quarantine, group: t.palette.groupModules },
      { id: 'audit_log', label: t.preview.tabs.audit_log, group: t.palette.groupModules },
      { id: 'httplog', label: t.preview.tabs.httplog, group: t.palette.groupModules },
      { id: 'minigames', label: t.preview.tabs.minigames, group: t.palette.groupModules },
    ];

    const langs: AppLanguage[] = ['uk', 'ru', 'en'];

    return [
      {
        id: 'view-arch',
        group: t.palette.groupViews,
        label: t.nav.architecture,
        onSelect: () => setView('architecture'),
      },
      {
        id: 'view-code',
        group: t.palette.groupViews,
        label: t.nav.code,
        onSelect: () => setView('code'),
      },
      {
        id: 'view-preview',
        group: t.palette.groupViews,
        label: t.nav.preview,
        onSelect: () => setView('preview'),
      },
      {
        id: 'act-scanner',
        group: t.palette.groupActions,
        label: t.palette.openScanner,
        keywords: 'scanner fix 21',
        shortcut: '21/21',
        onSelect: () => openPreviewTab('scanner21'),
      },
      {
        id: 'act-theme',
        group: t.palette.groupActions,
        label: t.palette.toggleTheme,
        keywords: 'dark light theme',
        onSelect: () => setIsDark((d) => !d),
      },
      {
        id: 'act-zip',
        group: t.palette.groupActions,
        label: t.palette.downloadSolution,
        keywords: 'download zip sln',
        onSelect: () => void handleDownloadZip(),
      },
      ...initialConnections.map((c) => ({
        id: `host-${c.id}`,
        group: 'PID / Hosts / SHA-256',
        label: `${c.processName} (PID ${c.pid}) → ${c.remoteAddress}:${c.remotePort}`,
        keywords: `${c.pid} ${c.remoteAddress} ${c.domain} ${c.sha256} ${c.executablePath}`,
        shortcut: c.isSigned ? 'Signed' : 'Unsigned',
        onSelect: () => openPreviewTab('network'),
      })),
      ...langs.map((code) => ({
        id: `lang-${code}`,
        group: t.palette.groupActions,
        label: `${t.palette.switchTo}: ${languageLabel(code)}`,
        keywords: `language ${code} uk ru en укр рус eng`,
        onSelect: () => setLang(code),
      })),
      ...tabEntries.map((entry) => ({
        id: `mod-${entry.id}`,
        group: entry.group,
        label: entry.label,
        keywords: entry.id,
        onSelect: () => openPreviewTab(entry.id),
      })),
    ];
  }, [t, setLang]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 transition-colors duration-150">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 h-16 px-6 bg-white/95 dark:bg-slate-950/95 backdrop-blur border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => setView('architecture')}
          className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-slate-50 whitespace-nowrap shrink-0"
        >
          NetWatch v4
        </button>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav className="flex items-center gap-6 text-sm font-medium">
          <button
            type="button"
            onClick={() => setView('architecture')}
            className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
              view === 'architecture'
                ? 'border-blue-600 text-slate-900 dark:text-slate-50 dark:border-sky-400'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            {t.nav.architecture}
          </button>
          <button
            type="button"
            onClick={() => setView('code')}
            className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
              view === 'code'
                ? 'border-blue-600 text-slate-900 dark:text-slate-50 dark:border-sky-400'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            {t.nav.code}
          </button>
          <button
            type="button"
            onClick={() => setView('preview')}
            className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
              view === 'preview'
                ? 'border-blue-600 text-slate-900 dark:text-slate-50 dark:border-sky-400'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            {t.nav.preview}
          </button>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={handleDownloadZip}
            disabled={isExporting}
            className="px-4 py-2 text-xs font-medium rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white transition-colors whitespace-nowrap shrink-0 disabled:opacity-60"
          >
            {isExporting ? t.nav.archiving : t.nav.downloadZip}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 min-h-0">
        {view === 'architecture' && (
          <ArchitectureView
            onOpenFile={handleOpenFile}
            onOpenPreview={() => setView('preview')}
          />
        )}
        {view === 'code' && (
          <SourceExplorerView
            selectedPath={selectedFilePath}
            onSelectPath={setSelectedFilePath}
          />
        )}
        {view === 'preview' && (
          <DesktopPreview
            requestedTab={requestedTab}
            onOpenPalette={() => setPaletteOpen(true)}
          />
        )}
      </main>

      {/* Quiet Footer with Language Switcher, Ctrl+K, and Theme Switch */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-6 py-3 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
        <span>{t.nav.footerMeta}</span>
        <div className="flex flex-wrap items-center gap-2.5">
          <LanguageSwitcher />
          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            <Command className="w-3.5 h-3.5" />
            <span>{t.nav.quickJump}</span>
            <kbd className="font-mono text-[10.5px] text-slate-400">Ctrl+K</kbd>
          </button>
          <button
            type="button"
            onClick={() => setIsDark((d) => !d)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
            aria-label="Toggle theme"
          >
            {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            <span>{isDark ? t.nav.lightTheme : t.nav.darkTheme}</span>
          </button>
        </div>
      </footer>

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        commands={commands}
      />
    </div>
  );
}
