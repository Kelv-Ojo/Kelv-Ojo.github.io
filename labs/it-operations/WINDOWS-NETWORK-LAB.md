# Windows directory and network lab acceptance plan

Status: **not executed**. This plan supports the new personal lab; it is not evidence of an existing Active Directory or network deployment.

The current workstation has no available `Get-ADUser`, `Get-GPO` or `Get-VM` command, and no VirtualBox installation was found. No hypervisor, Windows feature, firewall policy, domain membership or security control has been changed. A CSV membership comparison does not substitute for AD administration.

## Environment

Use legitimately licensed Windows Server and client virtual machines, or official time-limited evaluation media within their terms. An isolated virtual switch must not serve DHCP or DNS to the household or university network. Take snapshots and record the software versions before making changes. Use a reserved test domain such as `corp.example.test` and fictional identities; no employer data or real account passwords.

## Acceptance evidence

| Area | Setup and positive test | Negative test and rollback | Required evidence |
| --- | --- | --- | --- |
| Active Directory | Create a lab OU, test user and role group; verify intended group access from the client. | A user outside the group cannot access the resource; disable the test user and retest; restore snapshot. | Redacted commands and outputs, OU/group map and actual access test. |
| Group Policy | Link one harmless desktop policy only to the lab OU; confirm the client applies it. | A client outside the OU is unaffected; unlink the GPO and confirm removal. | `gpresult` output and before/after observations. |
| DNS | Create a test record on the isolated DNS server; resolve it from the client. | An absent name fails; restore the prior DNS setting and retest. | Forward/reverse lookup results, server setting and rollback check. |
| DHCP | Configure a non-overlapping scope on the isolated switch; confirm lease, mask, gateway and DNS. | An excluded address is not leased; stop only the lab DHCP service and test expected failure/recovery. | Scope, lease and renewal observations with no public client details. |
| VLAN/routing | Use a licensed simulator or isolated virtual network; define permitted and denied paths. | Traffic blocked between disallowed segments; restore configuration. | Executable topology/configs and connectivity matrix. Subnet arithmetic alone is insufficient. |
| IT asset management | Import only fictional VM asset records and link support incidents. | Duplicate IDs and unknown asset links are rejected; restore the database backup. | Automated SQL checks plus the tested restore result. |

Review any VM licensing and host capability before installation. Do not connect a lab DHCP server to a bridged production interface. No claim of successful deployment should be added to a CV until the actual acceptance evidence exists.

Official reference entry points: [AD DS overview](https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/get-started/virtual-dc/active-directory-domain-services-overview), [Group Policy overview](https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/manage/group-policy/group-policy-overview), [Windows Server DNS](https://learn.microsoft.com/en-us/windows-server/networking/dns/dns-overview), [DHCP overview](https://learn.microsoft.com/en-us/windows-server/networking/technologies/dhcp/dhcp-top).
