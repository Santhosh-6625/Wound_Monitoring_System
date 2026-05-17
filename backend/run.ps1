# Run API from repo:  .\backend\run.ps1
# Must execute from backend folder so `import app` resolves.
Set-Location $PSScriptRoot
Write-Host "Starting uvicorn from: $(Get-Location)" -ForegroundColor Cyan
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
