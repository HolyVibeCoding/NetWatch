import { SolutionFile } from './projectTypes';

export const csharpWinReAndCiFiles: SolutionFile[] = [
  {
    path: '.github/workflows/exe.yml',
    name: 'exe.yml',
    folder: '.github/workflows',
    language: 'markdown',
    stage: 'Stage 1',
    module: 'GitHub Actions',
    summary: 'GitHub Actions workflow для автоматичного білду Windows EXE інсталятора (NetWatch-v4-Setup-x64.exe через Inno Setup 6), портативного single-file NetWatch.exe (WinRE/WinPE), SHA-256 та публікації релізу.',
    content: `name: Build NetWatch v4 EXE & Installer

on:
  push:
    branches: [ main, master ]
    tags: [ 'v*' ]
  pull_request:
    branches: [ main, master ]
  workflow_dispatch:
    inputs:
      app_version:
        description: 'App version for installer (e.g. 4.0.0)'
        required: false
        default: '4.0.0'

permissions:
  contents: write

jobs:
  build-windows-exe:
    runs-on: windows-latest

    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Setup .NET 8 SDK
        uses: actions/setup-dotnet@v4
        with:
          dotnet-version: '8.0.x'

      - name: Resolve version
        id: ver
        shell: pwsh
        run: |
          if ("\${{ github.ref }}" -match "^refs/tags/v([0-9]+\\.[0-9]+\\.[0-9]+)") {
            $v = $Matches[1]
          } elseif ("\${{ github.event.inputs.app_version }}" -match "^([0-9]+\\.[0-9]+\\.[0-9]+)") {
            $v = $Matches[1]
          } else {
            $v = "4.0.\${{ github.run_number }}"
          }
          echo "version=$v" >> $env:GITHUB_OUTPUT

      - name: Restore NuGet dependencies
        run: dotnet restore NetWatch.sln

      - name: Build Release configuration
        run: dotnet build NetWatch.sln -c Release --no-restore

      - name: Publish Standalone Single-File EXE (WinRE / WinPE ready)
        shell: pwsh
        run: |
          dotnet publish src/NetWatch.App/NetWatch.App.csproj \`
            -c Release \`
            -r win-x64 \`
            --self-contained true \`
            -p:PublishSingleFile=true \`
            -p:IncludeNativeLibrariesForSelfExtract=true \`
            -p:EnableCompressionInSingleFile=true \`
            -p:DebugType=None \`
            -p:DebugSymbols=false \`
            -p:Version=\${{ steps.ver.outputs.version }} \`
            -o publish/win-x64-standalone

      - name: Publish Self-Contained App Folder for Installer
        shell: pwsh
        run: |
          dotnet publish src/NetWatch.App/NetWatch.App.csproj \`
            -c Release \`
            -r win-x64 \`
            --self-contained true \`
            -p:DebugType=None \`
            -p:DebugSymbols=false \`
            -p:Version=\${{ steps.ver.outputs.version }} \`
            -o publish/win-x64-installer-src

      - name: Publish Compact Framework-Dependent EXE
        shell: pwsh
        run: |
          dotnet publish src/NetWatch.App/NetWatch.App.csproj \`
            -c Release \`
            -r win-x64 \`
            --self-contained false \`
            -p:PublishSingleFile=true \`
            -p:IncludeNativeLibrariesForSelfExtract=true \`
            -p:DebugType=None \`
            -p:DebugSymbols=false \`
            -p:Version=\${{ steps.ver.outputs.version }} \`
            -o publish/win-x64-compact
          Get-ChildItem publish/win-x64-compact

      - name: Ensure Inno Setup 6 is installed
        shell: pwsh
        run: |
          $iscc = "C:\\Program Files (x86)\\Inno Setup 6\\ISCC.exe"
          if (-not (Test-Path $iscc)) {
            $cmd = Get-Command ISCC.exe -ErrorAction SilentlyContinue
            if ($cmd) { $iscc = $cmd.Source }
          }
          if (-not (Test-Path $iscc)) {
            choco install innosetup -y --no-progress
            $iscc = "C:\\Program Files (x86)\\Inno Setup 6\\ISCC.exe"
            if (-not (Test-Path $iscc)) {
              $cmd = Get-Command ISCC.exe -ErrorAction SilentlyContinue
              if ($cmd) { $iscc = $cmd.Source }
            }
          }
          if (-not (Test-Path $iscc)) {
            throw "Inno Setup compiler (ISCC.exe) not found."
          }
          "ISCC_PATH=$iscc" >> $env:GITHUB_ENV

      - name: Build Windows EXE Installer (Inno Setup)
        shell: pwsh
        run: |
          $iscc = $env:ISCC_PATH
          $innoDir = Split-Path $iscc -Parent
          $issPath = (Resolve-Path "installer\\NetWatch.iss").Path
          $issText = Get-Content $issPath -Raw
          if (-not (Test-Path (Join-Path $innoDir "Languages\\Ukrainian.isl"))) {
            $issText = $issText -replace '(?m)^Name: "ukrainian";.*\\r?\\n?', ''
          }
          if (-not (Test-Path (Join-Path $innoDir "Languages\\Russian.isl"))) {
            $issText = $issText -replace '(?m)^Name: "russian";.*\\r?\\n?', ''
          }
          Set-Content -Path $issPath -Value $issText -Encoding utf8

          $srcDir = (Resolve-Path "publish/win-x64-installer-src").Path
          $outDir = (Resolve-Path "publish").Path
          & $iscc \`
            "/DMyAppVersion=\${{ steps.ver.outputs.version }}" \`
            "/DSourceDir=$srcDir" \`
            "/DOutputDir=$outDir" \`
            "$issPath"
          if ($LASTEXITCODE -ne 0) {
            throw "ISCC.exe failed with exit code $LASTEXITCODE"
          }
          if (-not (Test-Path "publish/NetWatch-v4-Setup-x64.exe")) {
            throw "NetWatch-v4-Setup-x64.exe was not generated."
          }

      - name: Package All 3 EXEs & SHA-256 Checksums
        shell: pwsh
        run: |
          Copy-Item publish/win-x64-standalone/NetWatch.exe publish/NetWatch-v4-win-x64-WinRE.exe -Force
          Copy-Item publish/win-x64-compact/NetWatch.exe publish/NetWatch-v4-win-x64-Compact.exe -Force

          $files = @(
            "publish/NetWatch-v4-Setup-x64.exe",
            "publish/NetWatch-v4-win-x64-WinRE.exe",
            "publish/NetWatch-v4-win-x64-Compact.exe"
          )
          $lines = foreach ($f in $files) {
            $h = (Get-FileHash $f -Algorithm SHA256).Hash
            $name = Split-Path $f -Leaf
            "SHA256 ($name) = $h"
          }
          $lines | Out-File -Encoding utf8 publish/SHA256SUMS.txt
          Get-Content publish/SHA256SUMS.txt

      - name: Upload Artifact 1 - Windows Installer EXE
        uses: actions/upload-artifact@v4
        with:
          name: NetWatch-v4-Setup-x64
          path: |
            publish/NetWatch-v4-Setup-x64.exe
            publish/SHA256SUMS.txt
          retention-days: 30

      - name: Upload Artifact 2 - Portable WinRE EXE
        uses: actions/upload-artifact@v4
        with:
          name: NetWatch-v4-WinRE-x64
          path: |
            publish/NetWatch-v4-win-x64-WinRE.exe
            publish/SHA256SUMS.txt
          retention-days: 30

      - name: Upload Artifact 3 - Compact EXE
        uses: actions/upload-artifact@v4
        with:
          name: NetWatch-v4-Compact-x64
          path: |
            publish/NetWatch-v4-win-x64-Compact.exe
            publish/SHA256SUMS.txt
          retention-days: 30

      - name: Publish GitHub Release (Tag or Main / Manual)
        if: github.event_name != 'pull_request' && (startsWith(github.ref, 'refs/tags/v') || github.ref == 'refs/heads/main' || github.ref == 'refs/heads/master' || github.event_name == 'workflow_dispatch')
        uses: softprops/action-gh-release@v2
        with:
          tag_name: \${{ startsWith(github.ref, 'refs/tags/v') && github.ref_name || format('v{0}', steps.ver.outputs.version) }}
          name: NetWatch v\${{ steps.ver.outputs.version }}
          files: |
            publish/NetWatch-v4-Setup-x64.exe
            publish/NetWatch-v4-win-x64-WinRE.exe
            publish/NetWatch-v4-win-x64-Compact.exe
            publish/SHA256SUMS.txt
          generate_release_notes: true
`,
  },
  {
    path: 'installer/NetWatch.iss',
    name: 'NetWatch.iss',
    folder: 'installer',
    language: 'markdown',
    stage: 'Stage 1',
    module: 'Windows Installer',
    summary: 'Скрипт Inno Setup 6 для створення повноцінного Windows-інсталятора NetWatch-v4-Setup-x64.exe (меню «Пуск», ярлик на робочому столі, деінсталятор, self-contained .NET 8).',
    content: `; NetWatch v4 — Windows x64 Installer Script (Inno Setup 6)
#ifndef MyAppVersion
  #define MyAppVersion "4.0.0"
#endif
#ifndef SourceDir
  #define SourceDir "..\\publish\\win-x64-installer-src"
#endif
#ifndef OutputDir
  #define OutputDir "..\\publish"
#endif

#define MyAppName "NetWatch v4"
#define MyAppPublisher "NetWatch Project"
#define MyAppExeName "NetWatch.exe"

[Setup]
AppId={{8F9B3C12-7E4A-4B28-9A1D-20264E74A7C4}
AppName={#MyAppName}
AppVersion={#MyAppVersion}
AppVerName={#MyAppName} ({#MyAppVersion})
AppPublisher={#MyAppPublisher}
DefaultDirName={autopf}\\NetWatch v4
DefaultGroupName={#MyAppName}
DisableProgramGroupPage=yes
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
PrivilegesRequired=admin
OutputDir={#OutputDir}
OutputBaseFilename=NetWatch-v4-Setup-x64
Compression=lzma2/ultra64
SolidCompression=yes
WizardStyle=modern
UninstallDisplayIcon={app}\\{#MyAppExeName}
VersionInfoVersion={#MyAppVersion}

[Languages]
Name: "english"; MessagesFile: "compiler:Default.isl"
Name: "ukrainian"; MessagesFile: "compiler:Languages\\Ukrainian.isl"
Name: "russian"; MessagesFile: "compiler:Languages\\Russian.isl"

[Tasks]
Name: "desktopicon"; Description: "{cm:CreateDesktopIcon}"; GroupDescription: "{cm:AdditionalIcons}"

[Files]
Source: "{#SourceDir}\\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs

[Icons]
Name: "{group}\\{#MyAppName}"; Filename: "{app}\\{#MyAppExeName}"
Name: "{group}\\{cm:UninstallProgram,{#MyAppName}}"; Filename: "{uninstallexe}"
Name: "{autodesktop}\\{#MyAppName}"; Filename: "{app}\\{#MyAppExeName}"; Tasks: desktopicon

[Run]
Filename: "{app}\\{#MyAppExeName}"; Description: "{cm:LaunchProgram,{#StringChange(MyAppName, '&', '&&')}}"; Flags: nowait postinstall skipifsilent
`,
  },
  {
    path: 'scripts/publish-winre.ps1',
    name: 'publish-winre.ps1',
    folder: 'scripts',
    language: 'markdown',
    stage: 'Stage 1',
    module: 'WinRE / WinPE',
    summary: 'Локальний PowerShell-скрипт для збірки портативного NetWatch.exe (self-contained, без залежності від встановленого .NET у WinRE) та копіювання на флешку.',
    content: `# Локальна збірка портативного NetWatch.exe для Windows Recovery Environment (WinRE / WinPE)
param(
    [string]$OutputDir = ".\\publish\\winre-x64",
    [string]$UsbDrive = ""
)

$ErrorActionPreference = "Stop"

Write-Host "Збірка NetWatch v4 Standalone Single-File (win-x64)..." -ForegroundColor Cyan

dotnet publish "src/NetWatch.App/NetWatch.App.csproj" \`
    -c Release \`
    -r win-x64 \`
    --self-contained true \`
    -p:PublishSingleFile=true \`
    -p:IncludeNativeLibrariesForSelfExtract=true \`
    -p:EnableCompressionInSingleFile=true \`
    -p:DebugType=None \`
    -p:DebugSymbols=false \`
    -o $OutputDir

$exePath = Join-Path $OutputDir "NetWatch.exe"
$hash = (Get-FileHash $exePath -Algorithm SHA256).Hash
Write-Host "Готово: $exePath" -ForegroundColor Green
Write-Host "SHA-256: $hash" -ForegroundColor DarkGray

if ($UsbDrive -ne "" -and (Test-Path $UsbDrive)) {
    $dest = Join-Path $UsbDrive "NetWatch"
    New-Item -ItemType Directory -Force -Path $dest | Out-Null
    Copy-Item $exePath (Join-Path $dest "NetWatch.exe") -Force
    Write-Host "Скопійовано на носій відновлення: $dest\\NetWatch.exe" -ForegroundColor Green
    Write-Host "У WinRE запустіть командний рядок і виконайте: $dest\\NetWatch.exe"
}
`,
  },
  {
    path: 'src/NetWatch.Core/Services/Modules/WinReEnvironmentService.cs',
    name: 'WinReEnvironmentService.cs',
    folder: 'src/NetWatch.Core/Services/Modules',
    language: 'csharp',
    stage: 'Stage 1',
    module: 'WinRE / WinPE',
    summary: 'Автовизначення середовища відновлення (WinRE / WinPE), пошук офлайн-інсталяцій Windows на всіх дисках (C:-Z:) та безпечна робота без мережі.',
    content: `using System.Diagnostics;
using Microsoft.Win32;
using NetWatch.Core.Models;

namespace NetWatch.Core.Services.Modules;

public sealed record OfflineWindowsInstallation(
    string DriveRoot,
    string WindowsDirectory,
    string System32Directory,
    string SoftwareHivePath,
    string SystemHivePath,
    bool IsActiveOs
);

public sealed class WinReEnvironmentService
{
    public bool IsRunningInWinReOrWinPe()
    {
        try
        {
            string sysRoot = Environment.GetEnvironmentVariable("SystemRoot") ?? string.Empty;
            if (sysRoot.StartsWith("X:\\\\", StringComparison.OrdinalIgnoreCase))
                return true;

            using var key = Registry.LocalMachine.OpenSubKey(@"SYSTEM\\CurrentControlSet\\Control\\MiniNT");
            return key is not null;
        }
        catch
        {
            return false;
        }
    }

    public IReadOnlyList<OfflineWindowsInstallation> DiscoverWindowsInstallations()
    {
        var results = new List<OfflineWindowsInstallation>();
        string activeWin = Environment.GetFolderPath(Environment.SpecialFolder.Windows);

        foreach (var drive in DriveInfo.GetDrives())
        {
            try
            {
                if (!drive.IsReady || drive.DriveType is not (DriveType.Fixed or DriveType.Removable))
                    continue;

                string winDir = Path.Combine(drive.RootDirectory.FullName, "Windows");
                string sys32 = Path.Combine(winDir, "System32");
                string configDir = Path.Combine(sys32, "config");

                if (!File.Exists(Path.Combine(sys32, "ntoskrnl.exe")))
                    continue;

                results.Add(new OfflineWindowsInstallation(
                    drive.RootDirectory.FullName,
                    winDir,
                    sys32,
                    Path.Combine(configDir, "SOFTWARE"),
                    Path.Combine(configDir, "SYSTEM"),
                    string.Equals(winDir.TrimEnd('\\\\'), activeWin.TrimEnd('\\\\'), StringComparison.OrdinalIgnoreCase)
                ));
            }
            catch
            {
                // Ігноруємо зашифровані BitLocker або недоступні томи
            }
        }

        return results;
    }

    public SafeResult<string> MountOfflineHives(OfflineWindowsInstallation target, string prefix = "NW_Offline")
    {
        if (target.IsActiveOs)
            return SafeResult<string>.Fail("Активну ОС не потрібно монтувати як офлайн-реєстр.");

        try
        {
            RunReg($"load HKLM\\\\{prefix}_SOFTWARE \\"{target.SoftwareHivePath}\\"");
            RunReg($"load HKLM\\\\{prefix}_SYSTEM \\"{target.SystemHivePath}\\"");
            return SafeResult<string>.Ok($"Змонтовано HKLM\\\\{prefix}_SOFTWARE та HKLM\\\\{prefix}_SYSTEM");
        }
        catch (Exception ex)
        {
            return SafeResult<string>.Fail($"Помилка монтування офлайн-кущів: {ex.Message}");
        }
    }

    public SafeResult<bool> UnmountOfflineHives(string prefix = "NW_Offline")
    {
        try
        {
            RunReg($"unload HKLM\\\\{prefix}_SOFTWARE");
            RunReg($"unload HKLM\\\\{prefix}_SYSTEM");
            return SafeResult<bool>.Ok(true);
        }
        catch (Exception ex)
        {
            return SafeResult<bool>.Fail($"Помилка розмонтування: {ex.Message}");
        }
    }

    private static void RunReg(string args)
    {
        using var p = Process.Start(new ProcessStartInfo("reg.exe", args)
        {
            RedirectStandardOutput = true,
            RedirectStandardError = true,
            UseShellExecute = false,
            CreateNoWindow = true
        });
        p?.WaitForExit(10000);
    }
}
`,
  },
  {
    path: 'src/NetWatch.App/ViewModels/MiniGamesViewModel.cs',
    name: 'MiniGamesViewModel.cs',
    folder: 'src/NetWatch.App/ViewModels',
    language: 'csharp',
    stage: 'Stage 2',
    module: 'Міні-ігри',
    summary: 'Офлайн-модуль міні-ігор (Сапер, Змійка, 2048) для WPF-застосунку під час тривалого виконання SFC / DISM / CHKDSK у WinRE.',
    content: `using System.Collections.ObjectModel;
using CommunityToolkit.Mvvm.ComponentModel;
using CommunityToolkit.Mvvm.Input;

namespace NetWatch.App.ViewModels;

public sealed partial class MineCell : ObservableObject
{
    public int Row { get; init; }
    public int Col { get; init; }
    public bool IsMine { get; set; }
    public int AdjacentMines { get; set; }

    [ObservableProperty] private bool _isRevealed;
    [ObservableProperty] private bool _isFlagged;
    [ObservableProperty] private string _displayText = string.Empty;
}

public sealed partial class MiniGamesViewModel : ObservableObject
{
    private const int Size = 9;
    private const int MineCount = 10;
    private bool _gameOver;

    public ObservableCollection<MineCell> Cells { get; } = [];

    [ObservableProperty] private int _minesweeperFlagsLeft = MineCount;
    [ObservableProperty] private string _statusNote = "Сапер 9×9 (офлайн для WinRE) · ЛКМ відкрити · ПКМ прапорець";

    public MiniGamesViewModel()
    {
        NewGame();
    }

    [RelayCommand]
    private void NewGame()
    {
        _gameOver = false;
        MinesweeperFlagsLeft = MineCount;
        StatusNote = "Гра триває — знайдіть усі 10 мін!";
        Cells.Clear();

        for (int r = 0; r < Size; r++)
        {
            for (int c = 0; c < Size; c++)
            {
                Cells.Add(new MineCell { Row = r, Col = c });
            }
        }

        var rng = Random.Shared;
        int placed = 0;
        while (placed < MineCount)
        {
            int idx = rng.Next(Cells.Count);
            if (!Cells[idx].IsMine)
            {
                Cells[idx].IsMine = true;
                placed++;
            }
        }

        for (int r = 0; r < Size; r++)
        {
            for (int c = 0; c < Size; c++)
            {
                var cell = Cells[r * Size + c];
                if (cell.IsMine) continue;
                int count = 0;
                for (int dr = -1; dr <= 1; dr++)
                {
                    for (int dc = -1; dc <= 1; dc++)
                    {
                        int nr = r + dr, nc = c + dc;
                        if (nr >= 0 && nr < Size && nc >= 0 && nc < Size && Cells[nr * Size + nc].IsMine)
                            count++;
                    }
                }
                cell.AdjacentMines = count;
            }
        }
    }

    [RelayCommand]
    private void RevealCell(MineCell? cell)
    {
        if (_gameOver || cell is null || cell.IsRevealed || cell.IsFlagged) return;

        if (cell.IsMine)
        {
            _gameOver = true;
            foreach (var c in Cells.Where(x => x.IsMine))
            {
                c.IsRevealed = true;
                c.DisplayText = "*";
            }
            StatusNote = "Вибух! Натисніть «Нова гра».";
            return;
        }

        FloodReveal(cell.Row, cell.Col);
        if (Cells.Count(x => !x.IsMine && !x.IsRevealed) == 0)
        {
            _gameOver = true;
            StatusNote = "Перемога! Усі безпечні клітинки відкрито.";
        }
    }

    [RelayCommand]
    private void ToggleFlag(MineCell? cell)
    {
        if (_gameOver || cell is null || cell.IsRevealed) return;
        cell.IsFlagged = !cell.IsFlagged;
        cell.DisplayText = cell.IsFlagged ? "F" : string.Empty;
        MinesweeperFlagsLeft = MineCount - Cells.Count(x => x.IsFlagged);
    }

    private void FloodReveal(int r, int c)
    {
        if (r < 0 || r >= Size || c < 0 || c >= Size) return;
        var cell = Cells[r * Size + c];
        if (cell.IsRevealed || cell.IsFlagged || cell.IsMine) return;

        cell.IsRevealed = true;
        cell.DisplayText = cell.AdjacentMines > 0 ? cell.AdjacentMines.ToString() : "·";

        if (cell.AdjacentMines == 0)
        {
            for (int dr = -1; dr <= 1; dr++)
                for (int dc = -1; dc <= 1; dc++)
                    if (dr != 0 || dc != 0) FloodReveal(r + dr, c + dc);
        }
    }
}
`,
  },
];
