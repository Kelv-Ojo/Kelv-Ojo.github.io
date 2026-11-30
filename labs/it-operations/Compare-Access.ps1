param(
    [string]$DesiredPath = "$PSScriptRoot/fixtures/desired-access.csv",
    [string]$ObservedPath = "$PSScriptRoot/fixtures/observed-access.csv"
)
$ErrorActionPreference = 'Stop'
function Read-Memberships([string]$Path) {
    $rows = @(Import-Csv -LiteralPath $Path)
    if ($rows.Count -eq 0) { throw 'Membership CSV must contain data rows.' }
    $keys = [System.Collections.Generic.HashSet[string]]::new([System.StringComparer]::OrdinalIgnoreCase)
    foreach ($row in $rows) {
        if ([string]::IsNullOrWhiteSpace($row.account) -or [string]::IsNullOrWhiteSpace($row.group)) { throw 'account and group are required.' }
        # A control separator prevents ambiguous concatenation of the two fields.
        if ($row.account.Contains([char]31) -or $row.group.Contains([char]31)) { throw 'Control separators are not permitted.' }
        $key = $row.account.Trim() + [char]31 + $row.group.Trim()
        if (-not $keys.Add($key)) { throw 'Duplicate account/group membership.' }
    }
    return ,$keys
}
$desired = Read-Memberships $DesiredPath
$observed = Read-Memberships $ObservedPath
$findings = @(
    foreach ($key in $observed) { if (-not $desired.Contains($key)) { $parts=$key.Split([char]31); [pscustomobject]@{account=$parts[0];group=$parts[1];finding='Unexpected membership'} } }
    foreach ($key in $desired) { if (-not $observed.Contains($key)) { $parts=$key.Split([char]31); [pscustomobject]@{account=$parts[0];group=$parts[1];finding='Missing membership'} } }
)
[pscustomobject]@{scope='Fictional CSV access review; no directory queried or changed';findings=$findings} | ConvertTo-Json -Depth 4
