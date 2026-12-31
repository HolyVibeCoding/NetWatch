import { SolutionFile } from './projectTypes';

export const csharpAppFiles: SolutionFile[] = [
  {
    path: 'src/NetWatch.App/NetWatch.App.csproj',
    name: 'NetWatch.App.csproj',
    folder: 'src/NetWatch.App',
    language: 'xml',
    stage: 'Stage 1',
    module: 'WPF Shell',
    summary: 'WPF проєкт на .NET 8 із CommunityToolkit.Mvvm та Microsoft.Extensions.DependencyInjection.',
    content: `<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>WinExe</OutputType>
    <TargetFramework>net8.0-windows</TargetFramework>
    <Nullable>enable</Nullable>
    <ImplicitUsings>enable</ImplicitUsings>
    <UseWPF>true</UseWPF>
    <ApplicationManifest>app.manifest</ApplicationManifest>
    <Platforms>x64;AnyCPU</Platforms>
    <RootNamespace>NetWatch.App</RootNamespace>
    <AssemblyName>NetWatch</AssemblyName>
    <IncludeNativeLibrariesForSelfExtract>true</IncludeNativeLibrariesForSelfExtract>
    <EnableCompressionInSingleFile>true</EnableCompressionInSingleFile>
  </PropertyGroup>

  <ItemGroup>
    <PackageReference Include="CommunityToolkit.Mvvm" Version="8.3.2" />
    <PackageReference Include="Microsoft.Extensions.DependencyInjection" Version="8.0.1" />
    <PackageReference Include="SQLitePCLRaw.bundle_e_sqlite3" Version="2.1.10" />
  </ItemGroup>

  <ItemGroup>
    <ProjectReference Include="..\\NetWatch.Core\\NetWatch.Core.csproj" />
  </ItemGroup>
</Project>
`,
  },
  {
    path: 'src/NetWatch.App/app.manifest',
    name: 'app.manifest',
    folder: 'src/NetWatch.App',
    language: 'xml',
    stage: 'Stage 1',
    module: 'Безпека',
    summary: 'Маніфест Windows UAC: asInvoker за замовчуванням із коментарем щодо прав адміністратора для HKLM та Unlocker.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<assembly manifestVersion="1.0" xmlns="urn:schemas-microsoft-com:asm.v1">
  <assemblyIdentity version="4.0.0.0" name="NetWatch.App"/>
  <trustInfo xmlns="urn:schemas-microsoft-com:asm.v2">
    <security>
      <requestedPrivileges xmlns="urn:schemas-microsoft-com:asm.v3">
        <!-- Замініть на requireAdministrator, якщо потрібна пряма правка HKLM, BootExecute та системних дескрипторів -->
        <requestedExecutionLevel level="asInvoker" uiAccess="false" />
      </requestedPrivileges>
    </security>
  </trustInfo>
  <compatibility xmlns="urn:schemas-microsoft-com:compatibility.v1">
    <application>
      <supportedOS Id="{8e0f7a12-bfb3-4fe8-b9a5-48fd50a15a9a}" />
    </application>
  </compatibility>
</assembly>
`,
  },
  {
    path: 'src/NetWatch.App/App.xaml',
    name: 'App.xaml',
    folder: 'src/NetWatch.App',
    language: 'xaml',
    stage: 'Stage 1',
    module: 'WPF Shell',
    summary: 'Базові ресурси стилів, палітра кольорів і типографіка для Windows 10/11.',
    content: `<Application x:Class="NetWatch.App.App"
             xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"
             xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml">
    <Application.Resources>
        <SolidColorBrush x:Key="CanvasBrush" Color="#F8FAFC"/>
        <SolidColorBrush x:Key="SurfaceBrush" Color="#FFFFFF"/>
        <SolidColorBrush x:Key="BorderBrushSubtle" Color="#E2E8F0"/>
        <SolidColorBrush x:Key="InkPrimaryBrush" Color="#0F172A"/>
        <SolidColorBrush x:Key="InkMutedBrush" Color="#475569"/>
        <SolidColorBrush x:Key="AccentBrush" Color="#2563EB"/>
        <SolidColorBrush x:Key="DangerBrush" Color="#DC2626"/>
        <SolidColorBrush x:Key="WarningBrush" Color="#D97706"/>
        <SolidColorBrush x:Key="SafeBrush" Color="#16A34A"/>

        <BooleanToVisibilityConverter x:Key="BoolToVis"/>

        <Style TargetType="Button">
            <Setter Property="Padding" Value="12,6"/>
            <Setter Property="Background" Value="#FFFFFF"/>
            <Setter Property="Foreground" Value="#0F172A"/>
            <Setter Property="BorderBrush" Value="#CBD5E1"/>
            <Setter Property="BorderThickness" Value="1"/>
            <Setter Property="Cursor" Value="Hand"/>
        </Style>

        <Style x:Key="PrimaryButton" TargetType="Button">
            <Setter Property="Padding" Value="14,6"/>
            <Setter Property="Background" Value="#2563EB"/>
            <Setter Property="Foreground" Value="#FFFFFF"/>
            <Setter Property="BorderThickness" Value="0"/>
            <Setter Property="FontWeight" Value="SemiBold"/>
            <Setter Property="Cursor" Value="Hand"/>
        </Style>

        <Style x:Key="DangerButton" TargetType="Button">
            <Setter Property="Padding" Value="14,6"/>
            <Setter Property="Background" Value="#DC2626"/>
            <Setter Property="Foreground" Value="#FFFFFF"/>
            <Setter Property="BorderThickness" Value="0"/>
            <Setter Property="FontWeight" Value="SemiBold"/>
            <Setter Property="Cursor" Value="Hand"/>
        </Style>
    </Application.Resources>
</Application>
`,
  },
  {
    path: 'src/NetWatch.App/App.xaml.cs',
    name: 'App.xaml.cs',
    folder: 'src/NetWatch.App',
    language: 'csharp',
    stage: 'Stage 1',
    module: 'WPF Shell',
    summary: 'Точка входу WPF: DI-реєстрація всіх сервісів, ініціалізація SQLite, глобальна обробка помилок.',
    content: `using System.Windows;
using System.Windows.Threading;
using Microsoft.Extensions.DependencyInjection;
using NetWatch.App.Services;
using NetWatch.App.ViewModels;
using NetWatch.App.Views;
using NetWatch.Core.Interfaces;
using NetWatch.Core.Services;
using NetWatch.Core.Services.Modules;

namespace NetWatch.App;

public partial class App : Application
{
    public IServiceProvider Services { get; private set; } = null!;

    protected override async void OnStartup(StartupEventArgs e)
    {
        base.OnStartup(e);

        DispatcherUnhandledException += OnDispatcherUnhandledException;
        AppDomain.CurrentDomain.UnhandledException += OnDomainUnhandledException;

        try
        {
            var services = new ServiceCollection();

            // Core services
            services.AddSingleton<IConnectionCollector, NetworkCollectorService>();
            services.AddSingleton<IConnectionEnricher>(_ =>
            {
                string? mmdbPath = System.IO.Path.Combine(AppContext.BaseDirectory, "Data", "GeoLite2-Country.mmdb");
                return new FilterEnricherService(maxMindMmdbPath: mmdbPath);
            });
            services.AddSingleton<IConnectionAnalyzer, ConnectionAnalyzer>();
            services.AddSingleton<IStorageService, SqliteStorageService>();
            services.AddSingleton<ISystemSafetyService, SystemSafetyService>();
            services.AddSingleton<IConfirmationService, ConfirmationDialogService>();
            services.AddSingleton<SafeModeContext>();

            // Module services
            services.AddSingleton<AutoRunService>();
            services.AddSingleton<AnvirStartupGuardService>();
            services.AddSingleton<SystemThreatScannerService>();
            services.AddSingleton<SimpleUnlockerService>();
            services.AddSingleton<SimpleUnlockerFullService>();
            services.AddSingleton<RestartManagerUnlockerService>();
            services.AddSingleton<CleanerService>();
            services.AddSingleton<ExplorerPlusService>();
            services.AddSingleton<NtfsAdsCheckerService>();
            services.AddSingleton<ProcessInspectorService>();
            services.AddSingleton<InstallSnapshotService>();
            services.AddSingleton<WinReEnvironmentService>();
            services.AddSingleton<HostsDnsAuditService>();
            services.AddSingleton<NetworkHelperService>();
            services.AddSingleton<BootloaderAuditService>();
            services.AddSingleton<RecoveryKitService>();
            services.AddSingleton<SystemRepairToolkitService>();

            // ViewModels
            services.AddSingleton<NetworkViewModel>();
            services.AddSingleton<ScannerViewModel>();
            services.AddSingleton<AutoRunViewModel>();
            services.AddSingleton<SimpleUnlockerViewModel>();
            services.AddSingleton<UninstallMonitorViewModel>();
            services.AddSingleton<UnlockerViewModel>();
            services.AddSingleton<CleanerViewModel>();
            services.AddSingleton<ExplorerCmdViewModel>();
            services.AddSingleton<ProcessInspectorViewModel>();
            services.AddSingleton<RecoveryViewModel>();
            services.AddSingleton<MiniGamesViewModel>();
            services.AddSingleton<MainViewModel>();

            // Main Window
            services.AddSingleton<MainWindow>();

            Services = services.BuildServiceProvider();

            var storage = Services.GetRequiredService<IStorageService>();
            await storage.InitializeAsync();
            await storage.LogAuditAsync("INFO", "App", "NetWatch v4 запущено.");

            var window = Services.GetRequiredService<MainWindow>();
            window.DataContext = Services.GetRequiredService<MainViewModel>();
            window.Show();
        }
        catch (Exception ex)
        {
            WriteStartupLog(ex);
            MessageBox.Show($"Помилка запуску NetWatch v4:\\n{ex.Message}\\n\\nДеталі збережено у %LocalAppData%\\\\NetWatchV4\\\\startup-error.log", "NetWatch v4", MessageBoxButton.OK, MessageBoxImage.Error);
            Shutdown(-1);
        }
    }

    private static void WriteStartupLog(Exception ex)
    {
        try
        {
            string dir = System.IO.Path.Combine(
                Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                "NetWatchV4");
            System.IO.Directory.CreateDirectory(dir);
            System.IO.File.AppendAllText(
                System.IO.Path.Combine(dir, "startup-error.log"),
                $"[{DateTimeOffset.UtcNow:O}] {ex}\\n\\n");
        }
        catch
        {
        }
    }

    private void OnDispatcherUnhandledException(object sender, DispatcherUnhandledExceptionEventArgs e)
    {
        MessageBox.Show(
            $"Непередбачена помилка інтерфейсу:\\n{e.Exception.Message}",
            "NetWatch v4 — Безпечне перехоплення",
            MessageBoxButton.OK,
            MessageBoxImage.Warning);
        e.Handled = true;
    }

    private void OnDomainUnhandledException(object sender, UnhandledExceptionEventArgs e)
    {
        if (e.ExceptionObject is Exception ex)
        {
            MessageBox.Show($"Критична помилка фонового потоку: {ex.Message}", "NetWatch v4", MessageBoxButton.OK, MessageBoxImage.Error);
        }
    }
}
`,
  },
  {
    path: 'src/NetWatch.App/Services/ConfirmationDialogService.cs',
    name: 'ConfirmationDialogService.cs',
    folder: 'src/NetWatch.App/Services',
    language: 'csharp',
    stage: 'Stage 1',
    module: 'Безпека',
    summary: 'Реалізація вікон підтвердження для Kill, видалення файлів та правок реєстру.',
    content: `using System.Windows;
using NetWatch.App.Views;
using NetWatch.Core.Interfaces;

namespace NetWatch.App.Services;

public sealed class ConfirmationDialogService : IConfirmationService
{
    public bool ConfirmDangerousAction(string title, string message, string confirmButtonText = "Підтвердити")
    {
        var dialog = new ConfirmationDialog(title, message, confirmButtonText)
        {
            Owner = Application.Current?.MainWindow
        };
        return dialog.ShowDialog() == true;
    }

    public void ShowError(string title, string message)
    {
        MessageBox.Show(message, title, MessageBoxButton.OK, MessageBoxImage.Error);
    }

    public void ShowInfo(string title, string message)
    {
        MessageBox.Show(message, title, MessageBoxButton.OK, MessageBoxImage.Information);
    }
}
`,
  },
  {
    path: 'src/NetWatch.App/ViewModels/MainViewModel.cs',
    name: 'MainViewModel.cs',
    folder: 'src/NetWatch.App/ViewModels',
    language: 'csharp',
    stage: 'Stage 1',
    module: 'WPF Shell',
    summary: 'Кореневий ViewModel головного вікна NetWatch v4 з модулями моніторингу та відновлення.',
    content: `using CommunityToolkit.Mvvm.ComponentModel;
using CommunityToolkit.Mvvm.Input;
using NetWatch.Core.Interfaces;

namespace NetWatch.App.ViewModels;

public sealed partial class SafeModeContext : ObservableObject
{
    [ObservableProperty] private bool _isEnabled = true;

    public string BadgeText => IsEnabled ? "Safe Mode: ON" : "Safe Mode: UNLOCKED";

    partial void OnIsEnabledChanged(bool value) => OnPropertyChanged(nameof(BadgeText));
}

public sealed partial class MainViewModel : ObservableObject
{
    private readonly IConfirmationService _confirm;

    public SafeModeContext SafeMode { get; }
    public NetworkViewModel Network { get; }
    public ScannerViewModel Scanner { get; }
    public AutoRunViewModel AutoRun { get; }
    public SimpleUnlockerViewModel SimpleUnlocker { get; }
    public UninstallMonitorViewModel UninstallMonitor { get; }
    public UnlockerViewModel Unlocker { get; }
    public CleanerViewModel Cleaner { get; }
    public ExplorerCmdViewModel ExplorerCmd { get; }
    public ProcessInspectorViewModel ProcessInspector { get; }
    public RecoveryViewModel Recovery { get; }
    public MiniGamesViewModel MiniGames { get; }

    [ObservableProperty] private int _selectedTabIndex;
    [ObservableProperty] private string _language = "UK";

    public string WindowTitle => "NetWatch v4 — Windows Network & Recovery Utility";

    public string TabNetwork => Language == "EN" ? "Network" : Language == "RU" ? "Сеть" : "Мережа";
    public string TabScanner => Language == "EN" ? "Scanner 21/21" : Language == "RU" ? "Сканер 21/21" : "Сканер 21/21";
    public string TabProcesses => Language == "EN" ? "Processes" : Language == "RU" ? "Процессы" : "Процеси";
    public string TabAutoRun => Language == "EN" ? "AutoRun" : Language == "RU" ? "Автозапуск" : "AutoRun / Реєстр";
    public string TabSimpleUnlocker => Language == "EN" ? "Policies & IFEO" : Language == "RU" ? "Политики / IFEO" : "Simple Unlocker";
    public string TabUnlocker => "Unlocker";
    public string TabCleaner => "Cleaner";
    public string TabExplorer => "Explorer + ADS";
    public string TabUninstall => Language == "EN" ? "Uninstall & Diff" : Language == "RU" ? "Программы / Diff" : "Uninstall & Diff";
    public string TabRecovery => Language == "EN" ? "Recovery / WinRE" : Language == "RU" ? "Восстановление" : "Відновлення / WinRE";
    public string TabGames => Language == "EN" ? "Mini-Games" : Language == "RU" ? "Мини-игры" : "Міні-ігри";

    public MainViewModel(
        IConfirmationService confirm,
        SafeModeContext safeMode,
        NetworkViewModel network,
        ScannerViewModel scanner,
        AutoRunViewModel autoRun,
        SimpleUnlockerViewModel simpleUnlocker,
        UninstallMonitorViewModel uninstallMonitor,
        UnlockerViewModel unlocker,
        CleanerViewModel cleaner,
        ExplorerCmdViewModel explorerCmd,
        ProcessInspectorViewModel processInspector,
        RecoveryViewModel recovery,
        MiniGamesViewModel miniGames)
    {
        _confirm = confirm;
        SafeMode = safeMode;
        Network = network;
        Scanner = scanner;
        AutoRun = autoRun;
        SimpleUnlocker = simpleUnlocker;
        UninstallMonitor = uninstallMonitor;
        Unlocker = unlocker;
        Cleaner = cleaner;
        ExplorerCmd = explorerCmd;
        ProcessInspector = processInspector;
        Recovery = recovery;
        MiniGames = miniGames;
    }

    partial void OnLanguageChanged(string value)
    {
        OnPropertyChanged(nameof(TabNetwork));
        OnPropertyChanged(nameof(TabScanner));
        OnPropertyChanged(nameof(TabProcesses));
        OnPropertyChanged(nameof(TabAutoRun));
        OnPropertyChanged(nameof(TabSimpleUnlocker));
        OnPropertyChanged(nameof(TabUninstall));
        OnPropertyChanged(nameof(TabRecovery));
        OnPropertyChanged(nameof(TabGames));
    }

    [RelayCommand]
    private void SetLanguage(string lang) => Language = lang;

    [RelayCommand]
    private void ToggleSafeMode()
    {
        if (SafeMode.IsEnabled)
        {
            if (_confirm.ConfirmDangerousAction(
                "Вимкнути Safe Mode",
                "Розблокування Safe Mode дозволяє завершення процесів, видалення записів автозапуску, очищення файлів та правки реєстру/BCD.",
                "Розблокувати"))
            {
                SafeMode.IsEnabled = false;
            }
        }
        else
        {
            SafeMode.IsEnabled = true;
        }
    }
}
`,
  },
  {
    path: 'src/NetWatch.App/ViewModels/NetworkViewModel.cs',
    name: 'NetworkViewModel.cs',
    folder: 'src/NetWatch.App/ViewModels',
    language: 'csharp',
    stage: 'Stage 1',
    module: 'Мережа',
    summary: 'Робочий Stage 1 ViewModel: live-опитування TCP/UDP, пошук, пауза, Allowlist, SHA-256, Kill, Open Folder, експорт CSV/JSONL, логи SQLite.',
    content: `using System.Collections.ObjectModel;
using System.Windows.Threading;
using CommunityToolkit.Mvvm.ComponentModel;
using CommunityToolkit.Mvvm.Input;
using Microsoft.Win32;
using NetWatch.Core.Interfaces;
using NetWatch.Core.Models;

namespace NetWatch.App.ViewModels;

public sealed partial class NetworkViewModel : ObservableObject
{
    private readonly IConnectionCollector _collector;
    private readonly IConnectionEnricher _enricher;
    private readonly IConnectionAnalyzer _analyzer;
    private readonly IStorageService _storage;
    private readonly ISystemSafetyService _safety;
    private readonly IConfirmationService _confirm;
    private readonly DispatcherTimer _pollTimer;

    private List<ConnectionEntry> _allConnections = [];
    private List<AllowlistEntry> _allowlist = [];
    private bool _isRefreshing;

    public ObservableCollection<ConnectionEntry> FilteredConnections { get; } = [];
    public ObservableCollection<AuditLogEntry> RecentLogs { get; } = [];

    [ObservableProperty] private ConnectionEntry? _selectedConnection;
    [ObservableProperty] private string _searchQuery = string.Empty;
    [ObservableProperty] private bool _isPaused;
    [ObservableProperty] private bool _hideLocalIps = true;
    [ObservableProperty] private bool _includeUdp = true;
    [ObservableProperty] private bool _onlySuspicious;
    [ObservableProperty] private string _statusMessage = "Ініціалізація моніторингу...";
    [ObservableProperty] private string _selectedSha256 = "Натисніть «SHA-256» для обчислення";

    public NetworkViewModel(
        IConnectionCollector collector,
        IConnectionEnricher enricher,
        IConnectionAnalyzer analyzer,
        IStorageService storage,
        ISystemSafetyService safety,
        IConfirmationService confirm)
    {
        _collector = collector;
        _enricher = enricher;
        _analyzer = analyzer;
        _storage = storage;
        _safety = safety;
        _confirm = confirm;

        _pollTimer = new DispatcherTimer { Interval = TimeSpan.FromSeconds(2.5) };
        _pollTimer.Tick += async (_, _) =>
        {
            if (!IsPaused)
                await RefreshAsync();
        };

        _ = InitializeAndStartAsync();
    }

    private async Task InitializeAndStartAsync()
    {
        await ReloadAllowlistAndLogsAsync();
        await RefreshAsync();
        _pollTimer.Start();
    }

    partial void OnSearchQueryChanged(string value) => ApplyFilter();
    partial void OnHideLocalIpsChanged(bool value) => ApplyFilter();
    partial void OnOnlySuspiciousChanged(bool value) => ApplyFilter();
    partial void OnSelectedConnectionChanged(ConnectionEntry? value)
    {
        SelectedSha256 = string.IsNullOrWhiteSpace(value?.Sha256Hash)
            ? "Натисніть «SHA-256» для обчислення"
            : value.Sha256Hash;
    }

    [RelayCommand]
    private void TogglePause()
    {
        IsPaused = !IsPaused;
        StatusMessage = IsPaused ? "Пауза активована — оновлення призупинено." : "Моніторинг відновлено.";
    }

    [RelayCommand]
    private async Task RefreshAsync()
    {
        if (_isRefreshing) return;
        _isRefreshing = true;
        try
        {
            var collected = await _collector.CollectActiveConnectionsAsync(IncludeUdp);
            if (!collected.IsSuccess || collected.Value is null)
            {
                StatusMessage = collected.ErrorMessage ?? "Помилка збору сокетів.";
                return;
            }

            var list = collected.Value.ToList();

            // Паралельне збагачення обмеженим пакетом (кеш TTL + rate limit захищають ip-api.com)
            foreach (var entry in list.Take(80))
            {
                var info = await _enricher.EnrichAsync(entry.RemoteAddress, entry.ExecutablePath);
                entry.Domain = info.Domain;
                entry.Country = info.Country;
                entry.CountryCode = info.CountryCode;
                entry.IsLocal = info.IsLocal;
                entry.IsSigned = info.IsSigned;
                entry.SignerName = info.SignerName;
            }

            _analyzer.Analyze(list, _allowlist);
            _allConnections = list;
            ApplyFilter();

            int alertCount = list.Count(c =>
                c.Flags.HasFlag(RiskFlags.TempOrAppData) ||
                c.Flags.HasFlag(RiskFlags.SuspiciousParent) ||
                c.Flags.HasFlag(RiskFlags.RarePort));

            StatusMessage = $"Оновлено: {DateTime.Now:HH:mm:ss} · Всього: {list.Count} · Підозрілих: {alertCount}";

            var suspicious = list.Where(c => c.Flags != RiskFlags.None && !c.Flags.HasFlag(RiskFlags.Allowlisted)).Take(15);
            await _storage.LogConnectionsAsync(suspicious);
        }
        catch (Exception ex)
        {
            StatusMessage = $"Помилка циклу оновлення: {ex.Message}";
            await _storage.LogAuditAsync("ERROR", "Network", ex.Message);
        }
        finally
        {
            _isRefreshing = false;
        }
    }

    private void ApplyFilter()
    {
        string q = SearchQuery.Trim().ToLowerInvariant();
        var query = _allConnections.AsEnumerable();

        if (HideLocalIps)
            query = query.Where(c => !c.IsLocal);

        if (OnlySuspicious)
            query = query.Where(c => c.Flags != RiskFlags.None && !c.Flags.HasFlag(RiskFlags.Allowlisted));

        if (!string.IsNullOrWhiteSpace(q))
        {
            query = query.Where(c =>
                c.ProcessName.Contains(q, StringComparison.OrdinalIgnoreCase) ||
                c.RemoteAddress.Contains(q, StringComparison.OrdinalIgnoreCase) ||
                c.Domain.Contains(q, StringComparison.OrdinalIgnoreCase) ||
                c.ProcessId.ToString().Contains(q));
        }

        FilteredConnections.Clear();
        foreach (var item in query.Take(500))
            FilteredConnections.Add(item);
    }

    [RelayCommand]
    private async Task ComputeSha256Async()
    {
        if (SelectedConnection is null) return;
        SelectedSha256 = "Обчислення SHA-256...";
        var res = await _safety.ComputeSha256Async(SelectedConnection.ExecutablePath);
        if (res.IsSuccess && res.Value is not null)
        {
            SelectedConnection.Sha256Hash = res.Value;
            SelectedSha256 = res.Value;
            await _storage.LogAuditAsync("INFO", "SHA-256", $"{SelectedConnection.ProcessName}: {res.Value}", SelectedConnection.ProcessId);
            await ReloadAllowlistAndLogsAsync();
        }
        else
        {
            SelectedSha256 = res.ErrorMessage ?? "Помилка";
        }
    }

    [RelayCommand]
    private async Task KillSelectedProcessAsync()
    {
        if (SelectedConnection is null) return;
        var target = SelectedConnection;

        bool confirmed = _confirm.ConfirmDangerousAction(
            "Завершення процесу",
            $"Ви дійсно хочете примусово завершити процес {target.ProcessName} (PID: {target.ProcessId}) та його дочірні процеси?",
            "Завершити процес");

        if (!confirmed) return;

        var res = _safety.KillProcessTree(target.ProcessId);
        if (res.IsSuccess)
        {
            await _storage.LogAuditAsync("WARN", "Kill", $"Завершено {target.ProcessName} (PID {target.ProcessId})", target.ProcessId, target.RemoteAddress);
            await ReloadAllowlistAndLogsAsync();
            await RefreshAsync();
        }
        else
        {
            _confirm.ShowError("Не вдалося завершити процес", res.ErrorMessage ?? "Невідома помилка");
            await _storage.LogAuditAsync("ERROR", "Kill", res.ErrorMessage ?? "Помилка", target.ProcessId);
            await ReloadAllowlistAndLogsAsync();
        }
    }

    [RelayCommand]
    private void OpenSelectedFolder()
    {
        if (SelectedConnection is null) return;
        var res = _safety.OpenContainingFolder(SelectedConnection.ExecutablePath);
        if (!res.IsSuccess)
            _confirm.ShowError("Відкриття папки", res.ErrorMessage ?? "Не вдалося відкрити папку.");
    }

    [RelayCommand]
    private async Task AddToAllowlistAsync()
    {
        if (SelectedConnection is null) return;
        await _storage.AddAllowlistAsync(
            SelectedConnection.ProcessName,
            SelectedConnection.ExecutablePath,
            SelectedConnection.RemoteAddress,
            "Додано користувачем вручну");
        await _storage.LogAuditAsync("INFO", "Allowlist", $"Додано {SelectedConnection.ProcessName}", SelectedConnection.ProcessId, SelectedConnection.RemoteAddress);
        await ReloadAllowlistAndLogsAsync();
        _analyzer.ResetBaseline();
        await RefreshAsync();
    }

    [RelayCommand]
    private async Task ExportCsvAsync()
    {
        var dlg = new SaveFileDialog { Filter = "CSV файли (*.csv)|*.csv", FileName = $"netwatch_{DateTime.Now:yyyyMMdd_HHmm}.csv" };
        if (dlg.ShowDialog() != true) return;
        await _storage.ExportCsvAsync(dlg.FileName, FilteredConnections);
        await _storage.LogAuditAsync("INFO", "Export", $"Експортовано CSV: {dlg.FileName}");
        await ReloadAllowlistAndLogsAsync();
    }

    [RelayCommand]
    private async Task ExportJsonlAsync()
    {
        var dlg = new SaveFileDialog { Filter = "JSON Lines (*.jsonl)|*.jsonl", FileName = $"netwatch_{DateTime.Now:yyyyMMdd_HHmm}.jsonl" };
        if (dlg.ShowDialog() != true) return;
        await _storage.ExportJsonlAsync(dlg.FileName, FilteredConnections);
        await _storage.LogAuditAsync("INFO", "Export", $"Експортовано JSONL: {dlg.FileName}");
        await ReloadAllowlistAndLogsAsync();
    }

    private async Task ReloadAllowlistAndLogsAsync()
    {
        try
        {
            _allowlist = (await _storage.GetAllowlistAsync()).ToList();
            var logs = await _storage.GetRecentLogsAsync(80);
            RecentLogs.Clear();
            foreach (var l in logs) RecentLogs.Add(l);
        }
        catch { }
    }
}
`,
  },
  {
    path: 'src/NetWatch.App/ViewModels/ModuleViewModels.cs',
    name: 'ModuleViewModels.cs',
    folder: 'src/NetWatch.App/ViewModels',
    language: 'csharp',
    stage: 'Stage 2',
    module: 'Модулі v4',
    summary: 'Каркасні ViewModel для модулів Stage 2/3: AutoRun, Uninstall & Monitor, Unlocker, Cleaner, Explorer + CMD, HTTP-лог.',
    content: `using System.Collections.ObjectModel;
using System.Diagnostics;
using System.IO;
using CommunityToolkit.Mvvm.ComponentModel;
using CommunityToolkit.Mvvm.Input;
using Microsoft.Win32;
using NetWatch.Core.Interfaces;
using NetWatch.Core.Models;
using NetWatch.Core.Services.Modules;

namespace NetWatch.App.ViewModels;

public sealed partial class ScannerViewModel : ObservableObject
{
    private readonly SystemThreatScannerService _scanner;
    private readonly IConfirmationService _confirm;
    private readonly SafeModeContext _safeMode;

    public ObservableCollection<ScanStepResult> Steps { get; } = [];
    [ObservableProperty] private string _status = "Натисніть «Запустити сканер 21/21» для повної діагностики.";
    [ObservableProperty] private bool _isBusy;

    public ScannerViewModel(SystemThreatScannerService scanner, IConfirmationService confirm, SafeModeContext safeMode)
    {
        _scanner = scanner;
        _confirm = confirm;
        _safeMode = safeMode;
    }

    [RelayCommand]
    private async Task RunScanAsync()
    {
        if (IsBusy) return;
        IsBusy = true;
        Steps.Clear();
        Status = "Виконується діагностика 21/21...";
        try
        {
            await foreach (var step in _scanner.RunFullDiagnosticAsync())
            {
                Steps.Add(step);
                Status = $"Крок {step.StepNumber}/{step.TotalSteps}: {step.Title}";
            }
            int alerts = Steps.Count(s => s.Status is "ALERT" or "WARN");
            Status = $"Завершено: {Steps.Count}/21 · Потребують уваги: {alerts}";
        }
        catch (Exception ex)
        {
            Status = $"Помилка сканера: {ex.Message}";
        }
        finally { IsBusy = false; }
    }

    [RelayCommand]
    private void FixAll()
    {
        if (_safeMode.IsEnabled)
        {
            _confirm.ShowInfo("Safe Mode активний", "Розблокуйте Safe Mode у верхній панелі, щоб застосувати виправлення.");
            return;
        }
        if (!_confirm.ConfirmDangerousAction("Виправити знайдені проблеми",
            "Буде створено резервну копію BCD, очищено IFEO-перехоплення для taskmgr/regedit/cmd та перевірено SFC. Продовжити?", "Виправити"))
            return;

        string backupDir = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "NetWatchV4", "Backups");
        var res = _scanner.FixAllDetectedIssues(backupDir);
        Status = res.IsSuccess
            ? $"Виконано: {string.Join(" | ", res.Value ?? [])}"
            : res.ErrorMessage ?? "Помилка виправлення.";
    }
}

public sealed partial class AutoRunViewModel : ObservableObject
{
    private readonly AutoRunService _autoRun;
    private readonly AnvirStartupGuardService _anvir;
    private readonly IConfirmationService _confirm;
    private readonly SafeModeContext _safeMode;
    private List<AutoRunEntry> _all = [];

    public ObservableCollection<AutoRunEntry> Entries { get; } = [];
    [ObservableProperty] private AutoRunEntry? _selectedEntry;
    [ObservableProperty] private string _searchQuery = string.Empty;
    [ObservableProperty] private bool _onlySuspicious;
    [ObservableProperty] private string _status = "Готово до сканування автозавантаження та служб.";

    public AutoRunViewModel(AutoRunService autoRun, AnvirStartupGuardService anvir, IConfirmationService confirm, SafeModeContext safeMode)
    {
        _autoRun = autoRun;
        _anvir = anvir;
        _confirm = confirm;
        _safeMode = safeMode;
        _ = ScanAsync();
    }

    partial void OnSearchQueryChanged(string value) => ApplyFilter();
    partial void OnOnlySuspiciousChanged(bool value) => ApplyFilter();

    [RelayCommand]
    private async Task ScanAsync()
    {
        Status = "Сканування реєстру та служб...";
        var res = await Task.Run(() => _autoRun.ScanAll());
        if (res.IsSuccess && res.Value is not null)
        {
            _all = res.Value.ToList();
            ApplyFilter();
            Status = $"Знайдено записів автозапуску: {_all.Count}";
        }
        else
        {
            Status = res.ErrorMessage ?? "Помилка сканування.";
        }
    }

    [RelayCommand]
    private void TrimMemory()
    {
        var res = _anvir.TrimIdleProcessMemory();
        Status = res.IsSuccess ? $"Оптимізовано RAM у {res.Value} процесів." : res.ErrorMessage ?? "Помилка RAM.";
    }

    [RelayCommand]
    private async Task DeleteSelectedAsync()
    {
        if (SelectedEntry is null) return;
        if (_safeMode.IsEnabled)
        {
            _confirm.ShowInfo("Safe Mode активний", "Розблокуйте Safe Mode, щоб видаляти записи реєстру.");
            return;
        }
        if (SelectedEntry.SourceType == "Service")
        {
            _confirm.ShowInfo("Служба Windows", "Видалення значень реєстру підтримується лише для ключів Run / Winlogon / AppInit.");
            return;
        }
        if (!_confirm.ConfirmDangerousAction("Видалити запис автозапуску",
            $"Видалити значення «{SelectedEntry.EntryName}» з {SelectedEntry.RegistryPath}?", "Видалити"))
            return;

        int sep = SelectedEntry.RegistryPath.IndexOf('\\\\');
        if (sep <= 0) return;
        string hiveStr = SelectedEntry.RegistryPath[..sep];
        string subKey = SelectedEntry.RegistryPath[(sep + 1)..];
        var hive = hiveStr.Contains("CurrentUser", StringComparison.OrdinalIgnoreCase)
            ? RegistryHive.CurrentUser
            : RegistryHive.LocalMachine;

        var res = _autoRun.DeleteRegistryValue(hive, subKey, SelectedEntry.EntryName);
        Status = res.IsSuccess ? $"Видалено {SelectedEntry.EntryName}" : res.ErrorMessage ?? "Помилка.";
        if (res.IsSuccess) await ScanAsync();
    }

    private void ApplyFilter()
    {
        var q = SearchQuery.Trim();
        var items = _all.AsEnumerable();
        if (OnlySuspicious)
            items = items.Where(e => e.RiskLevel != "Безпечно" || ServicesTasksAuditorService.IsTempOrAppData(e.Command));
        if (!string.IsNullOrWhiteSpace(q))
            items = items.Where(e => e.EntryName.Contains(q, StringComparison.OrdinalIgnoreCase) || e.Command.Contains(q, StringComparison.OrdinalIgnoreCase));

        Entries.Clear();
        foreach (var item in items) Entries.Add(item);
    }
}

public sealed partial class SimpleUnlockerViewModel : ObservableObject
{
    private readonly SimpleUnlockerService _simple;
    private readonly SimpleUnlockerFullService _full;
    private readonly IConfirmationService _confirm;
    private readonly SafeModeContext _safeMode;

    public ObservableCollection<PolicyStatusItem> Policies { get; } = [];
    public ObservableCollection<IfeoEntry> IfeoEntries { get; } = [];
    [ObservableProperty] private PolicyStatusItem? _selectedPolicy;
    [ObservableProperty] private IfeoEntry? _selectedIfeo;
    [ObservableProperty] private string _status = "Перевірте системні політики та перехоплення IFEO.";

    public SimpleUnlockerViewModel(SimpleUnlockerService simple, SimpleUnlockerFullService full, IConfirmationService confirm, SafeModeContext safeMode)
    {
        _simple = simple;
        _full = full;
        _confirm = confirm;
        _safeMode = safeMode;
        Refresh();
    }

    [RelayCommand]
    private void Refresh()
    {
        Policies.Clear();
        foreach (var p in _simple.CheckSystemRestrictions()) Policies.Add(p);

        IfeoEntries.Clear();
        foreach (var i in _full.ScanIfeoHijacks()) IfeoEntries.Add(i);

        Status = $"Політик: {Policies.Count} (обмежено: {Policies.Count(x => x.IsRestricted)}) · IFEO: {IfeoEntries.Count}";
    }

    [RelayCommand]
    private void UnlockSelectedPolicy()
    {
        if (SelectedPolicy is null) return;
        if (_safeMode.IsEnabled) { _confirm.ShowInfo("Safe Mode активний", "Вимкніть Safe Mode для зміни політик реєстру."); return; }
        if (!_confirm.ConfirmDangerousAction("Відновити політику", $"Скинути обмеження «{SelectedPolicy.Title}» ({SelectedPolicy.ValueName})?", "Відновити"))
            return;

        int sep = SelectedPolicy.RegistryPath.IndexOf('\\\\');
        if (sep <= 0) return;
        var hive = SelectedPolicy.RegistryPath[..sep].Contains("CurrentUser", StringComparison.OrdinalIgnoreCase)
            ? RegistryHive.CurrentUser : RegistryHive.LocalMachine;
        string subKey = SelectedPolicy.RegistryPath[(sep + 1)..];

        SafeResult<bool> res = SelectedPolicy.Id switch
        {
            "winlogon_shell" => _simple.RestoreDefaultString(hive, subKey, SelectedPolicy.ValueName, "explorer.exe"),
            "winlogon_userinit" => _simple.RestoreDefaultString(hive, subKey, SelectedPolicy.ValueName, @"C:\\Windows\\system32\\userinit.exe,"),
            _ => _simple.ResetDwordPolicy(hive, subKey, SelectedPolicy.ValueName)
        };
        Status = res.IsSuccess ? $"Політику «{SelectedPolicy.Title}» відновлено." : res.ErrorMessage ?? "Помилка.";
        Refresh();
    }

    [RelayCommand]
    private void RemoveIfeo()
    {
        if (SelectedIfeo is null) return;
        if (_safeMode.IsEnabled) { _confirm.ShowInfo("Safe Mode активний", "Вимкніть Safe Mode для видалення IFEO."); return; }
        if (!_confirm.ConfirmDangerousAction("Видалити IFEO Debugger", $"Видалити перехоплювач {SelectedIfeo.TargetExecutable}?", "Видалити"))
            return;

        var res = _full.RemoveIfeoDebugger(SelectedIfeo.TargetExecutable);
        Status = res.IsSuccess ? $"Видалено IFEO для {SelectedIfeo.TargetExecutable}" : res.ErrorMessage ?? "Помилка.";
        Refresh();
    }

    [RelayCommand]
    private void RebuildIcons()
    {
        var res = _full.RebuildIconCache();
        Status = res.IsSuccess ? "Кеш іконок Explorer очищено." : res.ErrorMessage ?? "Помилка.";
    }
}

public sealed partial class UninstallMonitorViewModel : ObservableObject
{
    private readonly InstallSnapshotService _snapshots;
    private SystemSnapshot? _before;
    private SystemSnapshot? _after;

    public ObservableCollection<InstalledProgramEntry> Programs { get; } = [];
    public ObservableCollection<string> DiffLines { get; } = [];
    [ObservableProperty] private string _status = "Натисніть «Оновити програми» або зробіть знімок До / Після.";

    public UninstallMonitorViewModel(InstallSnapshotService snapshots)
    {
        _snapshots = snapshots;
        _ = LoadProgramsAsync();
    }

    [RelayCommand]
    private async Task LoadProgramsAsync()
    {
        var list = await Task.Run(ReadInstalledPrograms);
        Programs.Clear();
        foreach (var p in list) Programs.Add(p);
        Status = $"Знайдено встановлених програм: {Programs.Count}";
    }

    [RelayCommand]
    private async Task CaptureBeforeAsync()
    {
        Status = "Створення знімка ДО...";
        var folders = GetWatchFolders();
        _before = await Task.Run(() => _snapshots.CaptureSnapshot(folders));
        Status = $"Знімок ДО збережено ({_before.FilePaths.Count} файлів, {_before.RegistryValues.Count} ключів).";
    }

    [RelayCommand]
    private async Task CaptureAfterAsync()
    {
        Status = "Створення знімка ПІСЛЯ...";
        var folders = GetWatchFolders();
        _after = await Task.Run(() => _snapshots.CaptureSnapshot(folders));
        Status = $"Знімок ПІСЛЯ збережено ({_after.FilePaths.Count} файлів, {_after.RegistryValues.Count} ключів).";
    }

    [RelayCommand]
    private void CompareDiff()
    {
        if (_before is null || _after is null)
        {
            Status = "Спочатку зробіть обидва знімки: ДО та ПІСЛЯ.";
            return;
        }
        var diff = _snapshots.Compare(_before, _after);
        DiffLines.Clear();
        foreach (var f in diff.AddedFiles.Take(200)) DiffLines.Add($"[+ ФАЙЛ] {f}");
        foreach (var f in diff.RemovedFiles.Take(200)) DiffLines.Add($"[- ФАЙЛ] {f}");
        foreach (var r in diff.AddedRegistryKeys) DiffLines.Add($"[+ РЕЄСТР] {r}");
        foreach (var r in diff.ModifiedRegistryKeys) DiffLines.Add($"[~ РЕЄСТР] {r}");
        if (DiffLines.Count == 0) DiffLines.Add("Змін між знімками не виявлено.");
        Status = $"Diff: +{diff.AddedFiles.Count} / -{diff.RemovedFiles.Count} файлів, +{diff.AddedRegistryKeys.Count} реєстр.";
    }

    private static string[] GetWatchFolders() =>
    [
        Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles),
        Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData)
    ];

    private static List<InstalledProgramEntry> ReadInstalledPrograms()
    {
        var list = new List<InstalledProgramEntry>();
        void ReadHive(RegistryHive hive, string path)
        {
            try
            {
                using var baseKey = RegistryKey.OpenBaseKey(hive, RegistryView.Registry64);
                using var root = baseKey.OpenSubKey(path, false);
                if (root is null) return;
                foreach (var name in root.GetSubKeyNames())
                {
                    using var sub = root.OpenSubKey(name, false);
                    string? disp = sub?.GetValue("DisplayName")?.ToString();
                    if (string.IsNullOrWhiteSpace(disp)) continue;
                    long.TryParse(sub?.GetValue("EstimatedSize")?.ToString(), out long kb);
                    list.Add(new InstalledProgramEntry(
                        disp,
                        sub?.GetValue("Publisher")?.ToString() ?? "—",
                        sub?.GetValue("DisplayVersion")?.ToString() ?? "—",
                        sub?.GetValue("InstallLocation")?.ToString() ?? string.Empty,
                        sub?.GetValue("UninstallString")?.ToString() ?? string.Empty,
                        kb,
                        $@"{hive}\\{path}\\{name}"));
                }
            }
            catch { }
        }
        ReadHive(RegistryHive.LocalMachine, @"SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall");
        ReadHive(RegistryHive.CurrentUser, @"SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall");
        return list.OrderBy(x => x.DisplayName).ToList();
    }
}

