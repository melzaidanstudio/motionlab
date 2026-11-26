' Membuka motionlab tanpa jendela CMD: menyalakan server (kalau belum) lalu membuka jendela aplikasi.
Set fso = CreateObject("Scripting.FileSystemObject")
Set sh = CreateObject("WScript.Shell")
folder = fso.GetParentFolderName(WScript.ScriptFullName)
node = sh.ExpandEnvironmentStrings("%ProgramFiles%") & "\nodejs\node.exe"
If Not fso.FileExists(node) Then node = "node"
sh.CurrentDirectory = folder
sh.Run """" & node & """ """ & folder & "\app\server.js""", 0, False
