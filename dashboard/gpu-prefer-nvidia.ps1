# Tells Windows to run the video tools on the NVIDIA RTX GPU instead of the Intel integrated graphics.
# Same as Settings > System > Display > Graphics > (app) > "High performance". Per user, no admin needed.
# Undo: run with -Undo.
param([switch]$Undo)
$key = 'HKCU:\Software\Microsoft\DirectX\UserGpuPreferences'
$apps = @(
  "$env:USERPROFILE\.cache\hyperframes\chrome\chrome-headless-shell\win64-152.0.7977.30\chrome-headless-shell-win64\chrome-headless-shell.exe",
  "$env:LOCALAPPDATA\ms-playwright\chromium_headless_shell-1260\chrome-headless-shell-win64\chrome-headless-shell.exe",
  'C:\Program Files\nodejs\node.exe'
)
$ff = (Get-Command ffmpeg -ErrorAction SilentlyContinue).Source
if ($ff) { $apps += $ff }
if (-not (Test-Path $key)) { New-Item -Path $key -Force | Out-Null }
foreach ($a in $apps) {
  if (-not (Test-Path $a)) { Write-Host "skip (not found): $a"; continue }
  if ($Undo) { Remove-ItemProperty -Path $key -Name $a -ErrorAction SilentlyContinue; Write-Host "removed: $a" }
  else { Set-ItemProperty -Path $key -Name $a -Value 'GpuPreference=2;'; Write-Host "high performance GPU: $a" }
}