public sealed partial class UnlockerViewModel : ObservableObject
{
    private readonly RestartManagerUnlockerService _unlocker;
    private readonly ISystemSafetyService _safety;
    private readonly IConfirmationService _confirm;
    private readonly SafeModeContext _safeMode;

    public ObservableCollection<LockingProcessInfo> LockingProcesses { get; } = [];
    [ObservableProperty] private string _targetFilePath = string.Empty;
    [ObservableProperty] private LockingProcessInfo? _selectedProcess;
    [ObservableProperty] private string _status = "Оберіть файл для пошуку процесів, що його блокують.";

    public UnlockerViewModel(RestartManagerUnlockerService unlocker, ISystemSafetyService safety, IConfirmationService confirm, SafeModeContext safeMode)
    {
        _unlocker = unlocker;
        _safety = safety;
        _confirm = confirm;
        _safeMode = safeMode;
    }

    [RelayCommand]
    private void BrowseFile()
    {
        var dlg = new OpenFileDialog();
        if (dlg.ShowDialog() == true) TargetFilePath = dlg.FileName;
    }

    [RelayCommand]
    private void FindLocks()
    {
        var res = _unlocker.FindLockingProcesses(TargetFilePath);
        LockingProcesses.Clear();
        if (res.IsSuccess && res.Value is not null)
        {
            foreach (var p in res.Value) LockingProcesses.Add(p);
            Status = LockingProcesses.Count == 0
                ? "Блокуючих процесів не знайдено."
                : $"Знайдено блокуючих процесів: {LockingProcesses.Count}";
        }
        else
        {
            Status = res.ErrorMessage ?? "Помилка пошуку.";
        }
    }

