package main

import (
	"archive/zip"
	"bufio"
	"crypto/sha256"
	_ "embed"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net"
	"net/http"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"time"
)

//go:embed vmix-command.html
var commandPage []byte

const nodeVersion = "v24.22.3"
const nodeHash = "e612af99f626ab415ea225af6bce5c971feb448cb5cae250bb1c3fa50c5f7d9f"
const repoURL = "https://codeload.github.com/wayaijun100-netizen/3rd-raid-overlay/zip/refs/heads/main"
const baseURL = "http://127.0.0.1:3000"

var client = &http.Client{Timeout: 12 * time.Minute}

func exists(p string) bool { _, e := os.Stat(p); return e == nil }
func download(url, dest, checksum string) error {
	fmt.Println("Downloading:", url)
	r, e := client.Get(url)
	if e != nil {
		return e
	}
	defer r.Body.Close()
	if r.StatusCode != 200 {
		return fmt.Errorf("download HTTP %d", r.StatusCode)
	}
	f, e := os.Create(dest + ".part")
	if e != nil {
		return e
	}
	defer os.Remove(dest + ".part")
	h := sha256.New()
	n, e := io.Copy(io.MultiWriter(f, h), io.LimitReader(r.Body, 1024*1024*1024+1))
	ce := f.Close()
	if e != nil {
		return e
	}
	if ce != nil {
		return ce
	}
	if n > 1024*1024*1024 {
		return errors.New("download exceeded 1 GiB limit")
	}
	if checksum != "" && fmt.Sprintf("%x", h.Sum(nil)) != checksum {
		return errors.New("Node archive checksum mismatch")
	}
	return os.Rename(dest+".part", dest)
}
func unpack(src, dest string) error {
	z, e := zip.OpenReader(src)
	if e != nil {
		return e
	}
	defer z.Close()
	if e = os.MkdirAll(dest, 0755); e != nil {
		return e
	}
	for _, f := range z.File {
		name := strings.ReplaceAll(f.Name, "\\", "/")
		parts := strings.SplitN(name, "/", 2)
		if len(parts) < 2 || parts[1] == "" {
			continue
		}
		rel := filepath.FromSlash(parts[1])
		if !filepath.IsLocal(rel) || strings.Contains(rel, ":") || f.Mode()&os.ModeSymlink != 0 {
			return fmt.Errorf("unsafe zip path: %s", name)
		}
		p := filepath.Join(dest, rel)
		if f.FileInfo().IsDir() {
			if e = os.MkdirAll(p, 0755); e != nil {
				return e
			}
			continue
		}
		if e = os.MkdirAll(filepath.Dir(p), 0755); e != nil {
			return e
		}
		r, e := f.Open()
		if e != nil {
			return e
		}
		w, e := os.OpenFile(p, os.O_CREATE|os.O_TRUNC|os.O_WRONLY, 0644)
		if e != nil {
			r.Close()
			return e
		}
		_, e = io.Copy(w, r)
		ce := w.Close()
		r.Close()
		if e != nil {
			return e
		}
		if ce != nil {
			return ce
		}
	}
	return nil
}
func prepareSource(app string) error {
	p := filepath.Join(app, "package.json")
	b, e := os.ReadFile(p)
	if e != nil {
		return e
	}
	var pkg map[string]any
	if e = json.Unmarshal(b, &pkg); e != nil {
		return e
	}
	dev, ok := pkg["devDependencies"].(map[string]any)
	if !ok {
		return errors.New("missing devDependencies")
	}
	dev["esbuild"] = "^0.28.0"
	b, e = json.MarshalIndent(pkg, "", "  ")
	if e != nil {
		return e
	}
	if e = os.WriteFile(p, b, 0644); e != nil {
		return e
	}
	p = filepath.Join(app, "server.ts")
	b, e = os.ReadFile(p)
	if e != nil {
		return e
	}
	s := string(b)
	if strings.Contains(s, "app.listen(PORT, '0.0.0.0'") {
		s = strings.Replace(s, "app.listen(PORT, '0.0.0.0'", "app.listen(PORT, '127.0.0.1'", 1)
	} else if !strings.Contains(s, "app.listen(PORT, '127.0.0.1'") {
		return errors.New("server source changed; cannot safely restrict listener to localhost")
	}
	return os.WriteFile(p, []byte(s), 0644)
}

