Add-Type -AssemblyName System.Drawing

$width = 2000
$height = 1100
$bmp = New-Object System.Drawing.Bitmap($width, $height)
$g = [System.Drawing.Graphics]::FromImage($bmp)

$g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
$g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
$g.Clear([System.Drawing.Color]::White)

# Background subtle card
$bgBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(248, 250, 248))
$g.FillRectangle($bgBrush, 20, 20, $width - 40, $height - 40)

# Colors
$forestDark = [System.Drawing.Color]::FromArgb(27, 58, 43)
$forestGreen = [System.Drawing.Color]::FromArgb(47, 111, 78)
$forestLight = [System.Drawing.Color]::FromArgb(234, 244, 236)
$boxBg = [System.Drawing.Color]::White
$borderColor = [System.Drawing.Color]::FromArgb(180, 210, 190)
$textColor = [System.Drawing.Color]::FromArgb(30, 45, 35)
$grayText = [System.Drawing.Color]::FromArgb(80, 95, 85)

# Fonts
$fontHeader = New-Object System.Drawing.Font("Arial", 28, [System.Drawing.FontStyle]::Bold)
$fontBoxTitle = New-Object System.Drawing.Font("Arial", 22, [System.Drawing.FontStyle]::Bold)
$fontSubTitle = New-Object System.Drawing.Font("Arial", 16, [System.Drawing.FontStyle]::Bold)
$fontBody = New-Object System.Drawing.Font("Arial", 15, [System.Drawing.FontStyle]::Regular)
$fontSmall = New-Object System.Drawing.Font("Arial", 13, [System.Drawing.FontStyle]::Italic)

# Overall Diagram Header
$headerBrush = New-Object System.Drawing.SolidBrush($forestDark)
$stringFormatCenter = New-Object System.Drawing.StringFormat
$stringFormatCenter.Alignment = [System.Drawing.StringAlignment]::Center
$g.DrawString("CONCEPTUAL FRAMEWORK: INPUT - PROCESS - OUTPUT (IPO) MODEL", $fontHeader, $headerBrush, ($width / 2), 50, $stringFormatCenter)

# Helper function to draw rounded rectangle
function Draw-RoundedRectangle($graphics, $pen, $brush, $x, $y, $w, $h, $radius) {
    $path = New-Object System.Drawing.Drawing2D.GraphicsPath
    $d = $radius * 2
    $path.AddArc($x, $y, $d, $d, 180, 90)
    $path.AddArc($x + $w - $d, $y, $d, $d, 270, 90)
    $path.AddArc($x + $w - $d, $y + $h - $d, $d, $d, 0, 90)
    $path.AddArc($x, $y + $h - $d, $d, $d, 90, 90)
    $path.CloseFigure()
    if ($brush) { $graphics.FillPath($brush, $path) }
    if ($pen) { $graphics.DrawPath($pen, $path) }
}

$boxPen = New-Object System.Drawing.Pen($forestGreen, 4)
$boxFill = New-Object System.Drawing.SolidBrush($boxBg)
$headerFill = New-Object System.Drawing.SolidBrush($forestGreen)
$whiteBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::White)
$textBrush = New-Object System.Drawing.SolidBrush($textColor)

# Box dimensions
$boxY = 140
$boxH = 750
$boxW = 560
$gap = 90

# Box 1: INPUT
$box1X = 70
Draw-RoundedRectangle $g $boxPen $boxFill $box1X $boxY $boxW $boxH 20
# Header band
$hdrH = 70
$hdrPath1 = New-Object System.Drawing.Drawing2D.GraphicsPath
$hdrPath1.AddArc($box1X, $boxY, 40, 40, 180, 90)
$hdrPath1.AddArc($box1X + $boxW - 40, $boxY, 40, 40, 270, 90)
$hdrPath1.AddLine($box1X + $boxW, $boxY + $hdrH, $box1X, $boxY + $hdrH)
$hdrPath1.CloseFigure()
$g.FillPath($headerFill, $hdrPath1)
$g.DrawString("INPUT", $fontBoxTitle, $whiteBrush, ($box1X + $boxW / 2), ($boxY + 15), $stringFormatCenter)

$inputContent = @"
• KNOWLEDGE REQUIREMENTS
  - Soil agronomic properties (pH, drainage,
    compaction, texture: loam, clay, sand, rock)
  - Native Philippine tree botanical traits
  - Urban heat island & runoff indices
  - ISO/IEC 25010 software quality model

• SOFTWARE REQUIREMENTS
  - React 19, Vite 8, Node.js runtime
  - React Native / Expo mobile SDK
  - Supabase PostgreSQL database & auth
  - Python OpenCV computer vision photogrammetry

• HARDWARE REQUIREMENTS
  - Administrative client PC & smartphones
  - Commercial quadcopter drone (4K camera)
  - Portable chemical field soil test kits (pH/moisture)
"@
$rect1 = New-Object System.Drawing.RectangleF(($box1X + 25), ($boxY + 90), ($boxW - 50), ($boxH - 110))
$g.DrawString($inputContent, $fontBody, $textBrush, $rect1)

# Box 2: PROCESS
$box2X = $box1X + $boxW + $gap
Draw-RoundedRectangle $g $boxPen $boxFill $box2X $boxY $boxW $boxH 20
$hdrPath2 = New-Object System.Drawing.Drawing2D.GraphicsPath
$hdrPath2.AddArc($box2X, $boxY, 40, 40, 180, 90)
$hdrPath2.AddArc($box2X + $boxW - 40, $boxY, 40, 40, 270, 90)
$hdrPath2.AddLine($box2X + $boxW, $boxY + $hdrH, $box2X, $boxY + $hdrH)
$hdrPath2.CloseFigure()
$g.FillPath($headerFill, $hdrPath2)
$g.DrawString("PROCESS (AGILE SCRUM)", $fontBoxTitle, $whiteBrush, ($box2X + $boxW / 2), ($boxY + 15), $stringFormatCenter)