    [RelayCommand]
    private void KillSelected()
    {
        if (SelectedProcess is null) return;
        if (_safeMode.IsEnabled) { _confirm.ShowInfo("Safe Mode активний", "Вимкніть Safe Mode перед завершенням процесу."); return; }
        if (!_confirm.ConfirmDangerousAction("Kill блокуючий процес",
            $"Завершити {SelectedProcess.ProcessName} (PID {SelectedProcess.ProcessId})?", "Завершити")) return;

        var res = _safety.KillProcessTree(SelectedProcess.ProcessId);
        Status = res.IsSuccess ? $"Процес PID {SelectedProcess.ProcessId} завершено." : res.ErrorMessage ?? "Помилка.";
        FindLocks();
    }

    [RelayCommand]
    private void ScheduleDelete()
    {
        if (string.IsNullOrWhiteSpace(TargetFilePath)) return;
        if (_safeMode.IsEnabled) { _confirm.ShowInfo("Safe Mode активний", "Вимкніть Safe Mode перед плануванням видалення."); return; }
        if (!_confirm.ConfirmDangerousAction("Видалити при перезавантаженні",
            $"Запланувати видалення файлу «{TargetFilePath}» через MoveFileEx?", "Запланувати")) return;

        var res = _safety.ScheduleDeleteOnReboot(TargetFilePath);
        Status = res.IsSuccess ? "Видалення заплановано до наступного перезавантаження." : res.ErrorMessage ?? "Помилка.";
    }
}

