"""Локальний запуск Малювайка: python serve.py [порт]
Відкриває сайт у браузері за адресою http://localhost:8080"""
import http.server, socketserver, sys, os, webbrowser, threading

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8080
os.chdir(os.path.dirname(os.path.abspath(__file__)))

class Handler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map,
                      '.js': 'application/javascript', '.svg': 'image/svg+xml', '.css': 'text/css'}

with socketserver.TCPServer(('', PORT), Handler) as httpd:
    url = f'http://localhost:{PORT}'
    print(f'Малювайко працює: {url}  (Ctrl+C — зупинити)')
    threading.Timer(0.8, lambda: webbrowser.open(url)).start()
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print('\nЗупинено.')
