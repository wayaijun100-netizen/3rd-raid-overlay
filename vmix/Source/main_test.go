package main

import (
	"archive/zip"
	"encoding/json"
	"os"
	"path/filepath"
	"strings"
	"testing"
)

func TestPrepare(t *testing.T) {
	d := t.TempDir()
	os.WriteFile(filepath.Join(d, "package.json"), []byte(`{"devDependencies":{"esbuild":"^0.25.0"},"dependencies":{"vite":"^8.3.0"}}`), 0644)
	os.WriteFile(filepath.Join(d, "server.ts"), []byte(`app.listen(PORT, '0.0.0.0', () => {});`), 0644)
	for i := 0; i < 2; i++ {
		if e := prepareSource(d); e != nil {
			t.Fatal(e)
		}
	}
	b, _ := os.ReadFile(filepath.Join(d, "package.json"))
	var p map[string]map[string]string
	json.Unmarshal(b, &p)
	if p["devDependencies"]["esbuild"] != "^0.28.0" || p["dependencies"]["vite"] != "^8.3.0" {
		t.Fatal(string(b))
	}
	b, _ = os.ReadFile(filepath.Join(d, "server.ts"))
	if !strings.Contains(string(b), "'127.0.0.1'") {
		t.Fatal(string(b))
	}
}
func TestUnpack(t *testing.T) {
	for _, bad := range []bool{false, true} {
		d := t.TempDir()
		p := filepath.Join(d, "a.zip")
		f, _ := os.Create(p)
		z := zip.NewWriter(f)
		n := "root/src/a.txt"
		if bad {
			n = "root/../escape.txt"
		}
		w, _ := z.Create(n)
		w.Write([]byte("test"))
		z.Close()
		f.Close()
		e := unpack(p, filepath.Join(d, "out"))
		if bad && e == nil {
			t.Fatal("unsafe path accepted")
		}
		if !bad {
			if e != nil {
				t.Fatal(e)
			}
			b, e := os.ReadFile(filepath.Join(d, "out", "src", "a.txt"))
			if e != nil || string(b) != "test" {
				t.Fatal(e, string(b))
			}
		}
	}
}

func TestCountdownSource(t *testing.T) {
	d := t.TempDir()
	if err := os.MkdirAll(filepath.Join(d, "src", "types"), 0755); err != nil {
		t.Fatal(err)
	}
	good := `'last_5_min' 'last_4_min' 'last_3_min' 'last_2_min' 'last_1_min'`
	for _, f := range []string{"server.ts", "src/types/kabaddi.ts"} {
		if err := os.WriteFile(filepath.Join(d, f), []byte(good), 0644); err != nil {
			t.Fatal(err)
		}
	}
	if err := verifyCountdownSource(d); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(filepath.Join(d, "server.ts"), []byte(`'do_or_die'`), 0644); err != nil {
		t.Fatal(err)
	}
	if err := verifyCountdownSource(d); err == nil {
		t.Fatal("old source accepted")
	}
}
