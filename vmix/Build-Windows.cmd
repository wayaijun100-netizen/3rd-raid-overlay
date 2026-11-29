@echo off
setlocal
cd /d "%~dp0Source"
set GOOS=windows
set GOARCH=amd64
set CGO_ENABLED=0
go build -trimpath -ldflags="-s -w" -o ..\Kabaddi-vMix.exe main.go
exit /b %errorlevel%
