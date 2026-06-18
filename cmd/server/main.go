// Command server startet den HTTP-Server für die Fridge-Eyes-Oberfläche.
package main

import (
	"context"
	"errors"
	"flag"
	"log/slog"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/K0NRAD/itec_fridge_eyes/internal/server"
	"github.com/K0NRAD/itec_fridge_eyes/web"
)

const (
	defaultAddr     = ":8080"
	readTimeout     = 10 * time.Second
	writeTimeout    = 10 * time.Second
	idleTimeout     = 60 * time.Second
	shutdownTimeout = 10 * time.Second
)

func main() {
	addr := flag.String("addr", envOrDefault("ADDR", defaultAddr), "Adresse, auf der der Server lauscht (z. B. :8080)")
	flag.Parse()

	logger := slog.New(slog.NewTextHandler(os.Stdout, nil))

	if err := run(*addr, logger); err != nil {
		logger.Error("Server beendet mit Fehler", "error", err)
		os.Exit(1)
	}
}

// run startet den Server und blockiert, bis ein Terminierungssignal eingeht
// oder ein nicht behebbarer Fehler auftritt.
func run(addr string, logger *slog.Logger) error {
	httpServer := &http.Server{
		Addr:         addr,
		Handler:      server.New(web.Assets()),
		ReadTimeout:  readTimeout,
		WriteTimeout: writeTimeout,
		IdleTimeout:  idleTimeout,
	}

	serverErrors := make(chan error, 1)
	go func() {
		logger.Info("Server gestartet", "addr", addr)
		serverErrors <- httpServer.ListenAndServe()
	}()

	signals := make(chan os.Signal, 1)
	signal.Notify(signals, syscall.SIGINT, syscall.SIGTERM)

	select {
	case err := <-serverErrors:
		if errors.Is(err, http.ErrServerClosed) {
			return nil
		}
		return err
	case sig := <-signals:
		logger.Info("Signal empfangen, fahre Server herunter", "signal", sig.String())
		return shutdown(httpServer, logger)
	}
}

// shutdown beendet den Server kontrolliert innerhalb des Shutdown-Timeouts.
func shutdown(httpServer *http.Server, logger *slog.Logger) error {
	ctx, cancel := context.WithTimeout(context.Background(), shutdownTimeout)
	defer cancel()

	if err := httpServer.Shutdown(ctx); err != nil {
		return err
	}

	logger.Info("Server sauber beendet")
	return nil
}

// envOrDefault liest eine Umgebungsvariable und liefert andernfalls den
// Standardwert.
func envOrDefault(key, fallback string) string {
	if value, ok := os.LookupEnv(key); ok && value != "" {
		return value
	}
	return fallback
}
