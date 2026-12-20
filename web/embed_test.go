package web

import (
	"io/fs"
	"testing"
)

// Every module the client imports must be embedded, including the art
// helpers whose names start with "_" (skipped by a plain go:embed).
func TestEmbeddedClient(t *testing.T) {
	for _, p := range []string{
		"index.html", "js/main.js", "js/ui.js", "js/play/session.js", "js/games/crossplay.js",
		"js/core/dict.js", "js/audio/audio.js", "js/art/chars/_kit.js", "js/view/grid.js",
		"i18n/en.json", "words/en.txt", "words/sv.txt", "words/de.txt", "words/it.txt",
		"fonts/LICENSES.txt", "vendor/three/three.module.min.js",
	} {
		if _, err := fs.Stat(FS(), p); err != nil {
			t.Errorf("%s not embedded: %v", p, err)
		}
	}
	for _, p := range []string{"dev", "test"} {
		if _, err := fs.Stat(FS(), p); err == nil {
			t.Errorf("%s/ must not be embedded", p)
		}
	}
}
