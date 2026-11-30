param([switch]$ReadLive)
$ErrorActionPreference = 'Stop'
if ($ReadLive) {
    if ($env:OS -ne 'Windows_NT') { throw 'ReadLive requires Windows.' }
    $os = Get-CimInstance Win32_OperatingSystem -ErrorAction Stop
    $services = @(Get-Service -Name Dnscache,Dhcp -ErrorAction Stop | ForEach-Object { [pscustomobject]@{name=$_.Name;status=$_.Status.ToString()} })
    $caption = $os.Caption
    $scope = 'Read-only local Windows observations; not a health diagnosis'
} else {
    $caption = 'Fictional Windows training device'
    $services = @([pscustomobject]@{name='Dnscache';status='Running'},[pscustomobject]@{name='Dhcp';status='Stopped'})
    $scope = 'Fictional fixture; no live device queried'
}
# Deliberately omit usernames, hostnames, serial numbers, IPs, network adapters and credentials.
[pscustomobject]@{scope=$scope;operating_system=$caption;services=$services;changed_system=$false} | ConvertTo-Json -Depth 4
