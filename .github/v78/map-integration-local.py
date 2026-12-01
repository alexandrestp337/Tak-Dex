"""Serve a loopback-only Tak-Dex QA build with separately supplied map originals."""
import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from shutil import copyfileobj
from urllib.parse import urlsplit

ARTWORK = {
    'Gen1_Red_Blue.png', 'Gen1_Yellow.png', 'Gen2_GSC.jpg', 'Gen3_Emerald.jpg',
    'Gen3_FRLG.jpg', 'Gen3_Ruby_Sapphire.jpg', 'Gen4_Diamond_Pearl.jpg',
    'Gen4_HGSS.jpg', 'Gen4_Platinum.jpg', 'Gen6_ORAS.jpg', 'Gen6_XY.jpg',
}
REPO = Path(__file__).resolve().parents[2]
PREVIEW = b'<meta name="takdex-preview" content="owner">'
OPT_IN = b'<meta name="takdex-map-artwork" content="enabled">'


class PreviewHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, originals, owner_preview=False):
        self.originals = originals
        self.owner_preview = owner_preview
        super().__init__(*args, directory=REPO)

    def do_GET(self):
        path = urlsplit(self.path).path
        if path in ('/', '/index.html'):
            flags = OPT_IN + (PREVIEW if self.owner_preview else b'')
            html = (REPO / 'index.html').read_bytes().replace(b'<head>', b'<head>' + flags, 1)
            self.send_response(200)
            self.send_header('Content-Type', 'text/html; charset=utf-8')
            self.send_header('Content-Length', str(len(html)))
            self.end_headers()
            self.wfile.write(html)
        elif path.startswith('/map-artwork/'):
            name = path.removeprefix('/map-artwork/')
            image = self.originals / name
            if name not in ARTWORK or not image.is_file():
                self.send_error(404)
                return
            self.send_response(200)
            self.send_header('Content-Type', 'image/png' if name.endswith('.png') else 'image/jpeg')
            self.send_header('Content-Length', str(image.stat().st_size))
            self.send_header('Cache-Control', 'no-store')
            self.end_headers()
            with image.open('rb') as stream:
                try:
                    copyfileobj(stream, self.wfile)
                except (BrokenPipeError, ConnectionResetError):
                    pass
        elif any(segment.startswith('.') for segment in path.split('/')):
            self.send_error(404)
        else:
            super().do_GET()


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('originals', type=Path, nargs='?', default=REPO / 'map-artwork')
    parser.add_argument('--port', default=8940, type=int)
    parser.add_argument('--owner-preview', action='store_true')
    options = parser.parse_args()
    handler = partial(PreviewHandler, originals=options.originals.resolve(), owner_preview=options.owner_preview)
    ThreadingHTTPServer(('127.0.0.1', options.port), handler).serve_forever()
