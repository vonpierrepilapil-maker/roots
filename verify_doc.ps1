$word = New-Object -ComObject Word.Application
$word.Visible = $false
try {
    $doc = $word.Documents.Open("C:\Users\pilap\Downloads\ROOTS_Concept_Paper_OFFICIAL.docx")
    $pages = $doc.ComputeStatistics(2) # 2 = wdStatisticPages
    $words = $doc.ComputeStatistics(0) # 0 = wdStatisticWords
    Write-Host "SUCCESS: Document opened cleanly by Word!"
    Write-Host "Total Pages:" $pages
    Write-Host "Total Words:" $words
    $doc.Close(0)
} catch {
    Write-Error $_
} finally {
    $word.Quit()
    [System.Runtime.InteropServices.Marshal]::ReleaseComObject($word) | Out-Null
}