public sealed partial class CleanerTargetItem : ObservableObject
{
    public CleanerTarget Model { get; }
    public string Id => Model.Id;
    public string Category => Model.Category;
    public string DirectoryPath => Model.DirectoryPath;
    public long SizeBytes => Model.SizeBytes;
    public int FileCount => Model.FileCount;
    public bool IsAllowlisted => Model.IsAllowlisted;
    public string Note => Model.Note;

    [ObservableProperty] private bool _isSelected;

    public CleanerTargetItem(CleanerTarget model)
    {
        Model = model;
        _isSelected = model.IsSelected;
    }

    public CleanerTarget ToModel() => Model with { IsSelected = IsSelected };
}

public sealed partial class CleanerViewModel : ObservableObject
{
    private readonly CleanerService _cleaner;
    private readonly IConfirmationService _confirm;
    private readonly SafeModeContext _safeMode;

    public ObservableCollection<CleanerTargetItem> Targets { get; } = [];
    [ObservableProperty] private string _status = "Натисніть «Сканувати», щоб оцінити обсяг тимчасових файлів.";

    public CleanerViewModel(CleanerService cleaner, IConfirmationService confirm, SafeModeContext safeMode)
    {
        _cleaner = cleaner;
        _confirm = confirm;
        _safeMode = safeMode;
    }

    [RelayCommand]
    private async Task ScanAsync()
    {
        Status = "Підрахунок тимчасових файлів...";
        var res = await _cleaner.ScanAsync(new HashSet<string>(StringComparer.OrdinalIgnoreCase));
        Targets.Clear();
        foreach (var t in res) Targets.Add(new CleanerTargetItem(t));
        long totalMb = res.Sum(x => x.SizeBytes) / (1024 * 1024);
        Status = $"Знайдено категорій: {Targets.Count} · Загальний розмір: {totalMb} МБ";
    }

    [RelayCommand]
    private async Task CleanSelectedAsync()
    {
        if (_safeMode.IsEnabled) { _confirm.ShowInfo("Safe Mode активний", "Вимкніть Safe Mode перед видаленням файлів."); return; }
        if (!_confirm.ConfirmDangerousAction("Очистити тимчасові файли",
            "Видалити файли у вибраних категоріях (крім заблокованих і Allowlist)?", "Очистити")) return;

        var res = await _cleaner.CleanSelectedAsync(Targets.Select(x => x.ToModel()).ToList());
        Status = res.IsSuccess
            ? $"Очищено {(res.Value / (1024.0 * 1024.0)):F2} МБ."
            : res.ErrorMessage ?? "Помилка очищення.";
        await ScanAsync();
    }
}

public sealed partial class ExplorerCmdViewModel : ObservableObject
{
    private readonly ExplorerPlusService _explorer;
    private readonly NtfsAdsCheckerService _ads;
    private readonly IConfirmationService _confirm;
    private readonly SafeModeContext _safeMode;

    public ObservableCollection<ExplorerItem> Items { get; } = [];
    [ObservableProperty] private string _currentDirectory = Environment.GetFolderPath(Environment.SpecialFolder.UserProfile);
    [ObservableProperty] private ExplorerItem? _selectedItem;
    [ObservableProperty] private string _inspectorOutput = "Оберіть файл для обчислення MD5/SHA-1/SHA-256 або перевірки NTFS ADS.";

    public ExplorerCmdViewModel(ExplorerPlusService explorer, NtfsAdsCheckerService ads, IConfirmationService confirm, SafeModeContext safeMode)
    {
        _explorer = explorer;
        _ads = ads;
        _confirm = confirm;
        _safeMode = safeMode;
        LoadDirectory();
    }

    [RelayCommand]
    private void LoadDirectory()
    {
        try
        {
            if (!Directory.Exists(CurrentDirectory)) { InspectorOutput = "Каталог не існує."; return; }
            Items.Clear();
            foreach (var dir in Directory.EnumerateDirectories(CurrentDirectory).Take(200))
            {
                var info = new DirectoryInfo(dir);
                Items.Add(new ExplorerItem("[DIR] " + info.Name, dir, true, 0, info.LastWriteTimeUtc, "—"));
            }
            foreach (var file in Directory.EnumerateFiles(CurrentDirectory).Take(300))
            {
                var info = new FileInfo(file);
                Items.Add(new ExplorerItem(info.Name, file, false, info.Length, info.LastWriteTimeUtc, "—"));
            }
            InspectorOutput = $"Відкрито: {CurrentDirectory} ({Items.Count} об'єктів)";
        }
        catch (Exception ex) { InspectorOutput = $"Помилка доступу: {ex.Message}"; }
    }

    [RelayCommand]
    private void GoUp()
    {
        var parent = Directory.GetParent(CurrentDirectory);
        if (parent is not null)
        {
            CurrentDirectory = parent.FullName;
            LoadDirectory();
        }
    }

    [RelayCommand]
    private void OpenSelectedDirectory()
    {
        if (SelectedItem is { IsDirectory: true })
        {
            CurrentDirectory = SelectedItem.FullPath;
            LoadDirectory();
        }
    }

    [RelayCommand]
    private async Task ComputeChecksumsAsync()
    {
        if (SelectedItem is null || SelectedItem.IsDirectory) return;
        InspectorOutput = "Обчислення MD5 / SHA-1 / SHA-256...";
        var res = await _explorer.ComputeAllChecksumsAsync(SelectedItem.FullPath);
        InspectorOutput = res.IsSuccess && res.Value is not null
            ? $"Файл: {SelectedItem.Name}\\nMD5:    {res.Value.Md5}\\nSHA-1:  {res.Value.Sha1}\\nSHA-256:{res.Value.Sha256}"
            : res.ErrorMessage ?? "Помилка.";
    }

    [RelayCommand]
    private void CheckAds()
    {
        if (SelectedItem is null || SelectedItem.IsDirectory) return;
        var res = _ads.ListStreams(SelectedItem.FullPath);
        if (!res.IsSuccess || res.Value is null) { InspectorOutput = res.ErrorMessage ?? "Помилка ADS."; return; }
        InspectorOutput = res.Value.Count == 0
            ? $"Файл {SelectedItem.Name} не має прихованих NTFS потоків ADS."
            : string.Join("\\n---\\n", res.Value.Select(s => $"{s.Name} ({s.SizeBytes} B):\\n{s.Preview}"));
    }

    [RelayCommand]
    private void RemoveZoneIdentifier()
    {
        if (SelectedItem is null || SelectedItem.IsDirectory) return;
        if (_safeMode.IsEnabled) { _confirm.ShowInfo("Safe Mode активний", "Вимкніть Safe Mode для видалення ADS-потоків."); return; }
        if (!_confirm.ConfirmDangerousAction("Видалити Zone.Identifier", $"Очистити потік Zone.Identifier для {SelectedItem.Name}?", "Видалити")) return;

        var res = _ads.DeleteStream(SelectedItem.FullPath, "Zone.Identifier", _safeMode.IsEnabled);
        InspectorOutput = res.IsSuccess ? "Потік Zone.Identifier видалено." : res.ErrorMessage ?? "Помилка.";
    }

    [RelayCommand]
    private void OpenCmd() => _explorer.LaunchShell(CurrentDirectory, powerShell: false, elevated: false);

    [RelayCommand]
    private void OpenPowerShell() => _explorer.LaunchShell(CurrentDirectory, powerShell: true, elevated: false);
}

public sealed record ProcessSummaryRow(int Pid, string Name, long MemoryMb, string Path);

public sealed partial class ProcessInspectorViewModel : ObservableObject
{
    private readonly ProcessInspectorService _inspector;
    private readonly ISystemSafetyService _safety;
    private readonly IConfirmationService _confirm;
    private readonly SafeModeContext _safeMode;

