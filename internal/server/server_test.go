package server_test

import (
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"testing/fstest"

	"github.com/K0NRAD/itec_fridge_eyes/internal/server"
)

func newTestAssets() fstest.MapFS {
	return fstest.MapFS{
		"index.html":     {Data: []byte("<!doctype html><title>Fridge Eyes</title>")},
		"css/styles.css": {Data: []byte("body{}")},
	}
}

func TestServesIndexAtRoot(t *testing.T) {
	handler := server.New(newTestAssets())

	recorder := httptest.NewRecorder()
	request := httptest.NewRequest(http.MethodGet, "/", nil)
	handler.ServeHTTP(recorder, request)

	if recorder.Code != http.StatusOK {
		t.Fatalf("erwartet Status %d, erhalten %d", http.StatusOK, recorder.Code)
	}
	if !strings.Contains(recorder.Body.String(), "Fridge Eyes") {
		t.Errorf("erwartet index.html-Inhalt, erhalten: %q", recorder.Body.String())
	}
}

func TestServesStaticAsset(t *testing.T) {
	handler := server.New(newTestAssets())

	recorder := httptest.NewRecorder()
	request := httptest.NewRequest(http.MethodGet, "/css/styles.css", nil)
	handler.ServeHTTP(recorder, request)

	if recorder.Code != http.StatusOK {
		t.Fatalf("erwartet Status %d, erhalten %d", http.StatusOK, recorder.Code)
	}
	if contentType := recorder.Header().Get("Content-Type"); !strings.Contains(contentType, "text/css") {
		t.Errorf("erwartet Content-Type text/css, erhalten %q", contentType)
	}
}

func TestHealthEndpoint(t *testing.T) {
	handler := server.New(newTestAssets())

	recorder := httptest.NewRecorder()
	request := httptest.NewRequest(http.MethodGet, "/healthz", nil)
	handler.ServeHTTP(recorder, request)

	if recorder.Code != http.StatusOK {
		t.Fatalf("erwartet Status %d, erhalten %d", http.StatusOK, recorder.Code)
	}
	if body := strings.TrimSpace(recorder.Body.String()); body != "ok" {
		t.Errorf("erwartet Body %q, erhalten %q", "ok", body)
	}
}

func TestUnknownPathReturns404(t *testing.T) {
	handler := server.New(newTestAssets())

	recorder := httptest.NewRecorder()
	request := httptest.NewRequest(http.MethodGet, "/gibt-es-nicht", nil)
	handler.ServeHTTP(recorder, request)

	if recorder.Code != http.StatusNotFound {
		t.Fatalf("erwartet Status %d, erhalten %d", http.StatusNotFound, recorder.Code)
	}
}
