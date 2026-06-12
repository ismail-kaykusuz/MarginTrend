# PowerShell stdout test script
Write-Host "Process basladi - $(Get-Date)"
Write-Host "Bu bir test process'idir"
Write-Host "Stdout ciktisi buraya yazilacak"
Write-Host ""

$counter = 0
while ($true) {
    $counter++
    Write-Host "[$(Get-Date)] Process calisiyor... Counter: $counter"
    Start-Sleep -Seconds 2
    
    if ($counter % 10 -eq 0) {
        Write-Host "[INFO] 10 iterasyon tamamlandi" -ForegroundColor Green
    }
    
    if ($counter % 5 -eq 0) {
        Write-Error "[ERROR] Test error mesaji (stderr)" -ErrorAction Continue
    }
}