    public ObservableCollection<ProcessSummaryRow> Processes { get; } = [];
    public ObservableCollection<LoadedModuleInfo> Modules { get; } = [];
    [ObservableProperty] private ProcessSummaryRow? _selectedProcess;
    [ObservableProperty] private string _searchQuery = string.Empty;
    [ObservableProperty] private string _status = "Натисніть «Оновити» для перегляду процесів та DLL-модулів.";
    private List<ProcessSummaryRow> _all = [];

    public ProcessInspectorViewModel(ProcessInspectorService inspector, ISystemSafetyService safety, IConfirmationService confirm, SafeModeContext safeMode)
    {
        _inspector = inspector;
        _safety = safety;
        _confirm = confirm;
        _safeMode = safeMode;
        _ = RefreshAsync();
    }

    partial void OnSearchQueryChanged(string value) => ApplyFilter();

    [RelayCommand]
    private async Task RefreshAsync()
    {
        var list = await Task.Run(() =>
        {
            var rows = new List<ProcessSummaryRow>();
            foreach (var p in Process.GetProcesses())
            {
                try
                {
                    string path = string.Empty;
                    try { path = p.MainModule?.FileName ?? string.Empty; } catch { }
                    rows.Add(new ProcessSummaryRow(p.Id, p.ProcessName + ".exe", p.WorkingSet64 / (1024 * 1024), path));
                }
                catch { }
                finally { p.Dispose(); }
            }
            return rows.OrderByDescending(x => x.MemoryMb).ToList();
        });
        _all = list;
        ApplyFilter();
        Status = $"Активних процесів: {_all.Count}";
    }

    [RelayCommand]
    private void InspectModules()
    {
        if (SelectedProcess is null) return;
        var res = _inspector.GetLoadedModules(SelectedProcess.Pid);
        Modules.Clear();
        if (res.IsSuccess && res.Value is not null)
        {
            foreach (var m in res.Value) Modules.Add(m);
            Status = $"Завантажено модулів для {SelectedProcess.Name}: {Modules.Count}";
        }
        else Status = res.ErrorMessage ?? "Немає доступу до модулів.";
    }

    [RelayCommand]
    private void SuspendSelected()
    {
        if (SelectedProcess is null) return;
        if (_safeMode.IsEnabled) { _confirm.ShowInfo("Safe Mode активний", "Вимкніть Safe Mode для призупинення процесів."); return; }
        if (!_confirm.ConfirmDangerousAction("Suspend процесу", $"Призупинити {SelectedProcess.Name} (PID {SelectedProcess.Pid})?", "Призупинити")) return;
        var res = _inspector.SuspendProcess(SelectedProcess.Pid);
        Status = res.IsSuccess ? $"PID {SelectedProcess.Pid} призупинено." : res.ErrorMessage ?? "Помилка.";
    }

    [RelayCommand]
    private void ResumeSelected()
    {
        if (SelectedProcess is null) return;
        var res = _inspector.ResumeProcess(SelectedProcess.Pid);
        Status = res.IsSuccess ? $"PID {SelectedProcess.Pid} відновлено." : res.ErrorMessage ?? "Помилка.";
    }

    [RelayCommand]
    private async Task KillSelectedAsync()
    {
        if (SelectedProcess is null) return;
        if (_safeMode.IsEnabled) { _confirm.ShowInfo("Safe Mode активний", "Вимкніть Safe Mode перед завершенням процесу."); return; }
        if (!_confirm.ConfirmDangerousAction("Kill процесу", $"Завершити дерево {SelectedProcess.Name} (PID {SelectedProcess.Pid})?", "Завершити")) return;
        var res = _safety.KillProcessTree(SelectedProcess.Pid);
        Status = res.IsSuccess ? $"PID {SelectedProcess.Pid} завершено." : res.ErrorMessage ?? "Помилка.";
        if (res.IsSuccess) await RefreshAsync();
    }

    private void ApplyFilter()
    {
        var q = SearchQuery.Trim();
        var items = string.IsNullOrWhiteSpace(q)
            ? _all
            : _all.Where(p => p.Name.Contains(q, StringComparison.OrdinalIgnoreCase) || p.Pid.ToString().Contains(q));
        Processes.Clear();
        foreach (var item in items.Take(300)) Processes.Add(item);
    }
}

public sealed partial class RecoveryViewModel : ObservableObject
{
    private readonly WinReEnvironmentService _winRe;
    private readonly HostsDnsAuditService _hosts;
    private readonly NetworkHelperService _netHelper;
    private readonly BootloaderAuditService _bcd;
    private readonly RecoveryKitService _kit;
    private readonly SystemRepairToolkitService _toolkit;
    private readonly IConfirmationService _confirm;
    private readonly SafeModeContext _safeMode;

    public ObservableCollection<OfflineWindowsInstallation> WindowsCopies { get; } = [];
    public ObservableCollection<HostsAuditRow> HostsRows { get; } = [];
    [ObservableProperty] private string _winReStatus = "Визначення середовища...";
    [ObservableProperty] private string _outputLog = "Готово до діагностики WinRE, hosts, DNS, BCD і відновлення.";

    public RecoveryViewModel(
        WinReEnvironmentService winRe,
        HostsDnsAuditService hosts,
        NetworkHelperService netHelper,
        BootloaderAuditService bcd,
        RecoveryKitService kit,
        SystemRepairToolkitService toolkit,
        IConfirmationService confirm,
        SafeModeContext safeMode)
    {
        _winRe = winRe;
        _hosts = hosts;
        _netHelper = netHelper;
        _bcd = bcd;
        _kit = kit;
        _toolkit = toolkit;
        _confirm = confirm;
        _safeMode = safeMode;
        RefreshEnvironment();
    }

    [RelayCommand]
    private void RefreshEnvironment()
    {
        bool isWinPe = _winRe.IsRunningInWinReOrWinPe();
        WinReStatus = isWinPe ? "Середовище: WinRE / WinPE (X:\\\\)" : "Середовище: Звичайна Windows";

        WindowsCopies.Clear();
        foreach (var w in _winRe.DiscoverWindowsInstallations()) WindowsCopies.Add(w);

        HostsRows.Clear();
        var hRes = _hosts.AuditHostsFile();
        if (hRes.IsSuccess && hRes.Value is not null)
        {
            foreach (var row in hRes.Value) HostsRows.Add(row);
        }
        OutputLog = $"Знайдено ОС: {WindowsCopies.Count} · Записів у hosts: {HostsRows.Count}";
    }

    [RelayCommand]
    private async Task ReadDnsCacheAsync()
    {
        var res = await _hosts.ReadDnsCacheRawAsync();
        OutputLog = res.IsSuccess ? (res.Value ?? string.Empty) : (res.ErrorMessage ?? "Помилка DNS-кешу.");
    }

    [RelayCommand]
    private void FlushDns()
    {
        var res = _netHelper.RunNetworkResetCommand("ipconfig.exe", "/flushdns");
        OutputLog = res.IsSuccess ? "DNS-кеш очищено (ipconfig /flushdns)." : res.ErrorMessage ?? "Помилка.";
    }

    [RelayCommand]
    private void AuditBcd()
    {
        var res = _bcd.AuditBcdFlags();
        OutputLog = res.IsSuccess && res.Value is not null
            ? string.Join("\\n", res.Value.Select(x => $"{x.Name}: {x.Status} ({x.PathOrDetail})"))
            : res.ErrorMessage ?? "Помилка BCD.";
    }

