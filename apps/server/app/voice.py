"""Phase 2b — fully-offline voice (optional).

STT via faster-whisper (its vad_filter is Silero VAD), TTS via Piper. Both are
optional: models are lazy-loaded and every entry point degrades to "unavailable"
so the core server runs without these heavy deps. The web app then falls back to
the browser's Web Speech API.

Install: pip install -r requirements-voice.txt  (+ download a Piper voice; set
PIPER_MODEL). faster-whisper downloads its model on first use.
"""

import io
import os
import tempfile
import wave

from . import config

# ---------------------------------------------------------------- STT (whisper)
_stt_import: bool | None = None
_whisper = None
_whisper_tried = False


def stt_available() -> bool:
    global _stt_import
    if _stt_import is None:
        try:
            import faster_whisper  # noqa: F401

            _stt_import = True
        except Exception:
            _stt_import = False
    return _stt_import


def _load_whisper():
    global _whisper, _whisper_tried
    if _whisper is not None or _whisper_tried:
        return _whisper
    _whisper_tried = True
    try:
        from faster_whisper import WhisperModel

        _whisper = WhisperModel(
            config.STT_MODEL,
            device=config.STT_DEVICE,
            compute_type=config.STT_COMPUTE,
        )
    except Exception:
        _whisper = None
    return _whisper


def transcribe(audio: bytes) -> str:
    model = _load_whisper()
    if model is None:
        return ""
    with tempfile.NamedTemporaryFile(suffix=".webm", delete=False) as f:
        f.write(audio)
        path = f.name
    try:
        segments, _info = model.transcribe(path, language="en", vad_filter=True)
        return " ".join(s.text.strip() for s in segments).strip()
    finally:
        try:
            os.unlink(path)
        except OSError:
            pass


# ----------------------------------------------------------------- TTS (Piper)
_tts_import: bool | None = None
_piper = None
_piper_tried = False


def tts_available() -> bool:
    global _tts_import
    if _tts_import is None:
        try:
            import piper  # noqa: F401

            _tts_import = True
        except Exception:
            _tts_import = False
    return bool(_tts_import and config.PIPER_MODEL and os.path.exists(config.PIPER_MODEL))


def _load_piper():
    global _piper, _piper_tried
    if _piper is not None or _piper_tried:
        return _piper
    _piper_tried = True
    try:
        from piper.voice import PiperVoice

        if config.PIPER_MODEL and os.path.exists(config.PIPER_MODEL):
            _piper = PiperVoice.load(config.PIPER_MODEL)
    except Exception:
        _piper = None
    return _piper


def synthesize(text: str) -> bytes:
    voice = _load_piper()
    if voice is None:
        return b""
    buf = io.BytesIO()
    try:
        with wave.open(buf, "wb") as wav:
            voice.synthesize(text, wav)
    except Exception:
        return b""
    return buf.getvalue()
