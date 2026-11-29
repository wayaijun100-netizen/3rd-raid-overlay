# Kabaddi vMix — original FX launcher V2 (Windows x64)

This folder contains the V2 launcher source, build and update scripts, and all nine vMix commands. The main AI Studio application and graphics remain untouched. The EXE is not checked into Git.

## Build

Install Go 1.23 or newer, then double-click Build-Windows.cmd from this folder. It compiles Kabaddi-vMix.exe. No GitHub Actions are required. The EXE is unsigned.

## Run

Close the old launcher first. Double-click Kabaddi-vMix.exe. The first run downloads portable Node.js and the latest main branch, fixes the esbuild dependency locally, restricts the server to localhost and builds the original frontend. Internet is required for the first setup and updates; later launches reuse the cache. Keep the console open during the match.

- Control panel: http://127.0.0.1:3000/
- vMix output: http://127.0.0.1:3000/?mode=overlay
- Health: http://127.0.0.1:3000/api/health

In vMix add a Web Browser input, set 1920 x 1080 (or your production size), and put it on an unused overlay channel. Keep that overlay enabled without a vMix timeout. The original server handles expiration; each event defaults to three seconds. The countdown banners are manually triggered, not a running clock.

## Keyboard shortcuts

Add each text file in vMix-Scripts to Settings > Scripting, using its filename without .vb.txt as the script name. Then Settings > Shortcuts > Add, choose ScriptStart and the corresponding script name.

| Key | Script | API action |
|---|---|---|
| F6 | Kabaddi_DoOrDie | do_or_die |
| F7 | Kabaddi_SuperTackle | super_tackle |
| F8 | Kabaddi_Timeout | timeout |
| F9 | Kabaddi_Clear | clear |
| NumPad 5 | Kabaddi_Last5Min | last_5_min |
| NumPad 4 | Kabaddi_Last4Min | last_4_min |
| NumPad 3 | Kabaddi_Last3Min | last_3_min |
| NumPad 2 | Kabaddi_Last2Min | last_2_min |
| NumPad 1 | Kabaddi_Last1Min | last_1_min |

Turn Num Lock on and avoid conflicting shortcuts. If your edition lacks scripting, add a separate OFF AIR browser input at http://127.0.0.1:3000/vmix-command.html. Assign BrowserNavigate shortcuts to the full URL with ?action= followed by the API action from the table. Test repeated triggers before going live.

## Updates

Close the launcher and run Update-from-GitHub.cmd. V2 uses %LOCALAPPDATA%\KabaddiVmixLauncher-v1\app-v2 and reuses the portable Node runtime. Updating moves the previous app to a timestamped backup and downloads/builds main. If the update fails, the previous build is available in that backup folder; restore it manually while the launcher is stopped. Avoid updating during a tournament.

This engine uses port 3000; the separate Fixtures Engine uses port 3001.

## Testing

From Source, run go test main.go main_test.go and node test-commands.cjs. The Go tests cover the local dependency fix, archive extraction and countdown source validation. The JS tests simulate the nine command mappings and repeat triggers. These do not replace Windows and vMix live-output tests. Three.js rendering requires compatible browser/WebGL support; external resources may require internet.