    [RelayCommand]
    private void BackupRegistry()
    {
        if (!_confirm.ConfirmDangerousAction("Бекап гілок реєстру", "Зберегти SYSTEM, SOFTWARE, SAM, SECURITY у %LocalAppData%\\\\NetWatchV4\\\\RegBackups?", "Створити бекап"))
            return;
        string dir = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "NetWatchV4", "RegBackups");
        var res = _kit.BackupRegistryHives(dir);
        OutputLog = res.IsSuccess ? (res.Value ?? "Готово.") : (res.ErrorMessage ?? "Помилка.");
    }

    [RelayCommand]
    private void VerifySfc()
    {
        OutputLog = "Запуск sfc /verifyonly...";
        var res = _kit.RunOfflineIntegrityCheck();
        OutputLog = res.IsSuccess ? (res.Value ?? "Готово.") : (res.ErrorMessage ?? "Помилка.");
    }

    [RelayCommand]
    private void RestoreDefender()
    {
        if (_safeMode.IsEnabled) { _confirm.ShowInfo("Safe Mode активний", "Вимкніть Safe Mode для зміни політик Defender."); return; }
        if (!_confirm.ConfirmDangerousAction("Відновити Defender", "Видалити політики DisableAntiSpyware / DisableRealtimeMonitoring?", "Відновити")) return;
        var res = _toolkit.RestoreWindowsDefenderPolicies();
        OutputLog = res.IsSuccess ? (res.Value ?? "Готово.") : (res.ErrorMessage ?? "Помилка.");
    }

    [RelayCommand]
    private void UnblockUsb()
    {
        if (_safeMode.IsEnabled) { _confirm.ShowInfo("Safe Mode активний", "Вимкніть Safe Mode для правки USBSTOR."); return; }
        if (!_confirm.ConfirmDangerousAction("Розблокувати USBSTOR", "Встановити Start=3 для служби USBSTOR?", "Розблокувати")) return;
        var res = _toolkit.UnblockUsbStorage();
        OutputLog = res.IsSuccess ? "USB-накопичувачі розблоковано (USBSTOR Start=3)." : (res.ErrorMessage ?? "Помилка.");
    }
}
`,
  },
  {
    path: 'src/NetWatch.App/Views/MainWindow.xaml',
    name: 'MainWindow.xaml',
    folder: 'src/NetWatch.App/Views',
    language: 'xaml',
    stage: 'Stage 1',
    module: 'WPF Shell',
    summary: 'Головне вікно NetWatch v4 з вкладками для модулів моніторингу та обслуговування Windows.',
    content: `<Window x:Class="NetWatch.App.Views.MainWindow"
        xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"
        xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"
        xmlns:views="clr-namespace:NetWatch.App.Views"
        Title="{Binding WindowTitle}"
        Height="780" Width="1360"
        MinHeight="600" MinWidth="1024"
        Background="{StaticResource CanvasBrush}"
        WindowStartupLocation="CenterScreen">
    <Grid>
        <Grid.RowDefinitions>
            <RowDefinition Height="Auto"/>
            <RowDefinition Height="*"/>
        </Grid.RowDefinitions>

        <Border Grid.Row="0" Background="{StaticResource SurfaceBrush}" BorderBrush="{StaticResource BorderBrushSubtle}" BorderThickness="0,0,0,1" Padding="16,10">
            <DockPanel LastChildFill="False">
                <StackPanel Orientation="Horizontal" VerticalAlignment="Center">
                    <TextBlock Text="NetWatch v4" FontSize="17" FontWeight="Bold" Foreground="{StaticResource InkPrimaryBrush}" VerticalAlignment="Center"/>
                    <TextBlock Text="  ·  Windows 10/11 x64  ·  .NET 8 WPF" FontSize="12" Foreground="{StaticResource InkMutedBrush}" VerticalAlignment="Center"/>
                </StackPanel>
                <StackPanel DockPanel.Dock="Right" Orientation="Horizontal" VerticalAlignment="Center">
                    <Button Content="UK" Command="{Binding SetLanguageCommand}" CommandParameter="UK" Margin="0,0,4,0" Padding="8,4"/>
                    <Button Content="EN" Command="{Binding SetLanguageCommand}" CommandParameter="EN" Margin="0,0,4,0" Padding="8,4"/>
                    <Button Content="RU" Command="{Binding SetLanguageCommand}" CommandParameter="RU" Margin="0,0,12,0" Padding="8,4"/>
                    <Button Content="{Binding SafeMode.BadgeText}" Command="{Binding ToggleSafeModeCommand}" Style="{StaticResource PrimaryButton}"/>
                </StackPanel>
            </DockPanel>
        </Border>

        <TabControl Grid.Row="1" SelectedIndex="{Binding SelectedTabIndex}" Margin="10" Background="Transparent" BorderThickness="0">
            <TabItem Header="{Binding TabNetwork}">
                <views:NetworkView DataContext="{Binding Network}"/>
            </TabItem>

            <TabItem Header="{Binding TabScanner}">
                <Grid Background="{StaticResource SurfaceBrush}" Margin="4">
                    <Grid.RowDefinitions>
                        <RowDefinition Height="Auto"/>
                        <RowDefinition Height="*"/>
                        <RowDefinition Height="Auto"/>
                    </Grid.RowDefinitions>
                    <StackPanel Orientation="Horizontal" Margin="10">
                        <Button Content="Запустити сканер 21/21" Style="{StaticResource PrimaryButton}" Command="{Binding Scanner.RunScanCommand}" Margin="0,0,8,0"/>
                        <Button Content="Виправити виявлене (з бекапом)" Style="{StaticResource DangerButton}" Command="{Binding Scanner.FixAllCommand}"/>
                    </StackPanel>
                    <DataGrid Grid.Row="1" ItemsSource="{Binding Scanner.Steps}" AutoGenerateColumns="False" IsReadOnly="True" RowHeight="28" Margin="10,0">
                        <DataGrid.Columns>
                            <DataGridTextColumn Header="#" Binding="{Binding StepNumber}" Width="45"/>
                            <DataGridTextColumn Header="Перевірка" Binding="{Binding Title}" Width="320"/>
                            <DataGridTextColumn Header="Статус" Binding="{Binding Status}" Width="90"/>
                            <DataGridTextColumn Header="Деталі" Binding="{Binding Details}" Width="*"/>
                        </DataGrid.Columns>
                    </DataGrid>
                    <TextBlock Grid.Row="2" Text="{Binding Scanner.Status}" Margin="10,8" Foreground="{StaticResource InkMutedBrush}"/>
                </Grid>
            </TabItem>

            <TabItem Header="{Binding TabProcesses}">
                <Grid Background="{StaticResource SurfaceBrush}" Margin="4">
                    <Grid.RowDefinitions>
                        <RowDefinition Height="Auto"/>
                        <RowDefinition Height="*"/>
                        <RowDefinition Height="Auto"/>
                    </Grid.RowDefinitions>
                    <StackPanel Orientation="Horizontal" Margin="10">
                        <TextBox Width="220" Text="{Binding ProcessInspector.SearchQuery, UpdateSourceTrigger=PropertyChanged}" Padding="6,4" Margin="0,0,8,0"/>
                        <Button Content="Оновити" Command="{Binding ProcessInspector.RefreshCommand}" Margin="0,0,8,0"/>
                        <Button Content="DLL-модулі" Command="{Binding ProcessInspector.InspectModulesCommand}" Margin="0,0,8,0"/>
                        <Button Content="Suspend" Command="{Binding ProcessInspector.SuspendSelectedCommand}" Margin="0,0,8,0"/>
                        <Button Content="Resume" Command="{Binding ProcessInspector.ResumeSelectedCommand}" Margin="0,0,8,0"/>
                        <Button Content="Kill процес" Style="{StaticResource DangerButton}" Command="{Binding ProcessInspector.KillSelectedCommand}"/>
                    </StackPanel>
                    <Grid Grid.Row="1" Margin="10,0">
                        <Grid.ColumnDefinitions>
                            <ColumnDefinition Width="2*"/>
                            <ColumnDefinition Width="*"/>
                        </Grid.ColumnDefinitions>
                        <DataGrid Grid.Column="0" ItemsSource="{Binding ProcessInspector.Processes}" SelectedItem="{Binding ProcessInspector.SelectedProcess}" AutoGenerateColumns="False" IsReadOnly="True" RowHeight="26" Margin="0,0,8,0">
                            <DataGrid.Columns>
                                <DataGridTextColumn Header="PID" Binding="{Binding Pid}" Width="65"/>
                                <DataGridTextColumn Header="Процес" Binding="{Binding Name}" Width="180"/>
                                <DataGridTextColumn Header="RAM (МБ)" Binding="{Binding MemoryMb}" Width="85"/>
                                <DataGridTextColumn Header="Шлях" Binding="{Binding Path}" Width="*"/>
                            </DataGrid.Columns>
                        </DataGrid>
                        <DataGrid Grid.Column="1" ItemsSource="{Binding ProcessInspector.Modules}" AutoGenerateColumns="False" IsReadOnly="True" RowHeight="24">
                            <DataGrid.Columns>
                                <DataGridTextColumn Header="Модуль (DLL)" Binding="{Binding ModuleName}" Width="140"/>
                                <DataGridTextColumn Header="КБ" Binding="{Binding MemoryKb}" Width="65"/>
                                <DataGridTextColumn Header="Шлях" Binding="{Binding FilePath}" Width="*"/>
                            </DataGrid.Columns>
                        </DataGrid>
                    </Grid>
                    <TextBlock Grid.Row="2" Text="{Binding ProcessInspector.Status}" Margin="10,8" Foreground="{StaticResource InkMutedBrush}"/>
                </Grid>
            </TabItem>

            <TabItem Header="{Binding TabAutoRun}">
                <Grid Background="{StaticResource SurfaceBrush}" Margin="4">
                    <Grid.RowDefinitions>
                        <RowDefinition Height="Auto"/>
                        <RowDefinition Height="*"/>
                        <RowDefinition Height="Auto"/>
                    </Grid.RowDefinitions>
                    <StackPanel Orientation="Horizontal" Margin="10">
                        <TextBox Width="220" Text="{Binding AutoRun.SearchQuery, UpdateSourceTrigger=PropertyChanged}" Padding="6,4" Margin="0,0,8,0"/>
                        <CheckBox Content="Лише підозрілі" IsChecked="{Binding AutoRun.OnlySuspicious}" VerticalAlignment="Center" Margin="0,0,12,0"/>
                        <Button Content="Сканувати" Command="{Binding AutoRun.ScanCommand}" Margin="0,0,8,0"/>
                        <Button Content="Оптимізувати RAM" Command="{Binding AutoRun.TrimMemoryCommand}" Margin="0,0,8,0"/>
                        <Button Content="Видалити запис" Style="{StaticResource DangerButton}" Command="{Binding AutoRun.DeleteSelectedCommand}"/>
                    </StackPanel>
                    <DataGrid Grid.Row="1" ItemsSource="{Binding AutoRun.Entries}" SelectedItem="{Binding AutoRun.SelectedEntry}" AutoGenerateColumns="False" IsReadOnly="True" RowHeight="26" Margin="10,0">
                        <DataGrid.Columns>
                            <DataGridTextColumn Header="Джерело" Binding="{Binding SourceType}" Width="105"/>
                            <DataGridTextColumn Header="Назва" Binding="{Binding EntryName}" Width="170"/>
                            <DataGridTextColumn Header="Ризик" Binding="{Binding RiskLevel}" Width="95"/>
                            <DataGridTextColumn Header="Команда" Binding="{Binding Command}" Width="*"/>
                            <DataGridTextColumn Header="Ключ реєстру" Binding="{Binding RegistryPath}" Width="260"/>
                        </DataGrid.Columns>
                    </DataGrid>
                    <TextBlock Grid.Row="2" Text="{Binding AutoRun.Status}" Margin="10,8" Foreground="{StaticResource InkMutedBrush}"/>
                </Grid>
            </TabItem>

            <TabItem Header="{Binding TabSimpleUnlocker}">
                <Grid Background="{StaticResource SurfaceBrush}" Margin="4">
                    <Grid.RowDefinitions>
                        <RowDefinition Height="Auto"/>
                        <RowDefinition Height="*"/>
                        <RowDefinition Height="Auto"/>
                    </Grid.RowDefinitions>
                    <StackPanel Orientation="Horizontal" Margin="10">
                        <Button Content="Перевірити політики" Command="{Binding SimpleUnlocker.RefreshCommand}" Margin="0,0,8,0"/>
                        <Button Content="Розблокувати політику" Style="{StaticResource PrimaryButton}" Command="{Binding SimpleUnlocker.UnlockSelectedPolicyCommand}" Margin="0,0,8,0"/>
                        <Button Content="Видалити IFEO" Style="{StaticResource DangerButton}" Command="{Binding SimpleUnlocker.RemoveIfeoCommand}" Margin="0,0,8,0"/>
                        <Button Content="Скинути кеш іконок" Command="{Binding SimpleUnlocker.RebuildIconsCommand}"/>
                    </StackPanel>
                    <Grid Grid.Row="1" Margin="10,0">
                        <Grid.ColumnDefinitions>
                            <ColumnDefinition Width="2*"/>
                            <ColumnDefinition Width="*"/>
                        </Grid.ColumnDefinitions>
                        <DataGrid Grid.Column="0" ItemsSource="{Binding SimpleUnlocker.Policies}" SelectedItem="{Binding SimpleUnlocker.SelectedPolicy}" AutoGenerateColumns="False" IsReadOnly="True" RowHeight="26" Margin="0,0,8,0">
                            <DataGrid.Columns>
                                <DataGridTextColumn Header="Політика" Binding="{Binding Title}" Width="170"/>
                                <DataGridTextColumn Header="Обмежено" Binding="{Binding IsRestricted}" Width="75"/>
                                <DataGridTextColumn Header="Стан" Binding="{Binding CurrentValue}" Width="150"/>
                                <DataGridTextColumn Header="Рекомендація" Binding="{Binding RecommendedAction}" Width="*"/>
                            </DataGrid.Columns>
                        </DataGrid>
                        <DataGrid Grid.Column="1" ItemsSource="{Binding SimpleUnlocker.IfeoEntries}" SelectedItem="{Binding SimpleUnlocker.SelectedIfeo}" AutoGenerateColumns="False" IsReadOnly="True" RowHeight="26">
                            <DataGrid.Columns>
                                <DataGridTextColumn Header="IFEO Ціль" Binding="{Binding TargetExecutable}" Width="140"/>
                                <DataGridTextColumn Header="Debugger" Binding="{Binding HijackDebugger}" Width="*"/>
                            </DataGrid.Columns>
                        </DataGrid>
                    </Grid>
                    <TextBlock Grid.Row="2" Text="{Binding SimpleUnlocker.Status}" Margin="10,8" Foreground="{StaticResource InkMutedBrush}"/>
                </Grid>
            </TabItem>

            <TabItem Header="{Binding TabUnlocker}">
                <Grid Background="{StaticResource SurfaceBrush}" Margin="4">
                    <Grid.RowDefinitions>
                        <RowDefinition Height="Auto"/>
                        <RowDefinition Height="*"/>
                        <RowDefinition Height="Auto"/>
                    </Grid.RowDefinitions>
                    <StackPanel Orientation="Horizontal" Margin="10">
                        <TextBox Width="380" Text="{Binding Unlocker.TargetFilePath, UpdateSourceTrigger=PropertyChanged}" Padding="6,4" Margin="0,0,8,0"/>
                        <Button Content="Обрати файл..." Command="{Binding Unlocker.BrowseFileCommand}" Margin="0,0,8,0"/>
                        <Button Content="Знайти блокування" Style="{StaticResource PrimaryButton}" Command="{Binding Unlocker.FindLocksCommand}" Margin="0,0,8,0"/>
                        <Button Content="Kill процес" Style="{StaticResource DangerButton}" Command="{Binding Unlocker.KillSelectedCommand}" Margin="0,0,8,0"/>
                        <Button Content="Видалити при перезавантаженні" Command="{Binding Unlocker.ScheduleDeleteCommand}"/>
                    </StackPanel>
                    <DataGrid Grid.Row="1" ItemsSource="{Binding Unlocker.LockingProcesses}" SelectedItem="{Binding Unlocker.SelectedProcess}" AutoGenerateColumns="False" IsReadOnly="True" RowHeight="26" Margin="10,0">
                        <DataGrid.Columns>
                            <DataGridTextColumn Header="PID" Binding="{Binding ProcessId}" Width="75"/>
                            <DataGridTextColumn Header="Програма" Binding="{Binding ProcessName}" Width="240"/>
                            <DataGridTextColumn Header="Тип" Binding="{Binding ApplicationType}" Width="120"/>
                            <DataGridTextColumn Header="Перезапуск" Binding="{Binding IsRestartable}" Width="*"/>
                        </DataGrid.Columns>
                    </DataGrid>
                    <TextBlock Grid.Row="2" Text="{Binding Unlocker.Status}" Margin="10,8" Foreground="{StaticResource InkMutedBrush}"/>
                </Grid>
            </TabItem>

            <TabItem Header="{Binding TabCleaner}">
                <Grid Background="{StaticResource SurfaceBrush}" Margin="4">
                    <Grid.RowDefinitions>
                        <RowDefinition Height="Auto"/>
                        <RowDefinition Height="*"/>
                        <RowDefinition Height="Auto"/>
                    </Grid.RowDefinitions>
                    <StackPanel Orientation="Horizontal" Margin="10">
                        <Button Content="Сканувати сміття" Style="{StaticResource PrimaryButton}" Command="{Binding Cleaner.ScanCommand}" Margin="0,0,8,0"/>
                        <Button Content="Очистити вибране" Style="{StaticResource DangerButton}" Command="{Binding Cleaner.CleanSelectedCommand}"/>
                    </StackPanel>
                    <DataGrid Grid.Row="1" ItemsSource="{Binding Cleaner.Targets}" AutoGenerateColumns="False" RowHeight="28" Margin="10,0">
                        <DataGrid.Columns>
                            <DataGridCheckBoxColumn Header="Обрати" Binding="{Binding IsSelected}" Width="65"/>
                            <DataGridTextColumn Header="Категорія" Binding="{Binding Category}" IsReadOnly="True" Width="210"/>
                            <DataGridTextColumn Header="Файлів" Binding="{Binding FileCount}" IsReadOnly="True" Width="80"/>
                            <DataGridTextColumn Header="Байт" Binding="{Binding SizeBytes}" IsReadOnly="True" Width="110"/>
                            <DataGridTextColumn Header="Шлях" Binding="{Binding DirectoryPath}" IsReadOnly="True" Width="*"/>
                        </DataGrid.Columns>
                    </DataGrid>
                    <TextBlock Grid.Row="2" Text="{Binding Cleaner.Status}" Margin="10,8" Foreground="{StaticResource InkMutedBrush}"/>
                </Grid>
            </TabItem>

            <TabItem Header="{Binding TabExplorer}">
                <Grid Background="{StaticResource SurfaceBrush}" Margin="4">
                    <Grid.RowDefinitions>
                        <RowDefinition Height="Auto"/>
                        <RowDefinition Height="*"/>
                        <RowDefinition Height="130"/>
                    </Grid.RowDefinitions>
                    <StackPanel Orientation="Horizontal" Margin="10">
                        <Button Content="Вгору" Command="{Binding ExplorerCmd.GoUpCommand}" Margin="0,0,6,0"/>
                        <TextBox Width="320" Text="{Binding ExplorerCmd.CurrentDirectory, UpdateSourceTrigger=PropertyChanged}" Padding="6,4" Margin="0,0,6,0"/>
                        <Button Content="Відкрити" Command="{Binding ExplorerCmd.LoadDirectoryCommand}" Margin="0,0,6,0"/>
                        <Button Content="Увійти в папку" Command="{Binding ExplorerCmd.OpenSelectedDirectoryCommand}" Margin="0,0,6,0"/>
                        <Button Content="MD5 / SHA-256" Command="{Binding ExplorerCmd.ComputeChecksumsCommand}" Margin="0,0,6,0"/>
                        <Button Content="ADS-потоки" Command="{Binding ExplorerCmd.CheckAdsCommand}" Margin="0,0,6,0"/>
                        <Button Content="Зняти Zone.ID" Command="{Binding ExplorerCmd.RemoveZoneIdentifierCommand}" Margin="0,0,6,0"/>
                        <Button Content="CMD" Command="{Binding ExplorerCmd.OpenCmdCommand}" Margin="0,0,6,0"/>
                        <Button Content="PowerShell" Command="{Binding ExplorerCmd.OpenPowerShellCommand}"/>
                    </StackPanel>
                    <DataGrid Grid.Row="1" ItemsSource="{Binding ExplorerCmd.Items}" SelectedItem="{Binding ExplorerCmd.SelectedItem}" AutoGenerateColumns="False" IsReadOnly="True" RowHeight="26" Margin="10,0">
                        <DataGrid.Columns>
                            <DataGridTextColumn Header="Ім'я" Binding="{Binding Name}" Width="260"/>
                            <DataGridTextColumn Header="Розмір (Б)" Binding="{Binding SizeBytes}" Width="110"/>
                            <DataGridTextColumn Header="Змінено (UTC)" Binding="{Binding LastModifiedUtc, StringFormat='yyyy-MM-dd HH:mm'}" Width="140"/>
                            <DataGridTextColumn Header="Повний шлях" Binding="{Binding FullPath}" Width="*"/>
                        </DataGrid.Columns>
                    </DataGrid>
                    <TextBox Grid.Row="2" Text="{Binding ExplorerCmd.InspectorOutput, Mode=OneWay}" IsReadOnly="True" TextWrapping="Wrap" VerticalScrollBarVisibility="Auto" FontFamily="Consolas" FontSize="11" Margin="10,8" Padding="8"/>
                </Grid>
            </TabItem>

            <TabItem Header="{Binding TabUninstall}">
                <Grid Background="{StaticResource SurfaceBrush}" Margin="4">
                    <Grid.RowDefinitions>
                        <RowDefinition Height="Auto"/>
                        <RowDefinition Height="*"/>
                        <RowDefinition Height="Auto"/>
                    </Grid.RowDefinitions>
                    <StackPanel Orientation="Horizontal" Margin="10">
                        <Button Content="Оновити програми" Command="{Binding UninstallMonitor.LoadProgramsCommand}" Margin="0,0,8,0"/>
                        <Button Content="Знімок ДО" Command="{Binding UninstallMonitor.CaptureBeforeCommand}" Margin="0,0,8,0"/>
                        <Button Content="Знімок ПІСЛЯ" Command="{Binding UninstallMonitor.CaptureAfterCommand}" Margin="0,0,8,0"/>
                        <Button Content="Порівняти Diff" Style="{StaticResource PrimaryButton}" Command="{Binding UninstallMonitor.CompareDiffCommand}"/>
                    </StackPanel>
                    <Grid Grid.Row="1" Margin="10,0">
                        <Grid.ColumnDefinitions>
                            <ColumnDefinition Width="2*"/>
                            <ColumnDefinition Width="*"/>
                        </Grid.ColumnDefinitions>
                        <DataGrid Grid.Column="0" ItemsSource="{Binding UninstallMonitor.Programs}" AutoGenerateColumns="False" IsReadOnly="True" RowHeight="26" Margin="0,0,8,0">
                            <DataGrid.Columns>
                                <DataGridTextColumn Header="Програма" Binding="{Binding DisplayName}" Width="240"/>
                                <DataGridTextColumn Header="Версія" Binding="{Binding DisplayVersion}" Width="90"/>
                                <DataGridTextColumn Header="Видавець" Binding="{Binding Publisher}" Width="160"/>
                                <DataGridTextColumn Header="Шлях" Binding="{Binding InstallLocation}" Width="*"/>
                            </DataGrid.Columns>
                        </DataGrid>
                        <ListBox Grid.Column="1" ItemsSource="{Binding UninstallMonitor.DiffLines}" FontFamily="Consolas" FontSize="11"/>
                    </Grid>
                    <TextBlock Grid.Row="2" Text="{Binding UninstallMonitor.Status}" Margin="10,8" Foreground="{StaticResource InkMutedBrush}"/>
                </Grid>
            </TabItem>

            <TabItem Header="{Binding TabRecovery}">
                <Grid Background="{StaticResource SurfaceBrush}" Margin="4">
                    <Grid.RowDefinitions>
                        <RowDefinition Height="Auto"/>
                        <RowDefinition Height="Auto"/>
                        <RowDefinition Height="*"/>
                    </Grid.RowDefinitions>
                    <StackPanel Orientation="Horizontal" Margin="10,10,10,4">
                        <TextBlock Text="{Binding Recovery.WinReStatus}" FontWeight="SemiBold" VerticalAlignment="Center" Margin="0,0,16,0"/>
                        <Button Content="Оновити середовище і hosts" Command="{Binding Recovery.RefreshEnvironmentCommand}" Margin="0,0,6,0"/>
                        <Button Content="DNS-кеш" Command="{Binding Recovery.ReadDnsCacheCommand}" Margin="0,0,6,0"/>
                        <Button Content="Flush DNS" Command="{Binding Recovery.FlushDnsCommand}" Margin="0,0,6,0"/>
                        <Button Content="Аудит BCD" Command="{Binding Recovery.AuditBcdCommand}" Margin="0,0,6,0"/>
                        <Button Content="SFC /verifyonly" Command="{Binding Recovery.VerifySfcCommand}"/>
                    </StackPanel>
                    <StackPanel Grid.Row="1" Orientation="Horizontal" Margin="10,4,10,8">
                        <Button Content="Бекап реєстру" Command="{Binding Recovery.BackupRegistryCommand}" Margin="0,0,6,0"/>
                        <Button Content="Відновити Defender" Style="{StaticResource DangerButton}" Command="{Binding Recovery.RestoreDefenderCommand}" Margin="0,0,6,0"/>
                        <Button Content="Розблокувати USB" Style="{StaticResource DangerButton}" Command="{Binding Recovery.UnblockUsbCommand}"/>
                    </StackPanel>
                    <Grid Grid.Row="2" Margin="10,0,10,10">
                        <Grid.ColumnDefinitions>
                            <ColumnDefinition Width="*"/>
                            <ColumnDefinition Width="*"/>
                        </Grid.ColumnDefinitions>
                        <DataGrid Grid.Column="0" ItemsSource="{Binding Recovery.HostsRows}" AutoGenerateColumns="False" IsReadOnly="True" RowHeight="25" Margin="0,0,8,0">
                            <DataGrid.Columns>
                                <DataGridTextColumn Header="IP" Binding="{Binding Ip}" Width="110"/>
                                <DataGridTextColumn Header="Домен" Binding="{Binding Domain}" Width="170"/>
                                <DataGridTextColumn Header="Підозрілий" Binding="{Binding IsSuspicious}" Width="80"/>
                                <DataGridTextColumn Header="Примітка" Binding="{Binding Reason}" Width="*"/>
                            </DataGrid.Columns>
                        </DataGrid>
                        <TextBox Grid.Column="1" Text="{Binding Recovery.OutputLog, Mode=OneWay}" IsReadOnly="True" TextWrapping="Wrap" VerticalScrollBarVisibility="Auto" FontFamily="Consolas" FontSize="11" Padding="8"/>
                    </Grid>
                </Grid>
            </TabItem>

            <TabItem Header="{Binding TabGames}">
                <Grid Background="{StaticResource SurfaceBrush}" Margin="4">
                    <StackPanel Margin="20" HorizontalAlignment="Center">
                        <StackPanel Orientation="Horizontal" HorizontalAlignment="Center" Margin="0,0,0,12">
                            <TextBlock Text="{Binding MiniGames.StatusNote}" FontWeight="SemiBold" VerticalAlignment="Center" Margin="0,0,16,0"/>
                            <TextBlock Text="{Binding MiniGames.MinesweeperFlagsLeft, StringFormat='Мін: {0}'}" VerticalAlignment="Center" Margin="0,0,12,0"/>
                            <Button Content="Нова гра" Style="{StaticResource PrimaryButton}" Command="{Binding MiniGames.NewGameCommand}"/>
                        </StackPanel>
                        <ItemsControl ItemsSource="{Binding MiniGames.Cells}">
                            <ItemsControl.ItemsPanel>
                                <ItemsPanelTemplate>
                                    <UniformGrid Rows="9" Columns="9" Width="324" Height="324"/>
                                </ItemsPanelTemplate>
                            </ItemsControl.ItemsPanel>
                            <ItemsControl.ItemTemplate>
                                <DataTemplate>
                                    <Button Content="{Binding DisplayText}"
                                            Command="{Binding DataContext.MiniGames.RevealCellCommand, RelativeSource={RelativeSource AncestorType=ItemsControl}}"
                                            CommandParameter="{Binding}"
                                            FontWeight="Bold" FontSize="13" Margin="1" Padding="0">
                                        <Button.InputBindings>
                                            <MouseBinding MouseAction="RightClick"
                                                          Command="{Binding DataContext.MiniGames.ToggleFlagCommand, RelativeSource={RelativeSource AncestorType=ItemsControl}}"
                                                          CommandParameter="{Binding}"/>
                                        </Button.InputBindings>
                                    </Button>
                                </DataTemplate>
                            </ItemsControl.ItemTemplate>
                        </ItemsControl>
                    </StackPanel>
                </Grid>
            </TabItem>
        </TabControl>
    </Grid>
