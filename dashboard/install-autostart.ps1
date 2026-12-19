# Makes Render Control start by itself every time you sign in to Windows, then starts it now.
# Undo: delete "Render Control.lnk" from shell:startup (Win+R, type shell:startup).
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$startup = [Environment]::GetFolderPath('Startup')
$lnk = Join-Path $startup 'Render Control.lnk'
$ws = New-Object -ComObject WScript.Shell
$s = $ws.CreateShortcut($lnk)
$s.TargetPath = "$env:WINDIR\System32\wscript.exe"
$s.Arguments = '"' + (Join-Path $here 'run-hidden.vbs') + '"'
$s.WorkingDirectory = $here
$s.Description = 'Render Control dashboard (http://jarvis.localhost)'
$s.Save()
Write-Host "Autostart shortcut: $lnk"
$busy = Get-NetTCPConnection -LocalPort 4545 -State Listen -ErrorAction SilentlyContinue
if ($busy) { Write-Host 'Render Control is already running.' } else { Start-Process wscript.exe -ArgumentList ('"' + (Join-Path $here 'run-hidden.vbs') + '"'); Start-Sleep 2; Write-Host 'Started.' }
Write-Host 'Open http://jarvis.localhost'
