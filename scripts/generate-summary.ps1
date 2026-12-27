# Writes SUMMARY.md for mdBook from the proposal files. Every proposal is listed under its folder and its status, so a new
# file is part of the book without an edit to the summary. README.md is the introduction; TEMPLATE.md is not a proposal.
param(
    [string]$Root = (Split-Path -Parent $PSScriptRoot)
)

# Each group is a collapsible section in the sidebar. Experimental and planned come first, version 1.0 last.
$groups = [ordered]@{
    'experimental' = 'Experimental'
    'planned'      = 'Planned'
    '1.0'          = 'Version 1.0'
}

# Status sections inside a group, in this order. Any other status comes after them.
$statusOrder = 'In Progress', 'Discussion', 'Draft', 'Accepted', 'Implemented', 'Rejected'

function Get-ProposalStatus([string]$path) {
    $line = Get-Content -Path $path -TotalCount 3 | Where-Object { $_ -match '^Status:' } | Select-Object -First 1
    if (-not $line) {
        return 'Unknown'
    }
    # The header lines end with a hard line break, a trailing backslash, which is not part of the status.
    return (($line -replace '^Status:\s*', '') -replace '\\$', '').Trim()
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

    $lines.Add("- [$($groups[$folder])]()")

    $files = Get-ChildItem -Path $path -Filter '*.md' | Sort-Object Name
    $byStatus = @($files | Group-Object { Get-ProposalStatus $_.FullName })
    $sorted = @($byStatus | Sort-Object { $index = [array]::IndexOf($statusOrder, $_.Name); if ($index -lt 0) { $statusOrder.Count } else { $index } }, Name)

    foreach ($statusGroup in $sorted) {
        $lines.Add("  - [$($statusGroup.Name)]()")

        foreach ($file in $statusGroup.Group) {
            $title = (Get-Content -Path $file.FullName -TotalCount 1).TrimStart('#').Trim()
            if ([string]::IsNullOrWhiteSpace($title)) {
                $title = $file.BaseName
            }

            $relative = "$folder/$($file.Name)"
            $lines.Add("    - [$title]($relative)")
        }
    }
}

$summary = Join-Path $Root 'SUMMARY.md'
Set-Content -Path $summary -Value $lines -Encoding utf8
Write-Output "Wrote $summary with $(@($lines | Where-Object { $_ -match '^    - \[' }).Count) proposals."