</Window>
`,
  },
  {
    path: 'src/NetWatch.App/Views/MainWindow.xaml.cs',
    name: 'MainWindow.xaml.cs',
    folder: 'src/NetWatch.App/Views',
    language: 'csharp',
    stage: 'Stage 1',
    module: 'WPF Shell',
    summary: 'Code-behind головного вікна WPF.',
    content: `using System.Windows;

namespace NetWatch.App.Views;

public partial class MainWindow : Window
{
    public MainWindow()
    {
        InitializeComponent();
    }
}
`,
  },
  {
    path: 'src/NetWatch.App/Views/NetworkView.xaml',
    name: 'NetworkView.xaml',
    folder: 'src/NetWatch.App/Views',
    language: 'xaml',
    stage: 'Stage 1',
    module: 'Мережа',
    summary: 'Інтерфейс модуля Мережі за ескізом: Пошук / Пауза / Експорт, таблиця TCP/UDP, права панель Деталі (Шлях, SHA-256, Kill, Whitelist), нижній SQLite-лог.',
    content: `<UserControl x:Class="NetWatch.App.Views.NetworkView"
             xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"
             xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml">
    <Grid Background="{StaticResource SurfaceBrush}">
        <Grid.RowDefinitions>
            <RowDefinition Height="Auto"/>
            <RowDefinition Height="*"/>
            <RowDefinition Height="150"/>
        </Grid.RowDefinitions>

        <!-- Верхня панель: Пошук | Фільтри | Пауза | Експорт -->
        <Border Grid.Row="0" Padding="12,10" BorderBrush="{StaticResource BorderBrushSubtle}" BorderThickness="0,0,0,1">
            <DockPanel LastChildFill="False">
                <TextBox Width="280" Text="{Binding SearchQuery, UpdateSourceTrigger=PropertyChanged}" VerticalContentAlignment="Center" Padding="8,4" Margin="0,0,12,0" ToolTip="Пошук за процесом, PID, IP або доменом"/>
                <CheckBox Content="Приховати локальні IP" IsChecked="{Binding HideLocalIps}" VerticalAlignment="Center" Margin="0,0,12,0"/>
                <CheckBox Content="Лише підозрілі" IsChecked="{Binding OnlySuspicious}" VerticalAlignment="Center" Margin="0,0,12,0"/>
                <CheckBox Content="UDP" IsChecked="{Binding IncludeUdp}" VerticalAlignment="Center" Margin="0,0,16,0"/>

                <Button Content="{Binding IsPaused, StringFormat='Пауза: {0}'}" Command="{Binding TogglePauseCommand}" Margin="0,0,8,0"/>
                <Button Content="Оновити" Command="{Binding RefreshCommand}" Margin="0,0,8,0"/>

                <StackPanel DockPanel.Dock="Right" Orientation="Horizontal">
                    <Button Content="Експорт CSV" Command="{Binding ExportCsvCommand}" Margin="0,0,8,0"/>
                    <Button Content="JSONL" Command="{Binding ExportJsonlCommand}"/>
                </StackPanel>
            </DockPanel>
        </Border>

        <!-- Центр: Таблиця + Права панель Деталі -->
        <Grid Grid.Row="1">
            <Grid.ColumnDefinitions>
                <ColumnDefinition Width="*"/>
                <ColumnDefinition Width="320"/>
            </Grid.ColumnDefinitions>

            <DataGrid Grid.Column="0"
                      ItemsSource="{Binding FilteredConnections}"
                      SelectedItem="{Binding SelectedConnection}"
                      AutoGenerateColumns="False"
                      IsReadOnly="True"
                      GridLinesVisibility="Horizontal"
                      HeadersVisibility="Column"
                      BorderThickness="0,0,1,0"
                      BorderBrush="{StaticResource BorderBrushSubtle}"
                      RowHeight="30">
                <DataGrid.Columns>
                    <DataGridTextColumn Header="Протокол" Binding="{Binding Protocol}" Width="68"/>
                    <DataGridTextColumn Header="Процес" Binding="{Binding ProcessName}" Width="145"/>
                    <DataGridTextColumn Header="PID" Binding="{Binding ProcessId}" Width="65"/>
                    <DataGridTextColumn Header="PPID" Binding="{Binding ParentProcessId}" Width="65"/>
                    <DataGridTextColumn Header="IP:Порт" Binding="{Binding RemoteEndpoint}" Width="165"/>
                    <DataGridTextColumn Header="Статус" Binding="{Binding State}" Width="105"/>
                    <DataGridTextColumn Header="Домен" Binding="{Binding Domain}" Width="170"/>
                    <DataGridTextColumn Header="Країна" Binding="{Binding CountryCode}" Width="60"/>
                    <DataGridTextColumn Header="Ризик" Binding="{Binding RiskSummary}" Width="*"/>
                </DataGrid.Columns>
            </DataGrid>

            <!-- Права панель Деталі -->
            <Border Grid.Column="1" Padding="14" Background="{StaticResource CanvasBrush}">
                <StackPanel>
                    <TextBlock Text="Деталі з'єднання" FontSize="14" FontWeight="SemiBold" Margin="0,0,0,10"/>
                    <TextBlock Text="Процес / Батько" FontSize="11" Foreground="{StaticResource InkMutedBrush}"/>
                    <TextBlock Text="{Binding SelectedConnection.ProcessName, FallbackValue=—}" FontWeight="SemiBold" Margin="0,2,0,8"/>

                    <TextBlock Text="Шлях до файлу" FontSize="11" Foreground="{StaticResource InkMutedBrush}"/>
                    <TextBox Text="{Binding SelectedConnection.ExecutablePath, Mode=OneWay, FallbackValue=—}" IsReadOnly="True" TextWrapping="Wrap" Margin="0,2,0,8" Padding="6,4" FontSize="11"/>

                    <TextBlock Text="Цифровий підпис" FontSize="11" Foreground="{StaticResource InkMutedBrush}"/>
                    <TextBlock Text="{Binding SelectedConnection.SignerName, FallbackValue=—}" Margin="0,2,0,8"/>

                    <TextBlock Text="SHA-256" FontSize="11" Foreground="{StaticResource InkMutedBrush}"/>
                    <TextBox Text="{Binding SelectedSha256, Mode=OneWay}" IsReadOnly="True" FontFamily="Consolas" FontSize="10" TextWrapping="Wrap" Margin="0,2,0,12" Padding="6,4"/>

                    <WrapPanel>
                        <Button Content="SHA-256" Command="{Binding ComputeSha256Command}" Margin="0,0,6,6"/>
                        <Button Content="Відкрити папку" Command="{Binding OpenSelectedFolderCommand}" Margin="0,0,6,6"/>
                        <Button Content="Allowlist" Command="{Binding AddToAllowlistCommand}" Margin="0,0,6,6"/>
                        <Button Content="Kill процес" Style="{StaticResource DangerButton}" Command="{Binding KillSelectedProcessCommand}" Margin="0,0,0,6"/>
                    </WrapPanel>
                </StackPanel>
            </Border>
        </Grid>

        <!-- Нижній журнал SQLite -->
        <Border Grid.Row="2" BorderBrush="{StaticResource BorderBrushSubtle}" BorderThickness="0,1,0,0" Padding="10,6">
            <DockPanel>
                <TextBlock DockPanel.Dock="Top" Text="{Binding StatusMessage}" FontSize="11" Foreground="{StaticResource InkMutedBrush}" Margin="0,0,0,4"/>
                <DataGrid ItemsSource="{Binding RecentLogs}" AutoGenerateColumns="False" IsReadOnly="True" HeadersVisibility="Column" GridLinesVisibility="Horizontal" RowHeight="24">
                    <DataGrid.Columns>
                        <DataGridTextColumn Header="Час" Binding="{Binding TimestampUtc, StringFormat=HH:mm:ss}" Width="75"/>
                        <DataGridTextColumn Header="Рівень" Binding="{Binding Level}" Width="65"/>
                        <DataGridTextColumn Header="Джерело" Binding="{Binding Source}" Width="90"/>
                        <DataGridTextColumn Header="Повідомлення" Binding="{Binding Message}" Width="*"/>
                    </DataGrid.Columns>
                </DataGrid>
            </DockPanel>
        </Border>
    </Grid>
