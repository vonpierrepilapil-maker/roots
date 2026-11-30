$ErrorActionPreference = "Stop"

$templatePath = "C:\Users\pilap\OneDrive\Desktop\ROOTS\Template_Copy.docx"
$imagePath = "C:\Users\pilap\OneDrive\Desktop\ROOTS\conceptual_framework_figure1.png"

$simpleRulesPath = "C:\Users\pilap\OneDrive\Desktop\ROOTS\rules_simple.json"
$paraRulesPath = "C:\Users\pilap\OneDrive\Desktop\ROOTS\rules_paragraphs.json"

$simpleRules = Get-Content -Raw $simpleRulesPath -Encoding UTF8 | ConvertFrom-Json
$paraRules = Get-Content -Raw $paraRulesPath -Encoding UTF8 | ConvertFrom-Json

Write-Host "Initializing Word Application COM Object..."
$word = New-Object -ComObject Word.Application
$word.Visible = $false
$word.DisplayAlerts = [Microsoft.Office.Interop.Word.WdAlertLevel]::wdAlertsNone

try {
    Write-Host "Opening clean template: $templatePath"
    $doc = $word.Documents.Open($templatePath, $false, $false)

    # 1. Title Page Student Names (Two separate occurrences)
    $range = $doc.Content
    if ($range.Find.Execute("[Surname, First Name M.] - [Student ID No.]")) {
        $range.Text = "Pilapil, Von Pierre P. - 21-WLC-IT0418"
        $range.Font.Color = [Microsoft.Office.Interop.Word.WdColor]::wdColorAutomatic
        $range.Font.Bold = 1
        $range.HighlightColorIndex = [Microsoft.Office.Interop.Word.WdColorIndex]::wdNoHighlight
        Write-Host "Replaced student 1"
    }
    $range = $doc.Content
    if ($range.Find.Execute("[Surname, First Name M.] - [Student ID No.]")) {
        $range.Text = "Matuguina, Cyles Todd - 21-WLC-IT0429"
        $range.Font.Color = [Microsoft.Office.Interop.Word.WdColor]::wdColorAutomatic
        $range.Font.Bold = 1
        $range.HighlightColorIndex = [Microsoft.Office.Interop.Word.WdColorIndex]::wdNoHighlight
        Write-Host "Replaced student 2"
    }

    # 2. Simple replacements
    foreach ($rule in $simpleRules) {
        $findStr = $rule.find
        $replaceStr = $rule.replace
        $range = $doc.Content
        $count = 0
        while ($range.Find.Execute($findStr)) {
            $range.Text = $replaceStr
            $range.Font.Color = [Microsoft.Office.Interop.Word.WdColor]::wdColorAutomatic
            $range.Font.Italic = 0
            $range.HighlightColorIndex = [Microsoft.Office.Interop.Word.WdColorIndex]::wdNoHighlight
            $range.Collapse(0)
            $count++
        }
        if ($count -gt 0) {
            Write-Host "Simple rule applied: '$findStr' ($count times)"
        }
    }

    # 3. Paragraph replacements
    foreach ($rule in $paraRules) {
        $prefix = $rule.prefix
        $text = $rule.text
        $range = $doc.Content
        if ($range.Find.Execute($prefix)) {
            $p = $range.Paragraphs.Item(1).Range
            $p.Text = $text + "`r`n"
            $p.Font.Color = [Microsoft.Office.Interop.Word.WdColor]::wdColorAutomatic
            $p.Font.Italic = 0
            $p.HighlightColorIndex = [Microsoft.Office.Interop.Word.WdColorIndex]::wdNoHighlight
            Write-Host "Paragraph rule applied for prefix: '$prefix'"
        } else {
            Write-Host "Warning: Prefix not found: '$prefix'"
        }
    }

    # 4. Insert Picture for Conceptual Framework
    $range = $doc.Content
    if ($range.Find.Execute("[Insert your conceptual framework diagram here]")) {
        Write-Host "Found conceptual framework placeholder. Inserting picture..."
        $range.Text = ""
        $shape = $range.InlineShapes.AddPicture($imagePath, $false, $true)
        $shape.Width = 430
        $shape.Height = 236
        Write-Host "Inserted Figure 1 image cleanly!"
    } else {
        Write-Host "Warning: Conceptual framework image placeholder not found!"
    }

    # 5. Clean up extra template instruction in references
    $range = $doc.Content
    if ($range.Find.Execute("[List all references in APA 7th edition")) {
        $range.Paragraphs.Item(1).Range.Delete()
        Write-Host "Deleted APA instruction line in references."
    }

    # 6. Student Declaration Signatures
    $range = $doc.Content
    if ($range.Find.Execute("[SURNAME, FIRST NAME M.]")) {
        $range.Text = "PILAPIL, VON PIERRE P."
        $range.Font.Color = [Microsoft.Office.Interop.Word.WdColor]::wdColorAutomatic
        $range.Font.Bold = 1
        $range.HighlightColorIndex = [Microsoft.Office.Interop.Word.WdColorIndex]::wdNoHighlight
        Write-Host "Replaced Declaration Name 1"
    }
    $range = $doc.Content
    if ($range.Find.Execute("[SURNAME, FIRST NAME M.]")) {
        $range.Text = "MATUGUINA, CYLES TODD"
        $range.Font.Color = [Microsoft.Office.Interop.Word.WdColor]::wdColorAutomatic
        $range.Font.Bold = 1
        $range.HighlightColorIndex = [Microsoft.Office.Interop.Word.WdColorIndex]::wdNoHighlight
        Write-Host "Replaced Declaration Name 2"
    }

    # 7. Update Footer Running Title
    foreach ($section in $doc.Sections) {
        foreach ($footer in $section.Footers) {
            $fRange = $footer.Range
            if ($fRange.Find.Execute("[Title of Your Research Study]")) {
                $fRange.Text = "ROOTS: Tree Survival & Ecological Intelligence Portal"
                Write-Host "Updated running footer title in section!"
            }
        }
    }

    # 8. Save to all destination files
    $saveTargets = @(
        "C:\Users\pilap\OneDrive\Desktop\ROOTS\ROOTS_Concept_Paper_Official_WLC_Template.docx",
        "C:\Users\pilap\Downloads\Research_Concept_Paper_ROOTS_FILLED.docx",
        "C:\Users\pilap\Downloads\ROOTS_Concept_Paper_OFFICIAL.docx",
        "C:\Users\pilap\OneDrive\Desktop\ROOTS\WLC_CICTE_Research_Concept_Paper_Template_ROOTS.docx"
    )

    foreach ($target in $saveTargets) {
        try {
            Write-Host "Saving to target: $target"
            $doc.SaveAs($target, [Microsoft.Office.Interop.Word.WdSaveFormat]::wdFormatXMLDocument)
            Write-Host "Successfully saved to: $target"
        } catch {
            Write-Host "Could not save to $target : $_"
        }
    }

    $doc.Close([Microsoft.Office.Interop.Word.WdSaveOptions]::wdDoNotSaveChanges)
    Write-Host "Document closed cleanly."

} catch {
    Write-Error $_
} finally {
    $word.Quit()
    [System.Runtime.InteropServices.Marshal]::ReleaseComObject($word) | Out-Null
    Write-Host "Word application terminated cleanly."
}
