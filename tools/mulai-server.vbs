' Menyalakan server motionlab tanpa membuka jendela (dipakai saat memasang pembaruan).
Set fso = CreateObject("Scripting.FileSystemObject")
Set sh = CreateObject("WScript.Shell")
folder = fso.GetParentFolderName(fso.GetParentFolderName(WScript.ScriptFullName))
node = sh.ExpandEnvironmentStrings("%ProgramFiles%") & "\nodejs\node.exe"
If Not fso.FileExists(node) Then node = "node"
sh.CurrentDirectory = folder
sh.Run """" & node & """ """ & folder & "\app\server.js"" --no-window", 0, False
