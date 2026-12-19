' Starts Render Control with no window. Used by the Startup shortcut so the dashboard is always running.
Set fso = CreateObject("Scripting.FileSystemObject")
here = fso.GetParentFolderName(WScript.ScriptFullName)
Set sh = CreateObject("WScript.Shell")
sh.CurrentDirectory = here
sh.Run "cmd /c node server.mjs >> data\server.log 2>&1", 0, False
