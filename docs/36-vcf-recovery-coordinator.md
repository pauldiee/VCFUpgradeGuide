# VCF Recovery Coordinator: guided instance recovery on VCF 9.1

**VCF only.** The Recovery Coordinator reads an SDDC Manager backup and
drives the SDDC Manager, vCenter and NSX restore cmdlets. Without SDDC
Manager there is nothing for it to read.

The VCF Recovery Coordinator is a PowerShell module with a Windows UI that
runs a VCF recovery as one ordered plan. Broadcom's 9.1 docs describe it
as *"a PowerShell UI that guides you through a VCF recovery from start to
finish"*. It covers two families of plans: **Instance Backup & Restore
(IBR)**, which rebuilds a management domain, workload domain, cluster or
fleet component from backups, and **Fleet Disaster Recovery (FDR)**,
which fails fleet components over to another site and back.

This page sets out what TechDocs says about it, then walks through a
first lab test: installing it, making and reading an SDDC Manager backup,
and loading the Management Domain Recovery plan. **No restore was run.**
Everything marked *Lab-verified* comes from that test (Holodeck lab, VCF
9.1.1.0200, module 9.1.2.1003, 2026-12-09).

Why it matters around an upgrade: from 9.1.1 the SDDC Manager backup no
longer holds the credentials database (see [Backups you need
first](#backups-you-need-first)). A recovery procedure written for 9.1.0
or earlier is missing a step after the upgrade.

## Which module for which release

The module was renamed between 9.0 and 9.1. Both TechDocs pages install it
from the PowerShell Gallery.

| VCF release | Module | Prerequisite check | Source |
| --- | --- | --- | --- |
| 9.0 | `VMware.CloudFoundation.InstanceRecovery`, pinned to `9.0.2.1002` | `Confirm-VCFInstanceRecoveryPreReqs` | [VCF Instance Backup and Restore (9.0)](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-0/fleet-management/-vmware-cloud-foundation-instance-recovery.html) |
| 9.1 | `VCF.RecoveryCoordinator`, no version pin | `Confirm-VCFRecoveryCoordinatorPrerequisites` (lab) | [VCF Instance Backup and Restore (9.1)](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/fleet-management/-vmware-cloud-foundation-instance-recovery.html), [VCF Fleet Disaster Recovery (9.1)](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/fleet-management/vcf-fleet-disaster-recovery.html) |

Between them, versions `9.1.0.1002` to `9.1.1.1003` of
`VMware.CloudFoundation.InstanceRecovery` were also published to the
Gallery. The first `VCF.RecoveryCoordinator` version there is
`9.1.2.1002` (24 Nov 2026); `9.1.2.1003` followed on 2 Dec 2026.

TechDocs doesn't say which 9.1 maintenance releases (9.1.0, 9.1.1, 9.1.2)
a given module version supports. The `docs/index.md` that ships inside
module 9.1.2.1003 lists only *"VMware Cloud Foundation 9.0.x"*, a
leftover from the old module rather than a statement about 9.1. Test the
plan you intend to use on your own release before you rely on it.

The module's README says *"VCF Recovery Coordinator is officially
supported by Broadcom. Use an official Broadcom release for recovery."*

## What TechDocs asks for

The prerequisites table on the 9.1 Instance Backup and Restore page, word
for word:

> Microsoft Windows 2022 (minimum); Recommended 16GB RAM; Microsoft
> PowerShell 7.5.x (minimum); VMware OVF Tool; OpenSSL lite version
> 1.0.2g or higher installed and added to the Windows PATH system
> variable.; PowerCLI DefaultVIServerMode setting must be configured as
> Multiple for the all AllUsers scope

Followed by these install commands:

```powershell
Install-Module -Name VCF.PowerCLI -MinimumVersion 9.1.0 -Scope AllUsers -Force
Install-Module -Name Posh-SSH -RequiredVersion 3.0.8 -Scope AllUsers -Force
Install-Module -Name VCF.RecoveryCoordinator -Scope AllUsers -Force
```

The Fleet Disaster Recovery page has the same list without OVF Tool and
with *"Kubectl latest version"* added. Start the UI with
`Start-VCFRecoveryCoordinator`.

### Topologies it does not restore

The 9.1 page lists what is out of scope for recovery with this guidance:
*"vSphere Supervisor; vSphere Kubernetes Service"*. Supported are single
and multiple VCF domains and clusters, one or more distributed switches,
the single-rack, multi-rack layer 2 and stretched cluster models, and vSAN
ESA and OSA. If a management domain runs Supervisor or VKS workloads, plan
their recovery separately.

### Backups you need first

The recovery reads backups; it cannot make up for one that doesn't exist.
From the 9.1 page:

> From VMware Cloud Foundation 9.1.1 and later, the SDDC Manager
> credentials database is no longer part of the SDDC Manager backup. You
> must use the SDDC Manager credentials API to regularly backup the
> credentials database and store it in a secure location.

The same page requires *"scheduled backups for VCF Management Services
and VCF Automation"* to capture all the component data. For a management
domain recovery, the plan's variables (lab-verified) ask for:

- the SDDC Manager backup (`vcf-backup-*.tar.gz`) and its encryption
  passphrase
- a credentials export from `GET /v1/credentials` (9.1.1 and later)
- the vCenter file-based backup and its backup location
- the NSX Manager backup on SFTP and its passphrase
- the SDDC Manager, vCenter and NSX Manager OVAs that match the backups

Setting up the backup targets themselves is covered in [Backup target in
the Deployment Planning
guide](https://vcf-planning.hollebollevsan.nl/docs/08-backup-target/).

## The recovery plans

The module ships these plans (from its plan catalog, module 9.1.2.1003).
Three FDR plans are marked beta and only appear in Engineering mode.

| Type | Plan | Notes |
| --- | --- | --- |
| IBR | Management Domain Recovery | Can start from the SDDC Manager backup file itself |
| IBR | Workload Domain Recovery | Starts from the extracted data of the management domain recovery |
| IBR | Additional Cluster Recovery | One run per non-default cluster |
| IBR | Fleet Component Recovery | VCF Management Services, Log Management, VCF Automation, Telemetry |
| IBR | Restore Cluster settings after Domain Restore | VM overrides, VM locations, DRS groups and rules, VM tags |
| FDR | Failover Fleet Components | |
| FDR | Failback Fleet Components | Out of beta in 9.1.2.1003 (module changelog) |
| FDR | Recover NSX Manager / vCenter / SDDC Manager in alternate location | Beta, Engineering mode only |

The Fleet DR plans also use the supporting scripts that Broadcom publishes
in [KB 443506](https://knowledge.broadcom.com/external/article/443506)
(*"Supporting Scripts for VCF Fleet Disaster Recovery Failover and
Failback"*, environment VCF 9.1.0.x and 9.1.1). The module carries the
same script names in its own `scripts` folder.

## Lab walkthrough: install, back up, read, load the plan

*Lab-verified, Holodeck lab, VCF 9.1.1.0200, module 9.1.2.1003,
2026-12-09.* The workstation was Windows 11 with PowerShell 7.6 and VCF
PowerCLI 9.1.2 already installed.

### 1. Install the module and its prerequisites

```powershell
Install-Module -Name Posh-SSH -RequiredVersion 3.0.8 -Repository PSGallery
Install-Module -Name VCF.RecoveryCoordinator -Repository PSGallery
winget install --id ShiningLight.OpenSSL.Light --exact
# add C:\Program Files\OpenSSL-Win64\bin to the PATH, open a new console
Confirm-VCFRecoveryCoordinatorPrerequisites
```

The check looks for `tar.exe`, Posh-SSH **3.0.8 exactly**, VCF PowerCLI,
OpenSSL (installed and on the PATH) and `DefaultVIServerMode Multiple`.
Two things to know:

- **Don't run the install snippet inside the module.** The module's own
  `docs/snippets/install-module.ps1` installs `VMware.PowerCLI` 13.3.0,
  which conflicts with VCF PowerCLI. Use the TechDocs commands above.
- **`DefaultVIServerMode Multiple` at User or AllUsers scope** applies to
  every PowerCLI script on that workstation: a cmdlet without `-Server`
  then acts on every connected vCenter. On a shared jump host, check what
  else runs there. For a test, setting it with `-Scope Session` in the
  console you launch the UI from is enough.

### 2. Make an SDDC Manager backup and a credentials export

The lab SDDC Manager had a backup target but no backup configuration or
schedule, so it had never made a backup. Configuring it
(`PUT /v1/system/backup-configuration`) runs one task, *"Configure Backup
of VCF Components (SDDC Manager and NSX Managers)"*: **it sets the NSX
Managers' backup target too.** A backup on demand is
`POST /v1/backups/tasks` with `{"elements":[{"resourceType":"SDDC_MANAGER"}]}`.

The credentials export is a plain `GET /v1/credentials` saved as JSON. It
holds every managed password in clear text; keep it with the backups, not
in a repository or a synced folder.

The backup configuration needs the SFTP server's SSH fingerprint. The
module documents `Get-SftpServerFingerprint` for that, but module
9.1.2.1003 does not export it. The `ssh-keyscan` built into Windows could
not connect to the SDDC Manager's OpenSSH 10.3 (*"unsupported KEX
method"*); the one that comes with Git for Windows could:

```powershell
& 'C:\Program Files\Git\usr\bin\ssh-keyscan.exe' -p 22 <sftp-server> > keys.txt
& 'C:\Program Files\Git\usr\bin\ssh-keygen.exe' -lf keys.txt
```

**Lab-only gotcha:** Holodeck uses the SDDC Manager itself as SFTP target.
The `backup` user there is chrooted and cannot read the backup files SDDC
Manager writes, so the file had to be copied as root before it could be
downloaded. With a separate SFTP server this doesn't happen, and a backup
on the appliance you are recovering is no use anyway.

### 3. Read the backup

The first task of the management domain plan decrypts the backup and
writes `extracted-sddc-data.json` next to it. Run on its own:

```powershell
New-ExtractDataFromSDDCBackup -vcfBackupFilePath .\vcf-backup-<sddc>-<timestamp>.tar.gz `
    -secureEncryptionPassword $passphrase -credentialsFilePath .\vcf-credentials.json
```

It took 4 seconds and found the SDDC Manager, the management domain with
its vCenter, NSX cluster and node, the vSAN cluster with its hosts and
distributed switches, the VCF Management Services runtime and the
management components. A few cluster fields stayed empty in the file
(cluster name, datacenter, distributed switch name, primary datastore
name). Later in the plan, `Update-ExtractedSDDCData` reads the restored
vCenter and updates the file; whether that fills these fields was not
tested here. According to the bundled user guide, the extracted file can
hold credentials once the plan has updated it, so protect it as you
would the export.

### 4. Open the UI and load the plan

Start the UI from the working folder, pick **Instance Backup & Restore
(IBR)**, **Management Domain Recovery** and data source **Existing
Extracted SDDC Data File**. Discovered Infrastructure then shows the
management domain, and Advisories reports that the instance runs fleet
components.

![VCF Recovery Coordinator with Instance Backup & Restore, Management Domain Recovery and an existing extracted SDDC data file selected. Discovered Infrastructure lists the management domain; the console shows the target and data file being set; Advisories says the module is up to date and the instance runs fleet components](images/recovery-coordinator/rc-discovered-infrastructure.png)

The **Task List stays empty until a variables file is loaded**. Create
one from the template (`New Variables File`, or copy
`templates/variable-files/ibr/management-domain-recovery-variables.json`
from the module folder) and load it. The plan then shows its tasks with
a thread number and a badge for the ones that will ask for input.

![The Management Domain Recovery plan after loading a variables file: 36 tasks in three threads, from preparing management host networking and a single-host vSAN datastore through the SDDC Manager, vCenter and NSX Manager OVA deployments and restores to the cluster rebuild and restoring cluster settings. Several tasks carry an orange Requires input badge](images/recovery-coordinator/rc-management-domain-plan.png)

What the 36 tasks do, by thread:

| Thread | Tasks |
| --- | --- |
| 1 | Prepare the network on one management host, add VMkernels, create a single-host vSAN datastore, deploy the SDDC Manager OVA, upload and modify the SDDC Manager backup, partial SDDC Manager restore, retrieve and merge the credentials |
| 2 | Deploy the vCenter OVA and restore vCenter from its file-based backup, then the full SDDC Manager restore |
| 3 | Deploy the first NSX Manager OVA and restore NSX from its backup |
| 1 | Back up the cluster settings, remove non-responsive hosts, add the hosts back, rebuild the VDS configuration, wait for NSX on the hosts, add the disk groups, set the datastore policy, recover the NSX Edge cluster, refresh the SDDC Manager SSH keys, update the domain and host IDs, resolve the host service accounts, restore the cluster settings, clear the vCenter alarms |

Tasks with an input badge in this lab: preparing the host networking,
the single-host vSAN datastore, the first NSX Manager deployment, the NSX
restore, adding disk groups, the NSX Edge cluster recovery, and updating
the datastore and host IDs. Answer files can pre-answer these (see the
user guide under **Help**).

**Advisories does not flag empty values.** The variables file in this test
had every password and OVA path empty, and Advisories said nothing; it
checks that the field names match the plan, not that they are filled in.
An empty value only shows up when its task runs.

## Gotchas found so far

| Finding | Evidence |
| --- | --- |
| From 9.1.1 the credentials database is not in the SDDC Manager backup; export it with `GET /v1/credentials` and pass it to the extraction | TechDocs 9.1; lab-verified |
| The prerequisite check wants Posh-SSH **3.0.8** exactly | TechDocs install command; lab-verified |
| The module's bundled install snippet installs `VMware.PowerCLI` 13.3.0, which conflicts with VCF PowerCLI | Lab-verified (module 9.1.2.1003) |
| `DefaultVIServerMode Multiple` is required and changes behaviour for every PowerCLI script on the workstation | TechDocs 9.1; lab-verified |
| Configuring the SDDC Manager backup also configures the NSX Managers' backup | Lab-verified (9.1.1.0200) |
| `Get-SftpServerFingerprint` is documented but not exported | Lab-verified (module 9.1.2.1003) |
| Windows' built-in `ssh-keyscan` can't connect to OpenSSH 10.3 on SDDC Manager; Git for Windows' can | Lab-verified |
| The Task List stays empty until a variables file is loaded | Lab-verified |
| Advisories does not report empty variables | Lab-verified |
| The module's own docs list only VCF 9.0.x; TechDocs 9.1 uses this module | Module 9.1.2.1003; TechDocs |
| Supervisor and VKS are not supported for recovery with this guidance | TechDocs 9.1 |

## Not tested yet

- An actual restore with any plan. In this test nothing was deployed or
  restored.
- Which module version goes with which 9.1 maintenance release.
- Workload domain, additional cluster and fleet component plans.
- Answer files and resuming a saved session.

## Sources

- [VCF Instance Backup and Restore (9.1)](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/fleet-management/-vmware-cloud-foundation-instance-recovery.html), read 2026-12-09
- [VCF Fleet Disaster Recovery (9.1)](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/fleet-management/vcf-fleet-disaster-recovery.html), read 2026-12-09
- [VCF Instance Backup and Restore (9.0)](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-0/fleet-management/-vmware-cloud-foundation-instance-recovery.html), read 2026-12-09
- [KB 443506: Supporting Scripts for VCF Fleet Disaster Recovery Failover and Failback](https://knowledge.broadcom.com/external/article/443506), read 2026-12-09
- [VCF.RecoveryCoordinator in the PowerShell Gallery](https://www.powershellgallery.com/packages/VCF.RecoveryCoordinator)
- [Introducing the VCF Recovery Coordinator](https://blogs.vmware.com/cloud-foundation/2026/12/08/introducing-the-vcf-recovery-coordinator/), Ken Gould, VMware Cloud Foundation blog, 2026-12-08
