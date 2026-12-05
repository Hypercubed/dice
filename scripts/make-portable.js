const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const srcDir = path.join(root, 'dist', 'dice');
const outDir = path.join(root, 'dist-portable', 'DICE');
const appDir = path.join(outDir, 'app');

if (!fs.existsSync(srcDir)) {
  console.error(`Missing ${srcDir}. Run "npm run build" first.`);
  process.exit(1);
}

fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(appDir, { recursive: true });
fs.cpSync(srcDir, appDir, { recursive: true });

fs.writeFileSync(
  path.join(outDir, 'Start-DICE.ps1'),
  `$AppDir = Join-Path $PSScriptRoot 'app'
$Port = 8080
foreach ($p in @(8080, 8000, 8765, 4321)) {
  try {
    $t = New-Object System.Net.Sockets.TcpClient
    $t.Connect('127.0.0.1', $p)
    $t.Close()
  } catch { $Port = $p; break }
}
$Url = "http://127.0.0.1:$Port/"
$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add($Url)
try { $listener.Start() } catch {
  Write-Host "Could not bind to $Url (admin rights or port in use). Try another port." -ForegroundColor Red
  Read-Host 'Press Enter to exit'
  exit 1
}
Write-Host "DICE running at $Url  (leave this window open, Ctrl+C to stop)" -ForegroundColor Green
Start-Process $Url
$Mimes = @{ '.html'='text/html'; '.js'='text/javascript'; '.css'='text/css'; '.json'='application/json'; '.webmanifest'='application/manifest+json'; '.png'='image/png'; '.ico'='image/x-icon'; '.woff'='font/woff'; '.woff2'='font/woff2'; '.txt'='text/plain' }
while ($listener.IsListening) {
  $ctx = $listener.GetContext()
  $rel = $ctx.Request.Url.LocalPath.TrimStart('/') -replace '/', [IO.Path]::DirectorySeparatorChar
  if ([string]::IsNullOrEmpty($rel)) { $rel = 'index.html' }
  $file = Join-Path $AppDir $rel
  if ((Test-Path $file -PathType Container)) { $file = Join-Path $file 'index.html' }
  if (Test-Path $file -PathType Leaf) {
    $ext = [IO.Path]::GetExtension($file).ToLower()
    $ctx.Response.ContentType = if ($Mimes.ContainsKey($ext)) { $Mimes[$ext] } else { 'application/octet-stream' }
    $bytes = [IO.File]::ReadAllBytes($file)
    $ctx.Response.ContentLength64 = $bytes.Length
    $ctx.Response.OutputStream.Write($bytes, 0, $bytes.Length)
  } else {
    $ctx.Response.StatusCode = 404
    $msg = [Text.Encoding]::UTF8.GetBytes('Not found')
    $ctx.Response.OutputStream.Write($msg, 0, $msg.Length)
  }
  $ctx.Response.OutputStream.Close()
}
`
);

fs.writeFileSync(
  path.join(outDir, 'Start-DICE.bat'),
  `@echo off\r\npowershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0Start-DICE.ps1"\r\npause\r\n`
);

fs.writeFileSync(
  path.join(outDir, 'start-dice.sh'),
  `#!/bin/sh
cd "$(dirname "$0")/app" || exit 1
PORT=8080
for p in 8080 8000 8765 4321; do
  if ! (python3 -c "import socket;s=socket.socket();s.bind(('127.0.0.1',$p))" 2>/dev/null); then PORT=$p; break; fi
done
echo "DICE running at http://127.0.0.1:$PORT/  (Ctrl+C to stop)"
(python3 -m webbrowser "http://127.0.0.1:$PORT/" 2>/dev/null || xdg-open "http://127.0.0.1:$PORT/" 2>/dev/null || open "http://127.0.0.1:$PORT/" 2>/dev/null) &
python3 -m http.server "$PORT" --bind 127.0.0.1
`
);
fs.chmodSync(path.join(outDir, 'start-dice.sh'), 0o755);

fs.writeFileSync(
  path.join(outDir, 'README.txt'),
  `DICE - portable offline copy
===========================
1. Copy this DICE folder to your USB drive.
2. Windows: double-click Start-DICE.bat
   Mac/Linux: double-click (or run ./start-dice.sh)
3. Your browser opens DICE. Leave the black window open while you use it.
No internet, no install needed. Your data never leaves this machine.
`
);

console.log(`Portable app written to ${outDir}`);
console.log('Copy the DICE folder to USB. Launch with Start-DICE.bat (Windows) or start-dice.sh (Mac/Linux).');
