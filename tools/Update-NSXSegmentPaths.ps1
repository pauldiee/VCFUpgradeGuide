#Requires -Version 5.1

<#
.SYNOPSIS
    Points the segment references in an NSX DFW export to the segment IDs on
    the target NSX (for example the segments HCX Network Extension created).
    Works offline on CSV files; changes nothing in NSX.

.DESCRIPTION
    Security groups (members through a PathExpression), DFW policies and DFW
    rules refer to segments by path, for example /infra/segments/<id>. When
    the target segments have other IDs than the source segments, those
    references point at segments that don't exist on the target, and the
    import fails on them. Typical case: networks extended with HCX, whose
    target segment HCX creates under its own ID and name.

    This script reads the CSV files of a DFW export (one row per object, the
    full object in a RawJson column, as written by Jeroen Buren's
    NSXMigrationToolkit) and a mapping file, and replaces every
    /segments/<SourceId> with /infra/segments/<TargetId>:

      - in every column (RawJson and the readable review columns);
      - in one pass per value, so a target ID that equals another source ID
        is never replaced a second time;
      - also for Tier-1-scoped source paths
        (/infra/tier-1s/<t1>/segments/<id>).

    The input files are not changed. For each file with at least one change
    it writes a copy with -OutputSuffix, plus one list of every change.

    MAPPING FILE (-MappingFile), either of:
      SourceId, TargetId          a mapping made or checked by hand
      SegmentId, TargetCandidate  segment_references.csv from the segment
                                  comparison on docs.hollebollevsan.nl
                                  (docs/31, step 4.8); rows with no candidate
                                  or with several ("a; b") are skipped with a
                                  warning
    The mapping is applied as given: check it first. A source ID mapped to
    two different target IDs stops the script.

    WARNINGS
      - A replaced path followed by /ports/<id> points at a segment port: the
        port ID is different on the target, check that one by hand.
      - Segment IDs that the files refer to but the mapping doesn't cover are
        listed at the end and left unchanged.

    OUTPUTS
      <file><OutputSuffix>.csv   copy of each changed input file
      segment_path_changes.csv   one row per replaced path in RawJson: File,
                                 ObjectId, Object, PolicyId, OldPath,
                                 NewPath, Note. Written in -DryRun too.

.PARAMETER InputFile
    One or more CSV files of the DFW export with a RawJson column, typically
    the groups, policies and rules files (sanitized or not).

.PARAMETER MappingFile
    The mapping CSV, see MAPPING FILE above.

.PARAMETER OutputSuffix
    Suffix for the changed copies. Default: _segments
    (NSX_Groups_sanitized.csv becomes NSX_Groups_sanitized_segments.csv).

.PARAMETER ChangesFile
    Path of the list of changes. Default: segment_path_changes.csv in the
    folder of the first input file.

.PARAMETER LogFile
    Also write every log line to this file.

.PARAMETER DryRun
    Show what would change and write the list of changes, but don't write
    the changed copies.

.EXAMPLE
    .\Update-NSXSegmentPaths.ps1 -MappingFile .\segment_references.csv `
        -InputFile .\import\NSX_Groups_sanitized.csv, .\import\NSX_Policies_sanitized.csv, .\import\NSX_Rules_sanitized.csv -DryRun

    Logs every path it would replace and writes segment_path_changes.csv
    next to the groups file. No copies are written.

.EXAMPLE
    .\Update-NSXSegmentPaths.ps1 -MappingFile .\segment_map.csv `
        -InputFile .\import\NSX_Groups_sanitized.csv -LogFile .\segment-paths.log

    Writes NSX_Groups_sanitized_segments.csv with the new paths.

.NOTES
    Script  : Update-NSXSegmentPaths.ps1
    Version : 1.0.0
    Author  : Paul van Dieen
    Blog    : https://www.hollebollevsan.nl
    Requires: PowerShell 5.1+ (Windows PowerShell) or PowerShell 7+.
              No NSX connection, no modules.
    Tested  : test data on PowerShell 7 and Windows PowerShell 5.1
              (2026-12-09); not yet on a real export.
    Credits : The CSV layout (RawJson column) is the export format of
              NSXMigrationToolkit by Jeroen Buren,
              https://github.com/jeroenburen/NSXMigrationToolkit. This script
              is separate from that toolkit and contains none of its code.
    Exit codes: 0 = done, 1 = fatal error.
