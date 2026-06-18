// Package server stellt den HTTP-Server bereit, der die eingebetteten
// Frontend-Assets ausliefert.
package server

import (
	"io/fs"
	"net/http"
)

// New erstellt einen http.Handler, der die übergebenen Assets ausliefert.
//
// Unbekannte Pfade liefern den Standard-404 des FileServers. Ein Request auf
// "/" liefert automatisch die index.html.
func New(assets fs.FS) http.Handler {
	mux := http.NewServeMux()

	mux.HandleFunc("GET /healthz", handleHealth)
	mux.Handle("/", http.FileServerFS(assets))

	return mux
}

// handleHealth dient als einfacher Liveness-Endpunkt für Monitoring und
// Container-Orchestrierung.
func handleHealth(responseWriter http.ResponseWriter, _ *http.Request) {
	responseWriter.Header().Set("Content-Type", "text/plain; charset=utf-8")
	responseWriter.WriteHeader(http.StatusOK)
	_, _ = responseWriter.Write([]byte("ok"))
}
