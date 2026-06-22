import os

from dotenv import load_dotenv

load_dotenv()

OLLAMA_BASE_URL = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434").rstrip("/")
OLLAMA_MODEL = os.getenv("OLLAMA_MODEL", "llama3.1:8b")  # tuned for 8GB GPU
OLLAMA_EMBED_MODEL = os.getenv("OLLAMA_EMBED_MODEL", "nomic-embed-text")
PORT = int(os.getenv("PORT", "8787"))
REQUEST_TIMEOUT = float(os.getenv("REQUEST_TIMEOUT", "45"))

# security
MAX_BODY_BYTES = int(os.getenv("MAX_BODY_BYTES", str(12_000_000)))  # ~12 MB (audio)
RATE_LIMIT = int(os.getenv("RATE_LIMIT", "120"))  # requests
RATE_WINDOW = int(os.getenv("RATE_WINDOW", "60"))  # per N seconds
ALLOWED_ORIGINS = [
    o.strip()
    for o in os.getenv(
        "ALLOWED_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000"
    ).split(",")
    if o.strip()
]

# Voice (Phase 2b) — optional, fully offline
STT_MODEL = os.getenv("STT_MODEL", "base.en")  # faster-whisper model id
STT_DEVICE = os.getenv("STT_DEVICE", "cpu")
STT_COMPUTE = os.getenv("STT_COMPUTE", "int8")
PIPER_MODEL = os.getenv("PIPER_MODEL", "")  # absolute path to a Piper .onnx voice