</UserControl>
`,
  },
  {
    path: 'src/NetWatch.App/Views/NetworkView.xaml.cs',
    name: 'NetworkView.xaml.cs',
    folder: 'src/NetWatch.App/Views',
    language: 'csharp',
    stage: 'Stage 1',
    module: 'Мережа',
    summary: 'Code-behind для NetworkView.',
    content: `using System.Windows.Controls;

namespace NetWatch.App.Views;

public partial class NetworkView : UserControl
{
    public NetworkView()
    {
        InitializeComponent();
    }
}
`,
  },
  {
    path: 'src/NetWatch.App/Views/ConfirmationDialog.xaml',
    name: 'ConfirmationDialog.xaml',
    folder: 'src/NetWatch.App/Views',
    language: 'xaml',
    stage: 'Stage 1',
    module: 'Безпека',
    summary: 'Модальне вікно підтвердження небезпечних дій (Kill, видалення файлів, правка реєстру).',
    content: `<Window x:Class="NetWatch.App.Views.ConfirmationDialog"
        xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"
        xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"
        Title="Підтвердження дії"
        Width="440" SizeToContent="Height"
        WindowStartupLocation="CenterOwner"
        ResizeMode="NoResize"
        Background="{StaticResource SurfaceBrush}">
    <StackPanel Margin="20">
        <TextBlock x:Name="TitleText" FontSize="15" FontWeight="SemiBold" Foreground="{StaticResource InkPrimaryBrush}"/>
        <TextBlock x:Name="MessageText" Margin="0,10,0,18" TextWrapping="Wrap" Foreground="{StaticResource InkMutedBrush}"/>
        <StackPanel Orientation="Horizontal" HorizontalAlignment="Right">
            <Button Content="Скасувати" IsCancel="True" Margin="0,0,8,0"/>
            <Button x:Name="ConfirmBtn" Style="{StaticResource DangerButton}" Click="OnConfirmClick"/>
        </StackPanel>
    </StackPanel>
</Window>
`,
  },
  {
    path: 'src/NetWatch.App/Views/ConfirmationDialog.xaml.cs',
    name: 'ConfirmationDialog.xaml.cs',
    folder: 'src/NetWatch.App/Views',
    language: 'csharp',
    stage: 'Stage 1',
    module: 'Безпека',
    summary: 'Логіка підтвердження модального діалогу.',
    content: `using System.Windows;

namespace NetWatch.App.Views;

public partial class ConfirmationDialog : Window
{
    public ConfirmationDialog(string title, string message, string confirmLabel)
    {
        InitializeComponent();
        TitleText.Text = title;
        MessageText.Text = message;
        ConfirmBtn.Content = confirmLabel;
    }

    private void OnConfirmClick(object sender, RoutedEventArgs e)
    {
        DialogResult = true;
    }
}
`,
  },
  {
    path: 'README.md',
    name: 'README.md',
    folder: '',
    language: 'markdown',
    stage: 'Stage 1',
    module: 'Документація',
    summary: 'Повна документація NetWatch v4: 16 модулів, архітектура Solution, WinRE/WinPE запуск, GitHub Actions білд .exe та безпека.',
    content: `# NetWatch v4 — Windows Network & Recovery Utility

Мінімалістичний десктопний застосунок на **C# (.NET 8, WPF, MVVM через CommunityToolkit.Mvvm)** для моніторингу активних TCP/UDP з'єднань, діагностики загроз, адміністрування та відновлення Windows 10/11 x64 (включаючи роботу у **WinRE / WinPE**).

## Швидкий старт

1. Встановіть **.NET 8 SDK** (Windows x64) та **Visual Studio 2022** (workload: *.NET desktop development*).
2. Відкрийте \`NetWatch.sln\` або виконайте у терміналі:
   \`\`\`powershell
   dotnet restore NetWatch.sln
   dotnet build NetWatch.sln -c Release
   dotnet run --project src/NetWatch.App/NetWatch.App.csproj
   \`\`\`
3. *(Опційно)* Для офлайн GeoIP покладіть \`GeoLite2-Country.mmdb\` у папку:
   \`src/NetWatch.App/bin/Debug/net8.0-windows/Data/GeoLite2-Country.mmdb\`
   Якщо файл відсутній, \`FilterEnricherService\` автоматично переходить на \`ip-api.com\` із TTL-кешем (30 хв) та rate limit (35 req/хв).

## Склад Solution (\`NetWatch.sln\`)

- **\`src/NetWatch.Core\`** — незалежне ядро та сервіси:
  - \`IpHlpApiNative\` — P/Invoke над \`iphlpapi.dll\` (\`GetExtendedTcpTable\`, \`GetExtendedUdpTable\`) і \`CreateToolhelp32Snapshot\` (Parent PID).
  - \`NetworkCollectorService\` — збір сокетів і метаданих процесів у \`try/catch\`.
  - \`FilterEnricherService\` — фільтр локальних IP, DNS, MaxMind GeoIP2 / \`ip-api.com\`, перевірка Authenticode.
  - \`ConnectionAnalyzer\` — детекція \`NEW\`, запусків із \`Temp/AppData\`, рідкісних портів, підозрілого Parent PID та Allowlist.
  - \`SqliteStorageService\` — база \`%LocalAppData%\\NetWatchV4\\netwatch.db\` (\`Microsoft.Data.Sqlite\`) + експорт CSV / JSONL.
  - \`SystemSafetyService\` — SHA-256, \`KillProcessTree\`, \`OpenContainingFolder\`, \`MoveFileEx\`.
  - \`Services/Modules/*\` — AutoRun / AnvirTM, Unlocker (\`rstrtmgr.dll\`), Cleaner, Uninstall & Monitor, Explorer++, NHelper, Process Hacker, Simple Unlocker, RecoveryKit, Сканер 21/21, EFI/BCD аудит, T-Helper / DMHelper, WinRE-середовище.
- **\`src/NetWatch.App\`** — WPF інтерфейс (\`MainWindow\`, \`NetworkView\`, \`ConfirmationDialog\`, ViewModels та офлайн-міні-ігри).
- **\`.github/workflows/exe.yml\`** — автоматичний білд \`.exe\` для Windows x64 та WinRE.
- **\`scripts/publish-winre.ps1\`** — локальна збірка портативного single-file \`.exe\` на флешку відновлення.

## Усі 16 модулів

| Група | Модулі |
| :--- | :--- |
| **Моніторинг** | Мережа (TCP/UDP) · Process Hacker · HTTP-лог · Сканер загроз 21/21 |
| **Відновлення** | WinRE / RecoveryKit · EFI / Завантажувачі · T-Helper / DMHelper · WinRE / Build EXE |
| **Система** | Simple Unlocker · AnvirTM / AutoRun · Uninstall & Monitor · NHelper |
| **Інструменти** | Unlocker (\`rstrtmgr.dll\`) · Cleaner · Explorer++ / CMD · Офлайн міні-ігри (Сапер, Змійка, 2048) |

## Збірка .exe для WinRE / WinPE

### Локально (PowerShell)
\`\`\`powershell
./scripts/publish-winre.ps1 -UsbDrive "E:\\"
\`\`\`
Або напряму:
\`\`\`powershell
dotnet publish src/NetWatch.App/NetWatch.App.csproj -c Release -r win-x64 --self-contained true -p:PublishSingleFile=true -p:IncludeNativeLibrariesForSelfExtract=true -p:EnableCompressionInSingleFile=true -o publish/winre-x64
\`\`\`
У середовищі відновлення (WinRE) відкрийте командний рядок та запустіть:
\`\`\`cmd
X:\\> E:\\NetWatch\\NetWatch.exe
\`\`\`

### Через GitHub Actions (EXE + Windows Інсталятор)
Workflow \`.github/workflows/exe.yml\` автоматично збирає:
- \`NetWatch-v4-Setup-x64.exe\` — повноцінний Windows інсталятор (Inno Setup 6, self-contained, ярлики та деінсталятор).
- \`NetWatch-v4-win-x64-WinRE.exe\` — self-contained single-file (не потребує встановленого .NET 8, готовий до WinRE/WinPE).
- \`NetWatch-v4-win-x64-Compact.exe\` — компактна framework-dependent single-file збірка.
- \`SHA256SUMS.txt\` — контрольні суми всіх файлів.

При створенні тегу \`v*\` артефакти автоматично публікуються у **GitHub Releases**.

## Безпека та права доступу

- Усі системні операції (\`Process\`, файлова система, реєстр, P/Invoke) обгорнуті в \`try/catch\` і повертають \`SafeResult<T>\`.
- Небезпечні дії (Kill процесу, видалення файлів, правка реєстру, \`bcdboot\`, Shredder) вимагають явного підтвердження через \`ConfirmationDialogService\`.
- Завершення критичних системних процесів PID 0 і PID 4 заблоковано.
- Функції перевірки \`sethc.exe\` / \`utilman.exe\` реалізовані виключно як перевірка цілісності та SFC-відновлення.
- За замовчуванням \`app.manifest\` використовує \`asInvoker\`; для правок \`HKLM\`, \`BootExecute\` і BCD запускайте застосунок **від імені адміністратора**.
`,
  },
];
