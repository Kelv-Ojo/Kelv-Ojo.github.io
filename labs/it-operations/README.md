# IT operations personal lab

New personal portfolio work, November 2026, developed with Codex assistance. This is separate from the recovered BSc reports. All accounts, assets and incidents in the fixtures are fictional. The lab makes no claim of commercial service-desk experience, an ITIL certification, a live Active Directory deployment or measured business savings.

## Problem and implementation

A support team needs consistent asset records, incident states and access-review evidence. Python and SQLite enforce record integrity, retain state-change history and produce a reproducible reporting snapshot. PowerShell compares intended versus observed memberships and offers a read-only Windows service snapshot. The portfolio preview filters the checked-in SQL report; it is not connected to a live organisation.

## Run

Requires Python 3.10+ with its standard SQLite module and PowerShell 7. No external packages, API keys or administrator privileges are needed for the fixtures.

From this directory:

```text
python -m unittest -v test_itops.py
python itops.py
python itops.py --output new-report.json
pwsh -NoProfile -File ./test-powershell.ps1
pwsh -NoProfile -File ./Compare-Access.ps1
pwsh -NoProfile -File ./Get-SupportSnapshot.ps1
```

The output option requires a new filename and refuses to overwrite an existing file. Databases are built in memory, leaving original project files intact. The checked-in `report.json` must match a fresh SQL calculation; the test fails if it drifts. To update a preview, generate a new JSON file, compare it with the existing snapshot and replace it deliberately after review.

Optional on your own Windows computer:

```text
pwsh -NoProfile -File ./Get-SupportSnapshot.ps1 -ReadLive
```

This reads the OS caption and the DNS Client/DHCP Client service states. It changes no services or network settings. It omits usernames, hostnames, serial numbers, IP addresses and credentials. A running service is an observation, not proof that DNS resolution or DHCP allocation works. Live observations are not published with the fictional fixtures.

## What is verified

- Foreign keys reject tickets for missing assets; unique keys reject duplicate asset records.
- SQL joins retain assets with no tickets and avoid multiplying assets by incident count.
- Only allowed incident transitions succeed. Closure requires evidence; reopening requires a reason and clears the old resolution.
- SQL parameters prevent an incident identifier from being interpreted as SQL.
- SQLite backup and restore retain the same reporting result. Connections are closed explicitly for reliable Windows file cleanup.
- PowerShell reports unexpected and missing access, rejects malformed/duplicate rows and compares memberships without case sensitivity.
- The fictional priority matrix is `min(4, impact + urgency - 1)`. It is an explicit exercise rule, not a universal ITIL requirement or a measured SLA.

## Boundaries and next steps

There is no authentication, network API, production database, concurrent-user workflow or live directory integration. Do not deploy this code as a production service. The browser preview is read-only; state changes are exercised through Python tests, not a pretend browser save button.

For genuine AD/GPO, VLAN, DNS and DHCP administration evidence, follow [the isolated-lab acceptance plan](WINDOWS-NETWORK-LAB.md). Its domain and network tests remain **not executed** until a licensed isolated environment is available. No real infrastructure is changed by this portfolio work.

Original implementation and synthetic fixtures are available for review here; no university submission or third-party dataset was reused. Template rights belong to their respective owners and do not apply to these separately authored source files. No new blanket licence is applied to the surrounding repository.
