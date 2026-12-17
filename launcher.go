// The portable edition serves the embedded game on this computer.
package main

import (
	"embed"
	"flag"
	"fmt"
	"io/fs"
	"log"
	"net"
	"net/http"
	"os"
	"os/exec"
	"runtime"
	"time"
)

//go:embed dist
var content embed.FS

func openBrowser(address string) error {
	switch runtime.GOOS {
	case "windows":
		return exec.Command("rundll32.exe", "url.dll,FileProtocolHandler", address).Start()
	case "darwin":
		return exec.Command("open", address).Start()
	default:
		return exec.Command("xdg-open", address).Start()
	}
}

func main() {
	port := flag.Int("port", 18767, "local port; 0 selects a free port")
	headless := flag.Bool("no-browser", false, "print the address without opening a browser")
	flag.Parse()
	if *port < 0 || *port > 65535 {
		log.Fatal("Port must be in the range 0 to 65535.")
	}
	site, err := fs.Sub(content, "dist")
	if err != nil {
		log.Fatal(err)
	}
	listener, err := net.Listen("tcp4", fmt.Sprintf("127.0.0.1:%d", *port))
	if err != nil {
		log.Fatalf("Cannot open port %d. Close the previous game or start with -port 18768. %v", *port, err)
	}
	defer listener.Close()
	address := "http://" + listener.Addr().String() + "/"
	fmt.Println(address)
	fmt.Println("Tiem Banh Goc Pho | Close this window or press Ctrl+C to quit.")
	if !*headless {
		if err := openBrowser(address); err != nil {
			fmt.Fprintln(os.Stderr, "Open the address above in your browser.", err)
		}
	}
	server := &http.Server{Handler: http.FileServer(http.FS(site)), ReadHeaderTimeout: 5 * time.Second}
	log.Fatal(server.Serve(listener))
}