#>

<# CHANGELOG
    v1.0.0  2026-12-09  Paul van Dieen  Initial release: replace segment paths in a DFW export from a mapping file
#>

[CmdletBinding()]
param(
    [Parameter(Mandatory)][string[]]$InputFile,
    [Parameter(Mandatory)][string]$MappingFile,
    [string]$OutputSuffix = '_segments',
    [string]$ChangesFile  = '',
    [string]$LogFile      = '',
    [switch]$DryRun
)

$scriptVersion = '1.0.0'
$scriptAuthor  = 'Paul van Dieen'
$scriptBlogUrl = 'https://www.hollebollevsan.nl'

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

Write-Host ''
Write-Host "  Update-NSXSegmentPaths v$scriptVersion" -ForegroundColor Cyan
Write-Host "  $scriptAuthor - $scriptBlogUrl" -ForegroundColor DarkCyan
Write-Host ''

# ─────────────────────────────────────────────────────────────
# Helpers
# ─────────────────────────────────────────────────────────────
function Write-Log {
    param([string]$Message, [ValidateSet('INFO', 'WARN', 'ERROR', 'OK')][string]$Level = 'INFO')
    $line  = '[{0}][{1}] {2}' -f (Get-Date -Format 'yyyy-MM-dd HH:mm:ss'), $Level, $Message
    $color = @{ INFO = 'Gray'; WARN = 'Yellow'; ERROR = 'Red'; OK = 'Green' }[$Level]
    Write-Host $line -ForegroundColor $color
    if ($LogFile) { Add-Content -Path $LogFile -Value $line -Encoding UTF8 }
}

function Get-RowValue {
    # StrictMode-safe read of an optional CSV column
    param([object]$Row, [string]$Name)
    if ($Row.PSObject.Properties[$Name]) { return [string]$Row.$Name }
    return ''
}

function ConvertFrom-JsonEscape {
    # Turns \uXXXX escapes into the character, so an ID written as an escape
    # (Windows PowerShell writes ' < > & that way) is found by the path regex.
    # A quote, a backslash and control characters stay escaped, so the JSON
    # stays valid. An escape preceded by a backslash is left alone.
    param([string]$Text)
    if (-not $Text -or -not $Text.Contains('\u')) { return $Text }
    return [regex]::Replace($Text, '(?<!\\)\\u([0-9a-fA-F]{4})', {
            param($m)
            $code = [Convert]::ToInt32($m.Groups[1].Value, 16)
            if ($code -lt 32 -or $code -eq 34 -or $code -eq 92) { return $m.Value }
            return [string][char]$code
        })
}

function Read-SegmentMap {
    # Returns @{ Map = source -> target (case-sensitive, like NSX IDs);
    #            Skipped = number of source IDs left out }
    param([Parameter(Mandatory)][string]$Path)

    $rows = @(Import-Csv -Path $Path -Encoding UTF8)
    if ($rows.Count -eq 0) { throw "The mapping file is empty: $Path" }

    $cols = @($rows[0].PSObject.Properties.Name)
    if ($cols -contains 'SourceId' -and $cols -contains 'TargetId') {
        $srcCol = 'SourceId'; $tgtCol = 'TargetId'
    }
    elseif ($cols -contains 'SegmentId' -and $cols -contains 'TargetCandidate') {
        $srcCol = 'SegmentId'; $tgtCol = 'TargetCandidate'
    }
    else {
        throw "The mapping file needs the columns SourceId,TargetId or SegmentId,TargetCandidate: $Path"
    }
    Write-Log "Mapping: $($rows.Count) row(s) in $(Split-Path $Path -Leaf), columns $srcCol -> $tgtCol"

    $map    = [System.Collections.Generic.Dictionary[string, string]]::new([System.StringComparer]::Ordinal)
    $warned = [System.Collections.Generic.HashSet[string]]::new([System.StringComparer]::Ordinal)

    foreach ($r in $rows) {
        $src = "$($r.$srcCol)".Trim()
        $tgt = "$($r.$tgtCol)".Trim()
        if (-not $src) { continue }

        if (-not $tgt -or $tgt.Contains(';')) {
            if ($warned.Add($src)) {
                if ($tgt) { Write-Log "Mapping: '$src' has several candidates ($tgt); left unchanged. Pick one in a SourceId,TargetId file." WARN }
                else      { Write-Log "Mapping: '$src' has no target ID; left unchanged." WARN }
            }
            continue
        }
        if ($src -ceq $tgt) { continue }

        if ($map.ContainsKey($src)) {
            if ($map[$src] -cne $tgt) { throw "The mapping file maps '$src' to both '$($map[$src])' and '$tgt'." }
            continue
        }
        $map[$src] = $tgt
    }

    # segment_references.csv repeats IDs: an ID with a target in one row and
    # no target in another is mapped, so it doesn't count as skipped.
    $skipped = @($warned | Where-Object { -not $map.ContainsKey($_) }).Count
    return @{ Map = $map; Skipped = $skipped }
}

