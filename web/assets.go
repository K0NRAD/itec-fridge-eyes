// Package web bündelt die statischen Frontend-Assets der Anwendung und
// bettet sie über go:embed direkt in das Binary ein.
package web

import (
	"embed"
	"io/fs"
)

//go:embed index.html css js
var embedded embed.FS

// Assets liefert das eingebettete Dateisystem mit allen Frontend-Dateien
// (index.html, css/, js/). Die Datei assets.go selbst wird durch das
// go:embed-Muster bewusst nicht eingebettet.
func Assets() fs.FS {
	return embedded
}
