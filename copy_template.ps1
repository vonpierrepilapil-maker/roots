$sourcePath = 'C:\Users\pilap\Downloads\Research_Concept_Paper_TEMPLATE.docx'
$destPath = 'C:\Users\pilap\OneDrive\Desktop\ROOTS\Template_Copy.docx'

$fileStream = New-Object System.IO.FileStream(
    $sourcePath,
    [System.IO.FileMode]::Open,
    [System.IO.FileAccess]::Read,
    [System.IO.FileShare]::ReadWrite
)

$destStream = New-Object System.IO.FileStream(
    $destPath,
    [System.IO.FileMode]::Create,
    [System.IO.FileAccess]::Write,
    [System.IO.FileShare]::None
)

$fileStream.CopyTo($destStream)
$fileStream.Close()
$destStream.Close()

Write-Host "Copied successfully! File size: $((Get-Item $destPath).Length) bytes"
