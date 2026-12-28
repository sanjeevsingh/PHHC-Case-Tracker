$files = @('App.tsx', 'src/components/CaseFormModal.tsx')
foreach ($file in $files) {
    $lines = Get-Content -Path $file
    $filtered = $lines | Where-Object { $_ -notmatch 'console\.log' }
    Set-Content -Path $file -Value $filtered
    Write-Host "Cleaned $file"
}
