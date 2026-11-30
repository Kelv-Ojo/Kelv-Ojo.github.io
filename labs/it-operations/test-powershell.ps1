$ErrorActionPreference='Stop'
$checks=0
function Assert-Lab($Condition,$Message){if(-not $Condition){throw $Message};$script:checks++}
$fixture = & "$PSScriptRoot/Get-SupportSnapshot.ps1" | ConvertFrom-Json
Assert-Lab ($fixture.changed_system -eq $false) 'Snapshot must be read-only'
Assert-Lab ($fixture.scope -match 'Fictional') 'Default must be fictional'
Assert-Lab ($fixture.services.Count -eq 2) 'Expected two service observations'
$access = & "$PSScriptRoot/Compare-Access.ps1" | ConvertFrom-Json
Assert-Lab ($access.findings.Count -eq 2) 'Expected missing and unexpected membership'
Assert-Lab (@($access.findings | Where-Object finding -eq 'Unexpected membership').Count -eq 1) 'Unexpected membership not detected'
$temp=Join-Path ([IO.Path]::GetTempPath()) ('kelvin-itlab-'+[guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $temp | Out-Null
try {
    $same=Join-Path $temp 'same.csv'
    "account,group`nLAB-ANALYST,reportreaders`nlab-support,SupportReaders" | Set-Content -LiteralPath $same
    $result=& "$PSScriptRoot/Compare-Access.ps1" -ObservedPath $same | ConvertFrom-Json
    Assert-Lab ($result.findings.Count -eq 0) 'Membership comparison should ignore case'
    "account,group`na,A`na,A" | Set-Content -LiteralPath $same
    $rejected=$false;try{ & "$PSScriptRoot/Compare-Access.ps1" -ObservedPath $same | Out-Null }catch{$rejected=$true}
    Assert-Lab $rejected 'Duplicate membership should be rejected'
    "account,group`na," | Set-Content -LiteralPath $same
    $rejected=$false;try{ & "$PSScriptRoot/Compare-Access.ps1" -ObservedPath $same | Out-Null }catch{$rejected=$true}
    Assert-Lab $rejected 'Empty membership group should be rejected'
}finally{
    # This exact uniquely created directory contains only disposable test CSVs.
    Get-ChildItem -LiteralPath $temp -File | Remove-Item
    Remove-Item -LiteralPath $temp
}
Write-Output "PASS: $checks PowerShell assertions"