# ─────────────────────────────────────────────────────────────
# Main
# ─────────────────────────────────────────────────────────────
$stats = [ordered]@{
    'Mapping entries'            = 0
    'Mapping rows skipped'       = 0
    'Files read'                 = 0
    'Files written'              = 0
    'Rows changed'               = 0
    'Paths replaced'             = 0
    'Segment port paths (check)' = 0
    'Unmapped segment IDs'       = 0
}

try {
    foreach ($f in $InputFile) { if (-not (Test-Path -LiteralPath $f)) { throw "Input file not found: $f" } }
    if (-not (Test-Path -LiteralPath $MappingFile)) { throw "Mapping file not found: $MappingFile" }
    if (-not $ChangesFile) {
        $ChangesFile = Join-Path (Split-Path -Parent (Resolve-Path -LiteralPath $InputFile[0]).Path) 'segment_path_changes.csv'
    }
    if ($DryRun) { Write-Log '[DryRun] Nothing is written except the list of changes.' WARN }

    $m   = Read-SegmentMap -Path $MappingFile
    $map = $m.Map
    $stats['Mapping entries']      = $map.Count
    $stats['Mapping rows skipped'] = $m.Skipped
    if ($map.Count -eq 0) { throw 'The mapping file has no usable SourceId -> TargetId pairs.' }

    # One regex for all source IDs, longest first so an ID that is the start
    # of another ID never wins. The ID ends at / " ; whitespace or the end.
    $alternation = (@($map.Keys) | Sort-Object { $_.Length } -Descending |
        ForEach-Object { [regex]::Escape($_) }) -join '|'
    $mapRegex = [regex]::new("(?:/infra/tier-1s/[^/""]+|/infra)/segments/(?<id>$alternation)(?=[/"";\s]|$)")
    $anyRegex = [regex]::new('/segments/(?<id>[^/";\s]+)')
    $targets  = [System.Collections.Generic.HashSet[string]]::new([string[]]@($map.Values), [System.StringComparer]::Ordinal)
    $unmapped = [System.Collections.Generic.Dictionary[string, int]]::new([System.StringComparer]::Ordinal)
    $changes  = [System.Collections.Generic.List[object]]::new()
    $evaluator = { param($hit) '/infra/segments/' + $map[$hit.Groups['id'].Value] }

    $fileNo = 0
    foreach ($file in $InputFile) {
        $fileNo++
        $stats['Files read']++
        $leaf = Split-Path $file -Leaf
        $rows = @(Import-Csv -Path $file -Encoding UTF8)
        Write-Log "File $fileNo of $($InputFile.Count): $leaf, $($rows.Count) row(s)"
        if ($rows.Count -gt 0 -and -not $rows[0].PSObject.Properties['RawJson']) {
            Write-Log "$leaf has no RawJson column; only the other columns are updated." WARN
        }
        $fileChanged = 0

        foreach ($row in $rows) {
            $rowChanged = $false
            foreach ($prop in @($row.PSObject.Properties)) {
                $text = [string]$prop.Value
                if (-not $text -or -not $text.Contains('/segments/')) { continue }
                $isRaw = $prop.Name -eq 'RawJson'
                if ($isRaw) {
                    $text = ConvertFrom-JsonEscape $text
                    foreach ($a in $anyRegex.Matches($text)) {
                        $id = $a.Groups['id'].Value
                        if (-not $map.ContainsKey($id) -and -not $targets.Contains($id)) {
                            if ($unmapped.ContainsKey($id)) { $unmapped[$id]++ } else { $unmapped[$id] = 1 }
                        }
                    }
                }

                $found = $mapRegex.Matches($text)
                if ($found.Count -eq 0) { continue }

                if ($isRaw) {
                    $objId = Get-RowValue $row 'Id'
                    foreach ($hit in $found) {
                        $newPath = '/infra/segments/' + $map[$hit.Groups['id'].Value]
                        $note    = ''
                        if ($text.Substring($hit.Index + $hit.Length).StartsWith('/ports/')) {
                            $note = 'Segment port: the port ID differs on the target, check by hand'
                            $stats['Segment port paths (check)']++
                            Write-Log "  $leaf, ${objId}: $($hit.Value)/ports/... is a segment port path; check it by hand." WARN
                        }
                        $changes.Add([PSCustomObject]@{
                                File     = $leaf
                                ObjectId = $objId
                                Object   = Get-RowValue $row 'DisplayName'
                                PolicyId = Get-RowValue $row 'PolicyId'
                                OldPath  = $hit.Value
                                NewPath  = $newPath
                                Note     = $note
                            })
                        $stats['Paths replaced']++
                        $prefix = if ($DryRun) { '[DryRun] Would replace' } else { 'Replace' }
                        Write-Log "  $prefix in ${leaf}, ${objId}: $($hit.Value) -> $newPath"
                    }
                }

                $prop.Value = $mapRegex.Replace($text, $evaluator)
                $rowChanged = $true
            }
            if ($rowChanged) { $fileChanged++ }
        }

        $stats['Rows changed'] += $fileChanged
        if ($fileChanged -eq 0) {
            Write-Log "  ${leaf}: no mapped segment references, no copy written."
            continue
        }
        $outFile = if ($file -match '\.csv$') { $file -replace '\.csv$', "$OutputSuffix.csv" } else { "$file$OutputSuffix.csv" }
        if ($DryRun) {
            Write-Log "  [DryRun] Would write $fileChanged changed row(s) to $outFile" WARN
        }
        else {
            $rows | Export-Csv -Path $outFile -NoTypeInformation -Encoding UTF8
            $stats['Files written']++
            Write-Log "  ${leaf}: $fileChanged row(s) changed, written to $outFile" OK
        }
    }

    if ($changes.Count -gt 0) {
        $changes | Export-Csv -Path $ChangesFile -NoTypeInformation -Encoding UTF8
        Write-Log "List of changes: $ChangesFile ($($changes.Count) path(s))"
    }

    $stats['Unmapped segment IDs'] = $unmapped.Count
    if ($unmapped.Count -gt 0) {
        Write-Log 'Segment IDs the files refer to but the mapping does not cover (left unchanged):' WARN
        foreach ($id in ($unmapped.Keys | Sort-Object)) { Write-Log "  $id ($($unmapped[$id]) reference(s))" WARN }
    }
    $fatal = $false
}
catch {
    Write-Log "FATAL: $($_.Exception.Message)" ERROR
    $fatal = $true
}

Write-Host ''
Write-Host '  Summary' -ForegroundColor Cyan
foreach ($k in $stats.Keys) {
    $warn  = ($k -match 'skipped|check|Unmapped') -and $stats[$k] -gt 0
    $label = if ($DryRun -and $k -in @('Paths replaced', 'Rows changed')) { "$k (would be)" } else { $k }
    Write-Host ('    {0,-32} {1}' -f $label, $stats[$k]) -ForegroundColor $(if ($warn) { 'Yellow' } else { 'Gray' })
}
Write-Host ''
if (-not $fatal) {
    Write-Host '  Next: check segment_path_changes.csv, then import the *_segments.csv files.' -ForegroundColor Cyan
    Write-Host ''
}

if ($fatal) { exit 1 }
exit 0
