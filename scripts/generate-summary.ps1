# Writes SUMMARY.md for mdBook from the proposal files. Every proposal is listed under its folder, so a new file is part
# of the book without an edit to the summary. README.md is the introduction; TEMPLATE.md is not a proposal.
param(
    [string]$Root = (Split-Path -Parent $PSScriptRoot)
)

$groups = [ordered]@{
    '1.0'          = 'Version 1.0'
    'experimental' = 'Experimental'
    'planned'      = 'Planned'
}

$lines = [System.Collections.Generic.List[string]]::new()
$lines.Add('# Summary')
$lines.Add('')
$lines.Add('[Introduction](README.md)')

foreach ($folder in $groups.Keys) {
    $path = Join-Path $Root $folder
    if (-not (Test-Path $path)) {
        continue
    }

    $lines.Add('')
    $lines.Add('---')
    $lines.Add('')
    $lines.Add("# $($groups[$folder])")
    $lines.Add('')

    $files = Get-ChildItem -Path $path -Filter '*.md' | Sort-Object Name
    foreach ($file in $files) {
        $title = (Get-Content -Path $file.FullName -TotalCount 1).TrimStart('#').Trim()
        if ([string]::IsNullOrWhiteSpace($title)) {
            $title = $file.BaseName
        }

        $relative = "$folder/$($file.Name)"
        $lines.Add("- [$title]($relative)")
    }
}

$summary = Join-Path $Root 'SUMMARY.md'
Set-Content -Path $summary -Value $lines -Encoding utf8
Write-Output "Wrote $summary with $(@($lines | Where-Object { $_ -match '^- \[' }).Count) proposals."
