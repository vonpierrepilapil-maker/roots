try {
    $word = New-Object -ComObject Word.Application
    $word.Visible = $false
    Write-Host "Word COM initialized successfully! Version:" $word.Version
    $word.Quit()
    [System.Runtime.InteropServices.Marshal]::ReleaseComObject($word) | Out-Null
} catch {
    Write-Error $_
}