$processContent = @"
• REQUIREMENTS & PLANNING
  - Stakeholder interviews (CENRO, WLC, NGOs)
  - Backlog prioritization & sprint planning

• SYSTEM DESIGN & ARCHITECTURE
  - UI/UX wireframing, storyboarding, FDD
  - Relational schema & API design

• ITERATIVE DEVELOPMENT SPRINTS
  - Interactive SVG cartographic parcel map
  - AI species-to-soil matching engine
  - QR-code mobile attendance scanner
  - Municipal forester adjudication queue
  - Drone orthomosaic canopy growth telemetry

• TESTING & QUALITY EVALUATION
  - Vitest unit & integration testing (32/32 pass)
  - ISO/IEC 25010 5-point Likert evaluation
  - System Usability Scale (SUS) survey
"@
$rect2 = New-Object System.Drawing.RectangleF(($box2X + 25), ($boxY + 90), ($boxW - 50), ($boxH - 110))
$g.DrawString($processContent, $fontBody, $textBrush, $rect2)

# Box 3: OUTPUT
$box3X = $box2X + $boxW + $gap
Draw-RoundedRectangle $g $boxPen $boxFill $box3X $boxY $boxW $boxH 20
$hdrPath3 = New-Object System.Drawing.Drawing2D.GraphicsPath
$hdrPath3.AddArc($box3X, $boxY, 40, 40, 180, 90)
$hdrPath3.AddArc($box3X + $boxW - 40, $boxY, 40, 40, 270, 90)
$hdrPath3.AddLine($box3X + $boxW, $boxY + $hdrH, $box3X, $boxY + $hdrH)
$hdrPath3.CloseFigure()
$g.FillPath($headerFill, $hdrPath3)
$g.DrawString("OUTPUT", $fontBoxTitle, $whiteBrush, ($box3X + $boxW / 2), ($boxY + 15), $stringFormatCenter)

$outputContent = @"
• FUNCTIONAL ROOTS ECOSYSTEM
  - Web Management Portal for CENRO & Admins
  - Field Volunteer Mobile App (Android/Expo)

• EMPIRICAL ECOLOGICAL DELIVERABLES
  - +85% sapling survival rate optimization
  - 100% transparent municipal audit queue
  - 70% reduction in field inspection man-hours
  - Verifiable 30-year carbon offset telemetry

• INSTITUTIONAL OUTPUTS
  - Certified proposal dossiers & legal permits
  - Automated NSTP/volunteer service records
  - Fully evaluated software quality report
  - Capstone research manuscript for LGU turnover
"@
$rect3 = New-Object System.Drawing.RectangleF(($box3X + 25), ($boxY + 90), ($boxW - 50), ($boxH - 110))
$g.DrawString($outputContent, $fontBody, $textBrush, $rect3)

# Connecting Arrows (Input -> Process -> Output)
$arrowPen = New-Object System.Drawing.Pen($forestGreen, 8)
$arrowPen.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
$arrowPen.EndCap = [System.Drawing.Drawing2D.LineCap]::ArrowAnchor

# Arrow 1: Input -> Process
$a1StartY = $boxY + $boxH / 2
$g.DrawLine($arrowPen, ($box1X + $boxW + 8), $a1StartY, ($box2X - 8), $a1StartY)

# Arrow 2: Process -> Output
$g.DrawLine($arrowPen, ($box2X + $boxW + 8), $a1StartY, ($box3X - 8), $a1StartY)

# Feedback Loop (Bottom: Output -> Input)
$fbPen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(217, 119, 6), 5)
$fbPen.DashStyle = [System.Drawing.Drawing2D.DashStyle]::Dash
$fbPen.EndCap = [System.Drawing.Drawing2D.LineCap]::ArrowAnchor

$fbY = $boxY + $boxH + 40
$fbStartPt = New-Object System.Drawing.Point(($box3X + $boxW / 2), ($boxY + $boxH))
$fbPt1 = New-Object System.Drawing.Point(($box3X + $boxW / 2), $fbY)
$fbPt2 = New-Object System.Drawing.Point(($box1X + $boxW / 2), $fbY)
$fbEndPt = New-Object System.Drawing.Point(($box1X + $boxW / 2), ($boxY + $boxH + 5))

$g.DrawLine($fbPen, $fbStartPt.X, $fbStartPt.Y, $fbPt1.X, $fbPt1.Y)
$g.DrawLine($fbPen, $fbPt1.X, $fbPt1.Y, $fbPt2.X, $fbPt2.Y)
$g.DrawLine($fbPen, $fbPt2.X, $fbPt2.Y, $fbEndPt.X, $fbEndPt.Y)

# Feedback Label
$fbBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(180, 83, 9))
$fontFb = New-Object System.Drawing.Font("Arial", 16, [System.Drawing.FontStyle]::Bold)
$g.DrawString("FEEDBACK LOOP: Iterative Stakeholder Testing, Forecaster Reviews & User Evaluations", $fontFb, $fbBrush, ($width / 2), ($fbY + 10), $stringFormatCenter)

$outputPath = "C:\Users\pilap\OneDrive\Desktop\ROOTS\conceptual_framework_figure1.png"
$bmp.Save($outputPath, [System.Drawing.Imaging.ImageFormat]::Png)
Write-Host "Diagram image created at: $outputPath"

$bmp.Dispose()
$g.Dispose()
