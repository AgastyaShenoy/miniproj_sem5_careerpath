"""
CareerPath Standalone Desktop App Launcher
Starts the FastAPI backend (with SQLite DB in %LOCALAPPDATA%\\CareerPath),
serves the static Next.js frontend export, and opens a native desktop window.
"""
import os
import socket
import sys
import threading
import time
import urllib.request
from pathlib import Path


def _get_bundle_dir() -> Path:
    if getattr(sys, "frozen", False) and hasattr(sys, "_MEIPASS"):
        return Path(sys._MEIPASS)  # type: ignore[attr-defined]
    return Path(__file__).resolve().parent.parent / "frontend"


def _get_data_dir() -> Path:
    local_app_data = os.environ.get("LOCALAPPDATA") or str(Path.home())
    data_dir = Path(local_app_data) / "CareerPath"
    data_dir.mkdir(parents=True, exist_ok=True)
    return data_dir


def _find_port(preferred: int = 8000) -> int:
    for port in [preferred, *range(8001, 8050)]:
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
            if s.connect_ex(("127.0.0.1", port)) != 0:
                return port
    return preferred


def main() -> None:
    data_dir = _get_data_dir()

    # PyInstaller --windowed sets sys.stdout / sys.stderr to None, which crashes
    # uvicorn's DefaultFormatter (sys.stderr.isatty()). Redirect to a log file.
    if sys.stdout is None or sys.stderr is None:
        log_file = open(data_dir / "careerpath.log", "a", encoding="utf-8", buffering=1)
        if sys.stdout is None:
            sys.stdout = log_file
        if sys.stderr is None:
            sys.stderr = log_file

    db_path = data_dir / "careerpath.db"
    os.environ.setdefault("DATABASE_URL", f"sqlite:///{db_path.as_posix()}")

    bundle_dir = _get_bundle_dir()
    static_dir = bundle_dir / "out" if (bundle_dir / "out").is_dir() else bundle_dir / "frontend_out"

    # Import after setting DATABASE_URL so SQLAlchemy binds to user-writable storage
    from fastapi.staticfiles import StaticFiles
    import uvicorn
    from app.main import app

    if static_dir.is_dir():
        app.mount("/", StaticFiles(directory=str(static_dir), html=True), name="frontend")

    port = _find_port(8000)
    url = f"http://127.0.0.1:{port}"

    config = uvicorn.Config(
        app,
        host="127.0.0.1",
        port=port,
        log_level="warning",
        log_config=None,
    )
    server = uvicorn.Server(config)

    thread = threading.Thread(target=server.run, daemon=True)
    thread.start()

    # Wait briefly for FastAPI /health
    for _ in range(40):
        try:
            with urllib.request.urlopen(f"{url}/health", timeout=0.5) as resp:
                if resp.status == 200:
                    break
        except Exception:
            time.sleep(0.15)

    try:
        import webview

        webview.create_window(
            "CareerPath — Personalized Career & Education Advisor",
            url,
            width=1280,
            height=840,
            min_size=(960, 640),
        )
        webview.start()
    except Exception:
        import webbrowser

        webbrowser.open(url)
        try:
            while thread.is_alive():
                time.sleep(0.5)
        except KeyboardInterrupt:
            pass
    finally:
        server.should_exit = True


if __name__ == "__main__":
    main()
