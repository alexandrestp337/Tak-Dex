"""Serve the exact checkout on loopback for the duration of the browser lane."""

from contextlib import closing
from functools import partial
from http.client import HTTPConnection, HTTPException
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from secrets import token_hex
import subprocess
import sys
from threading import Thread


HOST = "127.0.0.1"
PORT = 18776
ROOT = Path(__file__).resolve().parents[3]
OWNERSHIP_HEADER = "X-Takdex-CI-Server"


def main(suites):
    challenge = token_hex(16)

    class Handler(SimpleHTTPRequestHandler):
        def end_headers(self):
            self.send_header(OWNERSHIP_HEADER, challenge)
            super().end_headers()

        def log_message(self, format, *args):
            pass

    try:
        server = ThreadingHTTPServer((HOST, PORT), partial(Handler, directory=ROOT))
    except OSError as error:
        print(f"Cannot bind the owned loopback server at {HOST}:{PORT}: {error}", file=sys.stderr)
        return 1

    with server:
        thread = Thread(target=server.serve_forever)
        thread.start()
        try:
            with closing(HTTPConnection(HOST, PORT, timeout=5)) as connection:
                connection.request("GET", "/index.html")
                response = connection.getresponse()
                expected = (ROOT / "index.html").read_bytes()
                if (response.status != 200 or response.getheader(OWNERSHIP_HEADER) != challenge
                        or response.read(len(expected) + 1) != expected):
                    print("Owned loopback server did not serve the candidate shell.", file=sys.stderr)
                    return 1
            command = ["node", ".github/regression.cjs", "browser", f"http://{HOST}:{PORT}/", *suites]
            return subprocess.run(command, cwd=ROOT, check=False).returncode
        except (OSError, HTTPException) as error:
            print(f"Loopback browser lane failed: {error}", file=sys.stderr)
            return 1
        finally:
            server.shutdown()
            thread.join()


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
