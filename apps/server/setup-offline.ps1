# NYRA — one-command offline setup (Windows / PowerShell)
# Pulls local models, creates the server venv, installs core + agent deps.
# Run from the repo root:  npm run setup      (or from here: .\setup-offline.ps1)
$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot

Write-Host ""
Write-Host "== NYRA setup ==" -ForegroundColor Cyan

# Default local model — tuned for an 8GB GPU / 16GB RAM machine. Override by
# setting OLLAMA_MODEL in apps/server/.env before running.
$model = if ($env:OLLAMA_MODEL) { $env:OLLAMA_MODEL } else { "llama3.1:8b" }

# 1) Local models via Ollama (downloads several GB the first time)
if (Get-Command ollama -ErrorAction SilentlyContinue) {
  Write-Host "Pulling local models ($model + nomic-embed-text)..." -ForegroundColor Cyan
  ollama pull $model
  ollama pull nomic-embed-text
} else {
  Write-Host "Ollama not found. Install from https://ollama.com/download, then re-run." -ForegroundColor Yellow
}

# 2) Python venv (prefer 3.12 — some voice libs lack 3.14 wheels)
if (-not (Test-Path .venv)) {
  if (Get-Command uv -ErrorAction SilentlyContinue) {
    uv venv --python 3.12 .venv
  } else {
    Write-Host "Tip: 'winget install astral-sh.uv' for a clean 3.12 venv." -ForegroundColor DarkGray
    python -m venv .venv
  }
}
$py = ".\.venv\Scripts\python.exe"

# 3) Core + agent deps (agent mode works out of the box)
& $py -m pip install -q --upgrade pip
& $py -m pip install -q -r requirements.txt
& $py -m pip install -q -r requirements-agent.txt
Write-Host "Core + agent installed." -ForegroundColor Green
Write-Host "Optional fully-offline voice:  $py -m pip install -r requirements-voice.txt  (+ set PIPER_MODEL in .env)" -ForegroundColor DarkGray

Write-Host ""
Write-Host "Done. Start NYRA:" -ForegroundColor Green
Write-Host "  1) server:  npm run server        (http://localhost:8787)" -ForegroundColor Green
Write-Host "  2) site:    npm run dev            (http://localhost:3000)" -ForegroundColor Green
Write-Host ""
Write-Host "Then open http://localhost:3000/demo and flip on 'Agent mode'." -ForegroundColor Cyan
