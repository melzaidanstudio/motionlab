@echo off
rem Builds terbatas.exe with the C# compiler that ships with Windows (.NET Framework 4).
"%WINDIR%\Microsoft.NET\Framework64\v4.0.30319\csc.exe" /nologo /optimize /target:exe /out:"%~dp0terbatas.exe" "%~dp0terbatas.cs"
