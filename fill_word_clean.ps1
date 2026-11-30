$ErrorActionPreference = "Stop"

$jsonRaw = Get-Content -Raw "C:\Users\pilap\OneDrive\Desktop\ROOTS\concept_paper_data.json" -Encoding UTF8
$data = $jsonRaw | ConvertFrom-Json

$templatePath = "C:\Users\pilap\OneDrive\Desktop\ROOTS\Template_Copy.docx"
$imagePath = "C:\Users\pilap\OneDrive\Desktop\ROOTS\conceptual_framework_figure1.png"

Write-Host "Initializing Word COM Object..."
$word = New-Object -ComObject Word.Application
$word.Visible = $false
$word.DisplayAlerts = [Microsoft.Office.Interop.Word.WdAlertLevel]::wdAlertsNone

try {
    Write-Host "Opening template: $templatePath"
    $doc = $word.Documents.Open($templatePath, $false, $false)

    function Replace-Exact($findStr, $replaceStr, $isBold = $false) {
        $range = $doc.Content
        $count = 0
        while ($range.Find.Execute($findStr)) {
            $range.Text = $replaceStr
            $range.Font.Color = [Microsoft.Office.Interop.Word.WdColor]::wdColorAutomatic
            $range.Font.Italic = 0
            if ($isBold) { $range.Font.Bold = 1 }
            $range.HighlightColorIndex = [Microsoft.Office.Interop.Word.WdColorIndex]::wdNoHighlight
            $range.Collapse(0) # wdCollapseEnd
            $count++
        }
        Write-Host "Replaced '$findStr' -> $count time(s)"
    }

    # Title block
    Replace-Exact "[TITLE OF YOUR RESEARCH STUDY]" $data.title $true

    $range = $doc.Content
    if ($range.Find.Execute("[Surname, First Name M.] - [Student ID No.]")) {
        $range.Text = $data.student1
        $range.Font.Color = [Microsoft.Office.Interop.Word.WdColor]::wdColorAutomatic
        $range.Font.Bold = 1
        $range.HighlightColorIndex = [Microsoft.Office.Interop.Word.WdColorIndex]::wdNoHighlight
    }
    $range = $doc.Content
    if ($range.Find.Execute("[Surname, First Name M.] - [Student ID No.]")) {
        $range.Text = $data.student2
        $range.Font.Color = [Microsoft.Office.Interop.Word.WdColor]::wdColorAutomatic
        $range.Font.Bold = 1
        $range.HighlightColorIndex = [Microsoft.Office.Interop.Word.WdColorIndex]::wdNoHighlight
    }
    Replace-Exact "[Year Level] ([Section])" $data.section $false

    # Introduction paragraphs
    $range = $doc.Content
    while ($range.Find.Execute("[Paragraph 1")) {
        $pRange = $range.Paragraphs.Item(1).Range
        $pRange.Text = $data.p1 + "`r`n"
        $pRange.Font.Color = [Microsoft.Office.Interop.Word.WdColor]::wdColorAutomatic
        $pRange.Font.Italic = 0
        $pRange.HighlightColorIndex = [Microsoft.Office.Interop.Word.WdColorIndex]::wdNoHighlight
        break
    }
    $range = $doc.Content
    while ($range.Find.Execute("[Paragraph 2")) {
        $pRange = $range.Paragraphs.Item(1).Range
        $pRange.Text = $data.p2 + "`r`n"
        $pRange.Font.Color = [Microsoft.Office.Interop.Word.WdColor]::wdColorAutomatic
        $pRange.Font.Italic = 0
        $pRange.HighlightColorIndex = [Microsoft.Office.Interop.Word.WdColorIndex]::wdNoHighlight
        break
    }
    $range = $doc.Content
    while ($range.Find.Execute("[Paragraph 3")) {
        $pRange = $range.Paragraphs.Item(1).Range
        $pRange.Text = $data.p3 + "`r`n"
        $pRange.Font.Color = [Microsoft.Office.Interop.Word.WdColor]::wdColorAutomatic
        $pRange.Font.Italic = 0
        $pRange.HighlightColorIndex = [Microsoft.Office.Interop.Word.WdColorIndex]::wdNoHighlight
        break
    }
    $range = $doc.Content
    while ($range.Find.Execute("[Paragraph 4")) {
        $pRange = $range.Paragraphs.Item(1).Range
        $pRange.Text = $data.p4 + "`r`n"
        $pRange.Font.Color = [Microsoft.Office.Interop.Word.WdColor]::wdColorAutomatic
        $pRange.Font.Italic = 0
        $pRange.HighlightColorIndex = [Microsoft.Office.Interop.Word.WdColorIndex]::wdNoHighlight
        break
    }

    # Statement of the Problem
    $range = $doc.Content
    if ($range.Find.Execute("[Write one broad question your study will answer, e.g., How can a … system improve … at …?]")) {
        $range.Text = $data.sopCentral
        $range.Font.Color = [Microsoft.Office.Interop.Word.WdColor]::wdColorAutomatic
        $range.Font.Italic = 0
        $range.Font.Bold = 1
        $range.HighlightColorIndex = [Microsoft.Office.Interop.Word.WdColorIndex]::wdNoHighlight
    }
    Replace-Exact "[Current process – How is … currently done at …?]" $data.sop1 $false
    Replace-Exact "[Problems – What problems do users encounter in the current process?]" $data.sop2 $false
    Replace-Exact "[Requirements – What features and requirements do the users need?]" $data.sop3 $false
    Replace-Exact "[Study-specific question – A question unique to your study, e.g., what a special feature or AI component may and may not do.]" $data.sop4 $false
    Replace-Exact "[quality characteristics, e.g., functional suitability, usability, reliability, and security]" $data.sop5Chars $false

    # Objectives of the Study
    Replace-Exact "[To develop/design … for … (one sentence that matches your central question).]" $data.objGeneral $false
    Replace-Exact "[Objective that answers SOP 1, e.g., To describe the current … process and its problems.]" $data.obj1 $false
    Replace-Exact "[Objective that answers SOPs 2–3, e.g., To identify the functional and non-functional requirements of the users.]" $data.obj2 $false
    Replace-Exact "[Objective for development, e.g., To design and develop a system with … (list the main features).]" $data.obj3 $false

    # Scope and Delimitation
    $range = $doc.Content
    while ($range.Find.Execute("[Coverage")) {
        $pRange = $range.Paragraphs.Item(1).Range
        $pRange.Text = $data.scopeCoverage + "`r`n"
        $pRange.Font.Color = [Microsoft.Office.Interop.Word.WdColor]::wdColorAutomatic
        $pRange.Font.Italic = 0
        $pRange.HighlightColorIndex = [Microsoft.Office.Interop.Word.WdColorIndex]::wdNoHighlight
        break
    }
    $range = $doc.Content
    while ($range.Find.Execute("[Delimitation")) {
        $pRange = $range.Paragraphs.Item(1).Range
        $pRange.Text = $data.scopeDelim + "`r`n"
        $pRange.Font.Color = [Microsoft.Office.Interop.Word.WdColor]::wdColorAutomatic
        $pRange.Font.Italic = 0
        $pRange.HighlightColorIndex = [Microsoft.Office.Interop.Word.WdColorIndex]::wdNoHighlight
        break
    }

    # Capsule Review
    $range = $doc.Content
    while ($range.Find.Execute("[Paragraph 1 – Summarize 2–3")) {
        $pRange = $range.Paragraphs.Item(1).Range
        $pRange.Text = $data.rev1 + "`r`n"
        $pRange.Font.Color = [Microsoft.Office.Interop.Word.WdColor]::wdColorAutomatic
        $pRange.Font.Italic = 0
        $pRange.HighlightColorIndex = [Microsoft.Office.Interop.Word.WdColorIndex]::wdNoHighlight
        break
    }
    $range = $doc.Content
    while ($range.Find.Execute("[Paragraph 2 – Summarize 2–3")) {
        $pRange = $range.Paragraphs.Item(1).Range
        $pRange.Text = $data.rev2 + "`r`n"
        $pRange.Font.Color = [Microsoft.Office.Interop.Word.WdColor]::wdColorAutomatic
        $pRange.Font.Italic = 0
        $pRange.HighlightColorIndex = [Microsoft.Office.Interop.Word.WdColorIndex]::wdNoHighlight
        break
    }
    $range = $doc.Content
    while ($range.Find.Execute("[Paragraph 3 – Research gap")) {
        $pRange = $range.Paragraphs.Item(1).Range
        $pRange.Text = $data.rev3 + "`r`n"
        $pRange.Font.Color = [Microsoft.Office.Interop.Word.WdColor]::wdColorAutomatic
        $pRange.Font.Italic = 0
        $pRange.HighlightColorIndex = [Microsoft.Office.Interop.Word.WdColorIndex]::wdNoHighlight
        break
    }

    # Theoretical Framework
    Replace-Exact "[name of model or theory, e.g., Input-Process-Output (IPO) model]" "Input-Process-Output (IPO) model" $false
    Replace-Exact "[briefly explain what the model describes]" $data.ipoDesc $false
    Replace-Exact "[knowledge, software, and hardware requirements]" $data.ipoInput $false
    Replace-Exact "[activities, e.g., requirements gathering, design, development, testing, and evaluation]" $data.ipoProcess $false
    Replace-Exact "[the expected system or product and its accompanying outputs]" $data.ipoOutput $false
    Replace-Exact "[Explain how feedback returns to the input stage, if applicable.]" $data.ipoFeedback $false

    # Insert Figure 1 Picture
    $range = $doc.Content
    if ($range.Find.Execute("[Insert your conceptual framework diagram here]")) {
        Write-Host "Found conceptual framework placeholder. Inserting picture..."
        $range.Text = ""
        $shape = $range.InlineShapes.AddPicture($imagePath, $false, $true)
        $shape.Width = 430
        $shape.Height = 236
        Write-Host "Inserted Figure 1 image cleanly!"
    }
    Replace-Exact "[Title of Your Conceptual Framework]" $data.ipoTitle $true

    # Methodology
    $range = $doc.Content
    while ($range.Find.Execute("[State the research design")) {
        $pRange = $range.Paragraphs.Item(1).Range
        $pRange.Text = $data.methDesign + "`r`n"
        $pRange.Font.Color = [Microsoft.Office.Interop.Word.WdColor]::wdColorAutomatic
        $pRange.Font.Italic = 0
        $pRange.HighlightColorIndex = [Microsoft.Office.Interop.Word.WdColorIndex]::wdNoHighlight
        break
    }
    $range = $doc.Content
    while ($range.Find.Execute("[State the sampling technique")) {
        $pRange = $range.Paragraphs.Item(1).Range
        $pRange.Text = $data.methParticipants + "`r`n"
        $pRange.Font.Color = [Microsoft.Office.Interop.Word.WdColor]::wdColorAutomatic
        $pRange.Font.Italic = 0
        $pRange.HighlightColorIndex = [Microsoft.Office.Interop.Word.WdColorIndex]::wdNoHighlight
        break
    }
    Replace-Exact "[Permission – e.g., A permission letter will be submitted to … requesting approval to gather data at …]" $data.methPerm $false
    Replace-Exact "[Interviews or surveys – with whom, and using what instrument.]" $data.methInterviews $false
    Replace-Exact "[Observation or document review – what will be observed or reviewed, if permitted.]" $data.methObs $false
    Replace-Exact "[Follow-up – what will be validated or confirmed with the participants.]" $data.methFollow $false
    Replace-Exact "[Evaluation – e.g., An ISO/IEC 25010 evaluation questionnaire on a 5-point Likert scale will be given after testing.]" $data.methEval $false

    $range = $doc.Content
    while ($range.Find.Execute("[Disclose any AI tools used")) {
        $pRange = $range.Paragraphs.Item(1).Range
        $pRange.Text = $data.methAI + "`r`n"
        $pRange.Font.Color = [Microsoft.Office.Interop.Word.WdColor]::wdColorAutomatic
        $pRange.Font.Italic = 0
        $pRange.HighlightColorIndex = [Microsoft.Office.Interop.Word.WdColorIndex]::wdNoHighlight
        break
    }
    $range = $doc.Content
    while ($range.Find.Execute("[Explain how qualitative data")) {
        $pRange = $range.Paragraphs.Item(1).Range
        $pRange.Text = $data.methPlan + "`r`n"
        $pRange.Font.Color = [Microsoft.Office.Interop.Word.WdColor]::wdColorAutomatic
        $pRange.Font.Italic = 0
        $pRange.HighlightColorIndex = [Microsoft.Office.Interop.Word.WdColorIndex]::wdNoHighlight
        break
    }

    # Ethical and AI Considerations
    $range = $doc.Content
    while ($range.Find.Execute("[Data privacy – Explain compliance")) {
        $pRange = $range.Paragraphs.Item(1).Range
        $pRange.Text = $data.ethData + "`r`n"
        $pRange.Font.Color = [Microsoft.Office.Interop.Word.WdColor]::wdColorAutomatic
        $pRange.Font.Italic = 0
        $pRange.HighlightColorIndex = [Microsoft.Office.Interop.Word.WdColorIndex]::wdNoHighlight
        break
    }
    $range = $doc.Content
    while ($range.Find.Execute("[Research ethics – State the ethical guidelines")) {
        $pRange = $range.Paragraphs.Item(1).Range
        $pRange.Text = $data.ethEthics + "`r`n"
        $pRange.Font.Color = [Microsoft.Office.Interop.Word.WdColor]::wdColorAutomatic
        $pRange.Font.Italic = 0
        $pRange.HighlightColorIndex = [Microsoft.Office.Interop.Word.WdColorIndex]::wdNoHighlight
        break
    }
    $range = $doc.Content
    while ($range.Find.Execute("[AI considerations – Refer to your AI disclosure")) {
        $pRange = $range.Paragraphs.Item(1).Range
        $pRange.Text = $data.ethAI + "`r`n"
        $pRange.Font.Color = [Microsoft.Office.Interop.Word.WdColor]::wdColorAutomatic
        $pRange.Font.Italic = 0
        $pRange.HighlightColorIndex = [Microsoft.Office.Interop.Word.WdColorIndex]::wdNoHighlight
        break
    }

    # Expected Outputs
    $range = $doc.Content
    while ($range.Find.Execute("[Paragraph 1 – Concrete outputs")) {
        $pRange = $range.Paragraphs.Item(1).Range
        $pRange.Text = $data.exp1 + "`r`n"
        $pRange.Font.Color = [Microsoft.Office.Interop.Word.WdColor]::wdColorAutomatic
        $pRange.Font.Italic = 0
        $pRange.HighlightColorIndex = [Microsoft.Office.Interop.Word.WdColorIndex]::wdNoHighlight
        break
    }
    $range = $doc.Content
    while ($range.Find.Execute("[Paragraph 2 – Benefits for other users")) {
        $pRange = $range.Paragraphs.Item(1).Range
        $pRange.Text = $data.exp2 + "`r`n"
        $pRange.Font.Color = [Microsoft.Office.Interop.Word.WdColor]::wdColorAutomatic
        $pRange.Font.Italic = 0
        $pRange.HighlightColorIndex = [Microsoft.Office.Interop.Word.WdColorIndex]::wdNoHighlight
        break
    }
    $range = $doc.Content
    while ($range.Find.Execute("[Paragraph 3 – Dissemination")) {
        $pRange = $range.Paragraphs.Item(1).Range
        $pRange.Text = $data.exp3 + "`r`n"
        $pRange.Font.Color = [Microsoft.Office.Interop.Word.WdColor]::wdColorAutomatic
        $pRange.Font.Italic = 0
        $pRange.HighlightColorIndex = [Microsoft.Office.Interop.Word.WdColorIndex]::wdNoHighlight
        break
    }

    # References
    $range = $doc.Content
    while ($range.Find.Execute("[Author, A. A.")) {
        $pRange = $range.Paragraphs.Item(1).Range
        $pRange.Text = $data.references + "`r`n"
        $pRange.Font.Color = [Microsoft.Office.Interop.Word.WdColor]::wdColorAutomatic
        $pRange.Font.Italic = 0
        $pRange.HighlightColorIndex = [Microsoft.Office.Interop.Word.WdColorIndex]::wdNoHighlight
        break
    }
    $range = $doc.Content
    if ($range.Find.Execute("[List all references in APA 7th edition")) {
        $range.Paragraphs.Item(1).Range.Delete()
    }

    # Advisers
    Replace-Exact "[Name of Suggested Adviser]" $data.adviserName $false
    Replace-Exact "[Reason / Area of Expertise Alignment]" $data.adviserReason $false

    # Student Declaration
    $range = $doc.Content
    if ($range.Find.Execute("[SURNAME, FIRST NAME M.]")) {
        $range.Text = $data.declStudent1
        $range.Font.Color = [Microsoft.Office.Interop.Word.WdColor]::wdColorAutomatic
        $range.Font.Bold = 1
        $range.HighlightColorIndex = [Microsoft.Office.Interop.Word.WdColorIndex]::wdNoHighlight
    }
    $range = $doc.Content
    if ($range.Find.Execute("[SURNAME, FIRST NAME M.]")) {
        $range.Text = $data.declStudent2
        $range.Font.Color = [Microsoft.Office.Interop.Word.WdColor]::wdColorAutomatic
        $range.Font.Bold = 1
        $range.HighlightColorIndex = [Microsoft.Office.Interop.Word.WdColorIndex]::wdNoHighlight
    }
    Replace-Exact "[Month Day, Year]" $data.declDate $false

    # Footer update
    foreach ($section in $doc.Sections) {
        foreach ($footer in $section.Footers) {
            $fRange = $footer.Range
            if ($fRange.Find.Execute("[Title of Your Research Study]")) {
                $fRange.Text = $data.footerTitle
                Write-Host "Updated footer title!"
            }
        }
    }

    # Save outputs
    $saveList = @(
        "C:\Users\pilap\OneDrive\Desktop\ROOTS\ROOTS_Concept_Paper_Official_WLC_Template.docx",
        "C:\Users\pilap\Downloads\Research_Concept_Paper_ROOTS_OFFICIAL.docx",
        "C:\Users\pilap\OneDrive\Desktop\ROOTS\ROOTS_Concept_Paper_Filled_Perfect.docx"
    )

    foreach ($outTarget in $saveList) {
        try {
            Write-Host "Saving to: $outTarget"
            $doc.SaveAs($outTarget, [Microsoft.Office.Interop.Word.WdSaveFormat]::wdFormatXMLDocument)
            Write-Host "Successfully saved to: $outTarget"
        } catch {
            Write-Host "Error saving to $outTarget : $_"
        }
    }

    $doc.Close([Microsoft.Office.Interop.Word.WdSaveOptions]::wdDoNotSaveChanges)
    Write-Host "Document closed cleanly."

} catch {
    Write-Error $_
} finally {
    $word.Quit()
    [System.Runtime.InteropServices.Marshal]::ReleaseComObject($word) | Out-Null
    Write-Host "Word application quit successfully."
}