// Guard against downloading a stale revision that lacks the countdown API.
func verifyCountdownSource(app string) error {
	for _, rel := range []string{"server.ts", "src/types/kabaddi.ts"} {
		b, err := os.ReadFile(filepath.Join(app, filepath.FromSlash(rel)))
		if err != nil {
			return err
		}
		for n := 1; n <= 5; n++ {
			event := fmt.Sprintf("last_%d_min", n)
			if !strings.Contains(string(b), "'"+event+"'") && !strings.Contains(string(b), `"`+event+`"`) {
				return fmt.Errorf("GitHub source missing %s in %s; check that AI Studio changes were pushed to main, then launch again", event, rel)
			}
		}
	}
	return nil
}
func environment(nodeDir, mode string) []string {
	var env []string
	for _, v := range os.Environ() {
		k := strings.ToUpper(strings.SplitN(v, "=", 2)[0])
		if k != "PATH" && k != "NODE_ENV" && k != "PORT" && k != "NODE_OPTIONS" && k != "NPM_CONFIG_PRODUCTION" && k != "NPM_CONFIG_OMIT" {
			env = append(env, v)
		}
	}
	return append(env, "PATH="+nodeDir+string(os.PathListSeparator)+os.Getenv("PATH"), "NODE_ENV="+mode, "PORT=3000")
}
func runNode(nodeDir, app, mode string, args ...string) error {
	cmd := exec.Command(filepath.Join(nodeDir, "node.exe"), args...)
	cmd.Dir = app
	cmd.Env = environment(nodeDir, mode)
	cmd.Stdout = os.Stdout
	cmd.Stderr = os.Stderr
	cmd.Stdin = os.Stdin
	return cmd.Run()
}
func launch() error {
	root := os.Getenv("LOCALAPPDATA")
	if root == "" {
		return errors.New("LOCALAPPDATA is not set")
	}
	root = filepath.Join(root, "KabaddiVmixLauncher-v1")
	if e := os.MkdirAll(root, 0755); e != nil {
		return e
	}
	fmt.Println("Application data:", root)
	l, e := net.Listen("tcp", "127.0.0.1:3000")
	if e != nil {
		return errors.New("port 3000 is already in use. Close the other application or existing Kabaddi launcher")
	}
	l.Close()
	nodeDir := filepath.Join(root, "node")
	// A separate application cache forces a fresh download for V2 while reusing Node.
	app := filepath.Join(root, "app-v2")
	npm := filepath.Join(nodeDir, "node_modules", "npm", "bin", "npm-cli.js")
	ready := filepath.Join(app, ".launcher-ready")
	if len(os.Args) == 2 && os.Args[1] == "--update" && exists(app) {
		backup := app + "-backup-" + time.Now().Format("20060102-150405")
		if e = os.Rename(app, backup); e != nil {
			return fmt.Errorf("cannot preserve previous build: %w", e)
		}
		fmt.Println("Previous build saved at:", backup)
	}
	if !exists(filepath.Join(nodeDir, ".ready")) || !exists(filepath.Join(nodeDir, "node.exe")) || !exists(npm) {
		a := filepath.Join(root, "node.zip")
		if e = download("https://nodejs.org/dist/"+nodeVersion+"/node-"+nodeVersion+"-win-x64.zip", a, nodeHash); e != nil {
			return e
		}
		if e = os.RemoveAll(nodeDir); e != nil {
			return e
		}
		if e = unpack(a, nodeDir); e != nil {
			return e
		}
		if !exists(npm) {
			return errors.New("portable Node archive did not contain npm")
		}
		if e = os.WriteFile(filepath.Join(nodeDir, ".ready"), []byte(nodeVersion), 0644); e != nil {
			return e
		}
		os.Remove(a)
	}
	if !exists(ready) || !exists(filepath.Join(app, "dist", "index.html")) || !exists(filepath.Join(app, "node_modules", "tsx", "dist", "cli.mjs")) {
		fmt.Println("First-time setup: fetching original graphics and source from GitHub.")
		if !exists(filepath.Join(app, "package.json")) || !exists(filepath.Join(app, ".source-ready")) || verifyCountdownSource(app) != nil {
			a := filepath.Join(root, "source.zip")
			if e = download(repoURL, a, ""); e != nil {
				return e
			}
			if e = os.RemoveAll(app); e != nil {
				return e
			}
			if e = unpack(a, app); e != nil {
				return e
			}
			if e = verifyCountdownSource(app); e != nil {
				return e
			}
			if e = os.WriteFile(filepath.Join(app, ".source-ready"), []byte("main"), 0644); e != nil {
				return e
			}
			os.Remove(a)
		}
		fmt.Println("Fixing esbuild dependency in local copy only.")
		if e = prepareSource(app); e != nil {
			return e
		}
		fmt.Println("Installing dependencies...")
		if e = runNode(nodeDir, app, "development", npm, "install", "--include=dev", "--no-audit", "--no-fund"); e != nil {
			return fmt.Errorf("npm install failed: %w", e)
		}
		fmt.Println("Building original overlay for Chromium 115+...")
		if e = runNode(nodeDir, app, "production", filepath.Join(app, "node_modules", "vite", "bin", "vite.js"), "build", "--target", "chrome115"); e != nil {
			return fmt.Errorf("Vite build failed: %w", e)
		}
		if !exists(filepath.Join(app, "dist", "index.html")) {
			return errors.New("Vite did not create dist/index.html")
		}
		if e = os.WriteFile(ready, []byte("1"), 0644); e != nil {
			return e
		}
	}
	if e = verifyCountdownSource(app); e != nil {
		return e
	}
	if e = os.WriteFile(filepath.Join(app, "dist", "vmix-command.html"), commandPage, 0644); e != nil {
		return e
	}
	fmt.Println("Starting original Kabaddi server (localhost only)...")
	cmd := exec.Command(filepath.Join(nodeDir, "node.exe"), filepath.Join(app, "node_modules", "tsx", "dist", "cli.mjs"), "server.ts")
	cmd.Dir = app
	cmd.Env = environment(nodeDir, "production")
	cmd.Stdout = os.Stdout
	cmd.Stderr = os.Stderr
	if e = cmd.Start(); e != nil {
		return e
	}
	done := make(chan error, 1)
	go func() { done <- cmd.Wait() }()
	hc := &http.Client{Timeout: time.Second}
	deadline := time.After(45 * time.Second)
	tick := time.NewTicker(400 * time.Millisecond)
	defer tick.Stop()
	for {
		select {
		case e = <-done:
			return fmt.Errorf("server exited: %v", e)
		case <-deadline:
			cmd.Process.Kill()
			return errors.New("server did not respond within 45 seconds")
		case <-tick.C:
			r, err := hc.Get(baseURL + "/api/health")
			if err == nil {
				var v struct {
					OK bool `json:"ok"`
				}
				err = json.NewDecoder(r.Body).Decode(&v)
				r.Body.Close()
				if r.StatusCode == 200 && err == nil && v.OK {
					fmt.Println("\nREADY FOR VMIX: " + baseURL + "/?mode=overlay\nControl input (optional): " + baseURL + "/vmix-command.html\nLeave this window open during the match. Close it to stop the server.")
					return <-done
				}
			}
		}
	}
}
func main() {
	fmt.Println("KABADDI vMix | Original FX launcher V2 | Windows x64 | 8 effects")
	if e := launch(); e != nil {
		fmt.Println("\nERROR:", e)
		fmt.Println("Press Enter to close. Copy the error above if you need help.")
		bufio.NewReader(os.Stdin).ReadString('\n')
		os.Exit(1)
	}
}
