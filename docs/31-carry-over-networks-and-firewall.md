# Carrying over the networks and the firewall

Phase 3 of a [side-by-side migration](29-side-by-side-migration.md), in
depth. Every network a VM uses on the source needs a counterpart on the
target before that VM moves, and if the source uses the NSX distributed
firewall (DFW), its rules must be in place before the VM lands. This page
takes you through it: the mapping table first, then VDS port groups, NSX
segments and the DFW, each with the commands and a check.

It follows [Carrying over the vCenter configuration](30-carry-over-vcenter-configuration.md)
(phase 2). The workstation, credentials, working folder and the
use-at-your-own-risk notes from
[its "Before you start"](30-carry-over-vcenter-configuration.md#before-you-start)
apply here too.

Facts on this page come from Broadcom TechDocs and KB articles, public
blogs, and the toolkits' own documentation and code, checked on
2026-11-13. Each is linked where it's used.

---

## Contents

- [What goes where](#what-goes-where)
- [Before you start](#before-you-start)
- [Step 1: the network mapping table](#step-1-the-network-mapping-table)
- [Step 2: VDS port groups](#step-2-vds-port-groups)
- [Step 3: NSX segments and segment profiles](#step-3-nsx-segments-and-segment-profiles)
- [Step 4: the NSX distributed firewall](#step-4-the-nsx-distributed-firewall)
- [Step 5: services on the NSX gateways](#step-5-services-on-the-nsx-gateways)
- [Phase 3 is done when](#phase-3-is-done-when)
- [Sources](#sources)

---

## What goes where

![Carrying over the networks and the firewall. Step 1: a network mapping table, from the networks VMs actually use. Step 2: VDS port groups go from the source VDS to the target VDS with VDSPortGroupManager; clone the target switch's uplink names, and port group names must be unique per datacenter. Step 3: NSX segments and segment profiles go from the source NSX Manager to the target with nsx-segment-migration; pick the target transport zone, and overlay segments need a gateway and subnet. Networks that HCX extends are not recreated by hand: HCX creates them on the target when you extend them. Step 4: the NSX distributed firewall goes with Jeroen Buren's NSX DFW toolkit: export, sanitize, review, import with WhatIf, import, compare; VM tags follow in phase 5.](images/networks-firewall/routes.png)

| Source | Route | Target | Toolkit |
| --- | --- | --- | --- |
| VDS port group | Recreate | VDS port group | [VDSPortGroupManager](https://github.com/pauldiee/VDSPortGroupManager) |
| Standard switch port group | Recreate as a VDS port group (step 2, by hand or from a template port group) | VDS port group | – |
| NSX segment (VLAN or overlay) | Recreate | NSX segment | [nsx-segment-migration](https://github.com/pauldiee/nsx-segment-migration) |
| Any network whose VMs keep their IP addresses through HCX | Extend with HCX Network Extension; HCX creates the target network | Extended network | HCX, see [Networks that HCX extends](#networks-that-hcx-extends) |
| NSX DFW: IP sets, services, groups, context profiles, policies and rules | Export, sanitize, import | NSX DFW | [NSXMigrationToolkit](https://github.com/jeroenburen/NSXMigrationToolkit) (Jeroen Buren) |
| NSX tags on VMs | Per wave, after the VM arrives | NSX tags | With HCX: *Replicate Security Tags* (phase 5); without HCX: the same toolkit |
| Services on NSX gateways: NAT, load balancer, DHCP, DNS forwarder, VPN, gateway firewall | List per subnet, rebuild on the target gateway, switch over in the subnet's cutover window | Target gateway, or Avi for load balancing | By hand, see [step 5](#step-5-services-on-the-nsx-gateways) |

---

## Before you start

**The route from phase 0.** Whether VMs keep their IP addresses, and how
(question 2 in [docs/29](29-side-by-side-migration.md#2-do-the-vms-keep-their-ip-addresses)),
decides what you build here:

- **Kept, with HCX:** the extended networks come from HCX Network
  Extension, which creates them on the target (see
  [Networks that HCX extends](#networks-that-hcx-extends)). Don't also
  build them by hand with their own gateway on the target: one subnet
  should have one gateway at a time.
- **Kept, without HCX:** the source VLANs must be trunked to the target
  hosts' uplinks, and you recreate the port groups or VLAN segments with
  the **same VLAN IDs**. The gateway stays on the physical network or the
  source until the cutover. Where the L2 stretch between the sites is the
  standard design (a data center interconnect or an EVPN fabric), the
  VLANs already reach the target side; check that they're on the target
  hosts' uplinks, and note in the mapping table that the gateway doesn't
  move ([docs/35, case A](35-cutover-and-clean-up.md#case-a-the-gateway-doesnt-move)).
  An **NSX overlay** segment on the source isn't
  a VLAN you can trunk: its subnet lives on a source Tier-1, and the two
  NSX environments don't share layer 2. Recreate it on the target without
  a gateway (step 3), and choose per subnet between moving all its VMs in
  the cutover window and an NSX Edge bridge during the migration
  ([docs/35, Networks on NSX overlay](35-cutover-and-clean-up.md#networks-on-nsx-overlay)).
- **Not kept:** you build new networks with new subnets, and the mapping
  table records old and new.

**The target's network design.** Whether a network becomes a VDS port
group, an NSX VLAN segment, an overlay segment or a VPC on the target is
a design choice, not something this page decides. See the
[VCF 9 deployment planning guide](https://vcf-planning.hollebollevsan.nl/).

**The toolkits.** Paul van Dieen wrote VDSPortGroupManager and
nsx-segment-migration; Jeroen Buren wrote the NSX DFW toolkit,
[NSXMigrationToolkit](https://github.com/jeroenburen/NSXMigrationToolkit).
The use-at-your-own-risk disclaimer in
[docs/29](29-side-by-side-migration.md#toolkits) applies to all three:
test in a lab first, review every export, use the dry run, and check the
result yourself.

- VDSPortGroupManager needs VCF.PowerCLI and therefore PowerShell 7.4+
  (see [docs/30](30-carry-over-vcenter-configuration.md#before-you-start)).
- nsx-segment-migration and the DFW toolkit talk to the NSX Manager REST
  API directly, without PowerCLI (the DFW toolkit's seed script in 4.9
  is the exception). The DFW toolkit's import and undo open a Windows
  file dialog for each CSV unless you name the file with its `-<Type>Csv`
  parameter (script help); without a desktop, name every file.

---

## Step 1: the network mapping table

Start from what VMs actually use, not from what's configured: networks
nobody uses don't need to move. On the source, with PowerCLI:

```powershell
Get-VM | Get-NetworkAdapter | Group-Object NetworkName |
  Select-Object Name, Count | Sort-Object Name |
  Export-Csv -Path <working-folder>\networks-in-use.csv -NoTypeInformation
```

Then fill in one row per network:

| Column | Example | Why |
| --- | --- | --- |
| Source network | `pg-app-prod` | Name on the source |
| Source type | VDS port group / standard switch / NSX VLAN segment / NSX overlay segment | Decides the toolkit |
| VLAN or segment | VLAN 120 | The target must carry the same VLAN when IPs are kept without HCX |
| Subnet and gateway | `10.11.120.0/24`, gateway `.1` | Where the gateway lives now and after cutover |
| Target network | `pg-app-prod` | Same name keeps the import and the VM's network mapping simple |
| Target type | VDS port group / NSX VLAN segment / overlay / VPC | From the target design |
| Route | Recreate / HCX extend / new subnet | From question 2 |
| Waves | 1, 3 | Which waves need it; the network must exist before the first one |
| DFW groups | `grp-app-prod` | Groups that refer to this network, so you can check them in step 4 |

Note one limit: a VM can move from a standard switch to a distributed
switch, but not from a distributed switch to a standard switch
([KB 344959](https://knowledge.broadcom.com/external/article/344959)).

**Check.** Every network in `networks-in-use.csv` has a row, and every
row has a target and a route.

---

## Step 2: VDS port groups

**Toolkit:** [VDSPortGroupManager](https://github.com/pauldiee/VDSPortGroupManager)
(Paul van Dieen). It exports port groups in vCenter's own backup format
(`Export-VDPortGroup`, *"exports the configuration of a specified
distributed port group to a specified .zip file"*, PowerCLI help) and
imports them with `New-VDPortgroup -BackupPath`. It needs VCF.PowerCLI and
therefore PowerShell 7.4+.

| | What | Changes the target? |
| --- | --- | --- |
| [2.1](#21-decide-where-the-port-groups-land) | Decide where the port groups land | No |
| [2.2](#22-compare-the-switches) | Compare the switches | No |
| [2.3](#23-export-from-the-source) | Export from the source | No |
| [2.4](#24-import-into-the-target) | Import into the target | **Yes** |
| [2.5](#25-a-new-switch-hosts-and-uplinks) | A new switch: hosts and uplinks | **Yes** |
| [2.6](#26-standard-switch-port-groups) | Standard switch port groups | **Yes**, by hand |
| [2.7](#27-undo) | Undo | **Yes** |

### 2.1 Decide where the port groups land

Usually on the distributed switch that VCF built for the target cluster.
Sometimes on a separate switch. Decide per mapping-table row:

| Target switch | When | Watch out for |
| --- | --- | --- |
| The VDS VCF built | The default: the hosts and uplinks are already there | Uplink **names** usually differ from the source switch's; the import maps them (2.2, 2.4) |
| A new VDS at the **source's** VDS version | Live migration without HCX, where the VDS versions differ (question 4 in [docs/29](29-side-by-side-migration.md#4-which-vds-versions-are-on-both-sides)) | It needs its own hosts and physical uplinks (2.5); a switch outside the one VCF built is a design decision, check it against the target design |
| Not on a VDS at all | The network is an NSX segment on the target, or HCX extends it | Step 3, or [Networks that HCX extends](#networks-that-hcx-extends) |

**Check.** Every VDS row in the mapping table has a target switch.

### 2.2 Compare the switches

An exported port group's teaming policy refers to uplinks **by name**.
VCF-built switches use `uplink1`, `uplink2`; a source switch often has
other names (`Uplink 1`, `lag1`, ...). Restoring vCenter's own backup onto
such a switch fails with *"activeUplinkPortName ... is not valid"*
(VDSPortGroupManager README). VDSPortGroupManager 1.2.0 and later checks
this before it imports and maps the names for you (2.4); you only need to
know which name goes where. Compare the switches on **both** vCenters:

```powershell
Get-VDSwitch | Select-Object Name, Version, NumUplinkPorts, Mtu,
  @{N='UplinkNames';E={$_.ExtensionData.Config.UplinkPortPolicy.UplinkPortName -join ', '}}
```

- **Names match:** import onto the target switch as is (2.4).
- **Names differ:** write down the uplink map, source name → target
  name, for example `Uplink 1` → `uplink1`, `Uplink 2` → `uplink2`. Map
  the uplinks that carry the same physical role (the same vmnics and the
  same physical switches); the order in the list is not enough. You pass
  this map to the import in 2.4.
- **LACP:** a source port group that uses a LAG (`lag1`) as its active
  uplink can be mapped to plain uplinks, but its load-balancing policy may
  need to change too. The import warns when you do this.
- **MTU** is set on the switch, not on the port group. Check that the
  target switch's MTU is at least the source switch's when networks carry
  jumbo frames.
- **Private VLANs** are set on the switch too: a PVLAN port group only
  picks a secondary VLAN from the switch's private VLAN map. From
  VDSPortGroupManager 1.7.2 the import rebuilds PVLAN port groups from
  the settings file, because PowerCLI can't read their backup (*"Value
  cannot be null. (Parameter 'array')"*), and *"The target switch must
  have that private VLAN in its map (Configure, Private VLAN); if it
  doesn't, the port group is skipped with a message saying which ID to
  add"* (VDSPortGroupManager README). List the map on both switches and
  add what the target misses before 2.4:

  ```powershell
  Get-VDSwitch | ForEach-Object { $sw = $_.Name
    $_.ExtensionData.Config.PvlanConfig |
      Select-Object @{N='Switch';E={$sw}}, PrimaryVlanId, SecondaryVlanId, PvlanType }
  ```

**Check.** For every source switch you have an uplink map (or know that
the names match), you know the MTU fits the target switch, and the target
switch's private VLAN map holds every private VLAN the source port groups
use.

### 2.3 Export from the source

1. Run the export against the **source** vCenter:

   ```powershell
   .\Invoke-VDSPortGroupManager.ps1 -vCenterServer <source-vcenter> -Mode Export -BackupDirectory <working-folder>\portgroups
   ```

   The script runs on the workstation (PowerShell 7.4+, VCF.PowerCLI),
   not on the vCenter. It has been lab-tested against vCenter 9.1.1 and
   9.0.2, and from a vCenter 8.0 U3 source into 9.1.1 (VDSPortGroupManager
   1.4.0, 2026-11-16: all four test port groups identical to the source
   after the import). A vCenter 7 source is not tested; check the export
   (2.3) and the import's dry check (2.4) carefully there.
2. Pick the source switch, then the port groups: a number, a list
   (`1,3,5`), a range (`2-6`) or `all`. Each entry shows its VLAN and port
   count; uplink port groups are left out.
3. Port groups that NSX manages are tagged `[NSX-backed]` and skipped:
   *"the vCenter backup API does not support them and their
   configuration lives in NSX Manager"* (README). Those go across in
   step 3.
4. Read the summary: *succeeded / skipped (NSX-backed) / failed*. The log
   file is in `Logs\` next to the script.

Next to each zip the export writes a **settings file**, `<portgroup>.json`:
the port group's complete configuration as the vSphere API returns it,
with a readable summary on top (VLAN, uplink order, shaping, NetFlow,
allocation). Keep both files together; the import needs the settings file
to map uplink names.

**Check.** One `<portgroup>.zip` and one `<portgroup>.json` per port group
in the mapping table, and the summary shows no failures.

### 2.4 Import into the target

1. Run the import against the **target** vCenter, with the uplink map from
   2.2 if the names differ:

   ```powershell
   .\Invoke-VDSPortGroupManager.ps1 -vCenterServer <target-vcenter> -Mode Import -BackupDirectory <working-folder>\portgroups `
     -UplinkMap @{ 'Uplink 1' = 'uplink1'; 'Uplink 2' = 'uplink2' }
   ```

   Without `-UplinkMap`, the script asks per missing name which target
   uplink it maps to, with a *skip* option. Add `-DryRun` first
   (VDSPortGroupManager 1.9.0): it runs the same checks (names in use,
   uplink mapping, private VLAN map) and logs per port group whether it
   would be restored from the zip or rebuilt, without creating anything.

   Without `-BackupDirectory`, version 1.6.0 and later asks for the folder
   right after the mode: Enter for `Backups\` next to the script, `B` for
   the Windows folder browser, or type a path. It shows how many backups
   the folder holds and asks again when it holds none (README). Handy when
   the export was copied over from the workstation that ran 2.3. With
   `-BackupName` (an unattended run) there is no prompt.
2. Pick the zips.
3. Pick the target switch:
   - **A. An existing switch**, normally the one VCF built (2.1).
   - **B. `<Create a NEW VDS and import into it>`**: you give the
     datacenter, a new name, and either **clone** version, uplink count,
     uplink names and MTU from an existing switch in this vCenter, or
     enter them (blank is vCenter's default; for the version, the newest
     this vCenter supports). For a migration switch at the source's VDS
     version (2.1), enter that version here.
4. **Names.** Distributed port group names must be unique per datacenter,
   across all switches. When a name already exists, the script asks for
   a prefix or suffix (or takes `-NamePrefix` / `-NameSuffix`); a port
   group that still clashes is skipped with the owning switch named.
   Keep the source names wherever you can: it makes the VM's network
   mapping in phase 5 obvious. Write any renamed port group into the
   mapping table.
5. Read the log. Per port group the script first checks the uplink names
   its teaming order uses against the target switch (a port group that
   inherits its uplink order from the switch has none of its own):
   - **Names present:** restored from the zip, vCenter's own backup.
   - **Names missing:** reported before anything is created, then the
     port group is **rebuilt from the settings file** with the mapped
     names, in one step that either completes or creates nothing. The
     rebuild carries the complete configuration; in a lab test (vCenter
     9.1.1 and 9.0.2, both directions, and 8.0 U3 to 9.1.1) the rebuilt
     port groups were
     identical to the source on every field, including traffic shaping,
     fixed allocation, NetFlow and settings inherited from the switch
     ([README](https://github.com/pauldiee/VDSPortGroupManager#other-uplink-names-on-the-target-switch)).
   - **Zip from a newer vCenter:** a port group backup from vCenter 9.1.1
     can't be restored on 9.0.2 (*"Uncompress and Deserialize failed on
     backup config blob"*, lab-verified); the script then rebuilds from the
     settings file instead.
   - A NIOC network resource pool that the target switch doesn't have
     falls back to the default pool, with a warning; a VM vNIC network
     resource pool is left out the same way. **Use version 1.6.1 or
     later for a rebuild:** up to 1.6.0, a source port group with VM vNIC
     pool `-1` ("no pool") failed with `invalidVmVnicResourcePoolKey`
     (field-verified on a live import, 2026-11-18; reproduced and fixed
     in the lab).
   - A port group that fails is logged in red as `FAILED`, and the
     summary lists every failed one with the vCenter message (1.6.1 and
     later; exit code 1).

To retry after a failure, run the import again and pick **only** the zips
that failed: port groups that are already there count as name clashes,
and the script would ask for a prefix or suffix for them.

**Check.** Every VDS row has its port group on the target switch, with
the VLAN from the mapping table, and the uplink order on the mapped
uplinks. To check the settings, export the target port groups again and
compare the `Summary` in the settings files with the source's.

### 2.5 A new switch: hosts and uplinks

Only for option B in 2.4. *"A freshly created VDS has no hosts attached;
add hosts before workloads can use the imported port groups"* (README).
In the vSphere Client (Networking, the switch, **Add and Manage Hosts**),
or with PowerCLI:

```powershell
$vds = Get-VDSwitch -Name '<new-switch>'
Add-VDSwitchVMHost -VDSwitch $vds -VMHost (Get-Cluster '<target-cluster>' | Get-VMHost)
# then per host: give the switch its physical uplinks
Add-VDSwitchPhysicalNetworkAdapter -DistributedSwitch $vds `
  -VMHostPhysicalNic (Get-VMHostNetworkAdapter -VMHost '<host>' -Physical -Name '<vmnicX>')
```

The physical NICs you give it must be free (not used by another switch)
and carry the VLANs of the port groups on the physical network.

**Check.** Every host in the target cluster is on the switch, with its
uplinks connected.

### 2.6 Standard switch port groups

A standard switch port group has no export in this toolkit. VMs can move
from a standard switch to a distributed one
([KB 344959](https://knowledge.broadcom.com/external/article/344959)), so
recreate each one as a distributed port group on the target switch, in
the vSphere Client or with `New-VDPortgroup`, with:

- the same **VLAN ID**;
- the **security** settings it needs (promiscuous mode, MAC address
  changes, forged transmits), for example for appliances that rely on
  them;
- **teaming and failover** that matches the target switch's uplinks.

**Check.** Every standard-switch row in the mapping table has a
distributed port group on the target with the same VLAN.

### 2.7 Undo

`-Mode Delete` on the **target** vCenter:

```powershell
.\Invoke-VDSPortGroupManager.ps1 -vCenterServer <target-vcenter> -Mode Delete
```

Pick the switch and the port groups. Port groups still in use by VMs are
flagged (vCenter refuses to delete them), the script offers a safety
export first, and it asks for a typed `YES`. With `-DryRun` (1.9.0) it only
lists what it would delete, without the backup or the `YES` question. A switch the script created
in 2.4 is removed in the vSphere Client once it's empty.

**Check for step 2.** Every VDS and standard-switch row in the mapping
table has its port group on a target switch that every host in the
cluster is connected to, with the VLAN from the mapping table.

---

## Step 3: NSX segments and segment profiles

**Only for networks that are not extended by HCX.** For those, see
[Networks that HCX extends](#networks-that-hcx-extends) at the end of this
step.

**Toolkit:** [nsx-segment-migration](https://github.com/pauldiee/nsx-segment-migration)
(Paul van Dieen). Three scripts that talk to the NSX Manager REST API:
`Export-NSXSegments.ps1` reads segments, custom segment profiles and their
bindings from the source, `Import-NSXSegments.ps1` writes them to the
target, `Remove-NSXSegments.ps1` deletes them again. It works against NSX
4.x and 9.x (it tries both API path formats and uses the one that
answers), needs PowerShell 5.1 or later (7 recommended) and no PowerCLI.
This step follows Export 2.7.0, Import 3.4.0 and Remove 1.9.0 with
`NSXSM-Common.ps1` 1.3.0 (README, read 2026-11-27).

| | What | Changes the target? |
| --- | --- | --- |
| [3.1](#31-prepare-the-jump-host) | Prepare the jump host | No |
| [3.2](#32-export-from-the-source) | Export from the source | No |
| [3.3](#33-fill-in-the-csv) | Fill in the CSV | No |
| [3.4](#34-plan-the-import-runs) | Plan the import runs | No |
| [3.5](#35-dry-run) | Dry run | No |
| [3.6](#36-import) | Import | **Yes** |
| [3.7](#37-check-the-target) | Check the target | No |
| [3.8](#38-undo) | Undo | **Yes** |

### 3.1 Prepare the jump host

1. Copy the **whole folder** of the toolkit to the jump host (clone the
   repository, or download it as a zip and unblock the zip before you
   extract it). The three scripts load their shared code from
   `NSXSM-Common.ps1` in the same folder and stop when it is missing.
2. Open PowerShell 7 (`pwsh`) in that folder.
3. The first run against an NSX Manager asks for the username and
   password, and whether to save them. A saved login goes to
   `<manager>.cred` next to the scripts, as in the vCenter toolkits: on Windows encrypted with
   DPAPI (only that user on that machine can read it), on Linux and macOS
   **not** encrypted. Later runs offer *use saved*, *enter new and save*,
   or *enter new without saving*.
4. Add `-SkipCertCheck` when the NSX Manager has a self-signed
   certificate. For a certificate from an internal CA, import the CA's
   root certificate on the jump host instead. Without either, the script
   asks at *Verifying connectivity* whether to go on without checking the
   certificate for this run; No stops it with *"the certificate of the NSX
   Manager is not trusted"*. Before `NSXSM-Common.ps1` 1.1 that showed
   as *"The property 'Response' cannot be found on this object"*, which
   looks like a login problem but isn't.
5. You can start each script without parameters: it asks for the NSX
   Manager (the ones with a saved login are listed as numbers), and the
   import lets you pick the export from a list. The commands below give
   the parameters, so you can see what each run does.

**Check.** The banner of each script shows its version and the version of
`NSXSM-Common.ps1` (*"Common : v1.3.0"*).

### 3.2 Export from the source

```powershell
.\Export-NSXSegments.ps1 -NSXManager <source-nsx> -OutputBase <working-folder>\segments\export
```

1. Pick the segments from the menu. Type numbers (`1,3,5`), a range
   (`2-6`) or `all`. In a long list, type a filter first: a wildcard
   (`*prod*`) or `/text` on the whole line, so `/VLAN`, `/no gateway`,
   `/T1:<name>` or `/TZ:<name>` picks a group at once; `all` then takes
   what the filter shows. `reset` clears the filter, `cancel` stops.
2. `-SegmentFilter 'prod-*'` narrows the list before the menu appears.

You get two files: `export.json` with the full objects, and `export.csv`,
a name-mapping table. The export includes all custom segment profiles
(QoS, SpoofGuard, IP Discovery, MAC Discovery, Segment Security) and each
segment's profile bindings. It changes nothing on the source. In a lab,
500 segments took 2 seconds (NSX 9.0.2, nsx-segment-migration test plan).

**Check.** The summary shows the number of segments and profiles you
expected.

### 3.3 Fill in the CSV

Open `export.csv`. Each row has a `Type` (`Segment`, `SegmentProfile` or
`T1Gateway`), `OldName` and `NewName`.

- **Same name on the target:** leave `NewName` equal to `OldName`.
- **New name:** fill in `NewName` for a segment or a segment profile.
- **Segment ids:** on the target a segment's id is always its name (the
  `NewName` when you fill one in), not the id it had on the source. A
  segment made with an id that differs from its name keeps its name and
  gets the name as id (Import 3.4.0). NSX doesn't allow spaces, slashes,
  percent signs, backslashes or semicolons in an id; the import turns them
  into `_` and says so.
- **Tier-1 gateway:** fill in the target Tier-1 when the segments should
  connect to another Tier-1 than on the source: its id, or its name. VCF
  gives its Tier-1s a UUID as id (in the lab `t1-mgmt-a` has id
  `847ece30-...`), so the name is easier; the import uses it when exactly
  one Tier-1 on the target has that name.

Keep the CSV next to the JSON with the same name: the import finds it
there (or pass `-MappingPath`).

**Check.** Every Tier-1 in the CSV exists on the target under its
`NewName` (as id or name). The import checks this too, see 3.4.

### 3.4 Plan the import runs

One import run uses **one** transport zone for every segment it imports.
So split the import into runs:

| Run | Select in the menu | Switch | Transport zone |
| --- | --- | --- | --- |
| A | Overlay segments that keep their IP addresses **without** HCX | `-Disconnected` | The target's overlay transport zone |
| B | The other overlay segments | – | The target's overlay transport zone |
| C | VLAN segments (filter `/VLAN`) | – | The target's VLAN transport zone |

**Pick the transport zone in every run.** The import asks for it (or
takes `-TransportZoneId`). Pressing Enter keeps the transport zone **id**
from the export, and that is a trap on another NSX Manager:

- The transport zones NSX creates itself, `nsx-overlay-transportzone`
  and `nsx-vlan-transportzone`, had the **same id** on both lab NSX
  Managers (4.2.4.1 and 9.0.2). With Enter, the import succeeds and the
  segments land in the target's default transport zone. The hosts of a
  VCF domain are attached to the transport zone VCF created (in the lab
  `overlay-vds01-mgmt-01a`), so the segments are not on those hosts.
- A transport zone the source created itself has an id of its own, which
  the target doesn't have.

So pick the target's transport zone from the menu every time; the menu
shows them by name. From Import 3.0 the script helps: when the export
comes from another NSX Manager, the menu says *"Export is from another
NSX Manager: pick one"*, and Enter shows where the segments would land
(for example *"lands in 'nsx-overlay-transportzone' [OVERLAY_STANDARD]
on the target"*) instead of importing them there. Type the number of
the zone; `KEEP` keeps the zone from the export on purpose. The
managers are compared by name: an export made with the IP address and
an import with the FQDN of the same manager also get this question.

**Check.** The import summary names the zone it used, for example
*"Transport zone : overlay-vds01-mgmt-01a [OVERLAY_BACKED], chosen at
the menu"*.

**Why run A is disconnected.** These overlay subnets keep their IP
addresses, but the old Tier-1 still has the gateway until the cutover. A
second, connected segment with the same subnet could be advertised from
both NSX environments at once. `-Disconnected` imports them with
**Connectivity None**: it removes `connectivity_path`, keeps the subnets
and skips the gateway prompt. NSX allows that (*"If a segment is not
connected to a gateway, subnet is optional"*) and lets you connect it
later (*"you can change the connectivity of segment from "None" to a
tier-0 or tier-1 gateway"*,
[Create an NSX Segment](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-0/advanced-network-management/administration-guide/segments/add-an-nsx-segment.html)).

**What run B asks.** For an overlay transport zone, the script checks
each segment for a gateway connection (`connectivity_path`, a Tier-0 or
Tier-1) and a subnet with the gateway address, and asks for any that are
missing before it starts. Pressing Enter at the gateway prompt leaves the
segment disconnected. A segment that had a Tier-1 on the source keeps it,
mapped to the target Tier-1 from the CSV. VLAN segments skip this check.

**When a gateway is not on the target (Import 3.2).** In runs B and C the
script first looks up every segment's gateway on the target, after the
CSV mapping. For one that is missing it asks once, for all segments
that use it: a gateway of the target by number, `D` to import them
without a gateway (listed for the cutover, as in run A), `S` to skip them,
or `cancel`. Nothing is written before you answer. Before 3.2 NSX
refused each such segment with *"HTTP 404: The requested object :
/infra/tier-1s/... could not be found"*, after the profiles were
already written. Filling in the Tier-1 in the CSV (3.3) avoids the
question.

**Check.** Every segment in the mapping table belongs to exactly one run,
and you know the target transport zone for each run.

### 3.5 Dry run

Run every import first with `-WhatIf`, with the same choices you will
make for real:

```powershell
# Run A
.\Import-NSXSegments.ps1 -NSXManager <target-nsx> -InputPath <working-folder>\segments\export.json -Disconnected -WhatIf
# Runs B and C
.\Import-NSXSegments.ps1 -NSXManager <target-nsx> -InputPath <working-folder>\segments\export.json -WhatIf
```

The dry run changes nothing. It ends with what **would be written**
(profiles, segments, binding maps) and what is **already on the target**.
Run A also lists the segments it would import without a gateway.

**Check.** The numbers match what you selected, and nothing you expected
to be new shows up as already on the target.

### 3.6 Import

Run the same commands without `-WhatIf`, one run at a time. The import
writes profiles, then segments, then their bindings.

- **Already on the target:** a segment or profile with the same id is
  skipped and listed (`[EXISTS]`), not changed, because a PATCH would merge
  the export into it. Pass `-UpdateExisting` only when you mean to
  overwrite, for example to re-apply an export after a partial run. A run
  can therefore be repeated safely.
- **Profiles shared by several runs** are written by the first run and
  skipped by the next.
- **`-Confirm`** asks per object; an object you answer No to is reported
  as `[DECLINED]` and not written, nor are the bindings of a declined
  segment.

Read the last line of the run:

| Last line | Meaning |
| --- | --- |
| *All items imported successfully!* | Everything you selected was written |
| *Imported n segment(s) ...; m ... already on the target, left as is* | Part was written, part already existed (or was declined) |
| *Nothing imported: ...* | Everything already existed (or was declined); nothing changed |
| *Errors:* with a list | Something failed; the list shows NSX's own message |

After run A, the import shows a table of the segments it wrote: the
gateway each one connects to at the cutover (the source gateway, with a
Tier-1 renamed per the CSV) and its subnets. Write the gateway IP and the
target Tier-1 in the mapping table; the connection is made at the cutover
([docs/35, Networks on NSX overlay](35-cutover-and-clean-up.md#networks-on-nsx-overlay)).

The import ends with exit code 0 (success or dry run), 1 (something
failed: a profile, segment or binding map, or the run could not start) or
2 (stopped because a prompt needed console input), the same codes as the
vCenter toolkits in [docs/30](30-carry-over-vcenter-configuration.md).
Up to Import 3.2 a failed object gave 2. To read the code from a
scheduled task or pipeline, start the script with `pwsh -File`; with
`pwsh -Command` a 2 turns into 1 (README). In the lab, 500 segments with 150 bindings took
about a minute.

**Check.** The last line of every run says what you expect, and you
copied the cutover table of run A into the mapping table.

### 3.7 Check the target

1. Run a read-only export against the **target**, filtered on your
   segments (type `all` in the menu), and compare the counts with 3.2:

   ```powershell
   .\Export-NSXSegments.ps1 -NSXManager <target-nsx> -SegmentFilter 'prod-*' -OutputBase <working-folder>\segments\check
   ```

2. In NSX, check a few segments: the transport zone you picked in 3.4
   (not the default one), the profiles bound, Connectivity None for run A.
3. In vCenter, each segment shows up as a network on the target hosts that
   will run the VMs.

**Check.** Every NSX row in the mapping table has its segment on the
target, in the right transport zone, with its profiles bound.

### 3.8 Undo

`Remove-NSXSegments.ps1` on the target, always with `-WhatIf` first:

```powershell
.\Remove-NSXSegments.ps1 -NSXManager <target-nsx> -SegmentFilter 'prod-*' -WhatIf
.\Remove-NSXSegments.ps1 -NSXManager <target-nsx> -SegmentFilter 'prod-*'
```

1. **Segments:** pick them from the menu (Enter without a filter skips
   the list).
2. **Profiles:** this list shows **every custom segment profile on that
   NSX Manager**, not only the ones you imported. Filter first (for
   example `/prod`) before you type `all`, or press Enter to keep all
   profiles. NSX refuses to delete a profile that a segment still uses.
3. The script warns about segments that still have ports attached
   (*"has 1 port(s) still attached"*); NSX refuses to delete those
   (*"cannot be deleted as it has 1 VMs or VIFs attached"*). Move or
   remove those VMs first. After a VM is deleted, NSX can keep its port
   for a minute or more.
4. Type `YES` (capitals) to confirm. The script removes each segment's
   bindings, then the segment, then the profiles. With `-Confirm` you can
   still say No per object; the last line then says how many were kept.

**Check.** A read-only export with the same `-SegmentFilter` finds no
segments.

### Networks that HCX extends

These you don't create in this step. Broadcom:
*"When you extend a network, a corresponding network is created at the
destination site."* You can extend *"Distributed Port Groups, NSX or VLAN
segments, or NSX VPC subnets"*
([VCF 9.0 HCX user guide, Extending Networks](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-0/workload-mobility/vmware-hcx-user-guide-vcf-9-0/extending-networks-with-vmware-hcx/extending-networks-using-vmware-hcx.html)).

What HCX asks for depends on the type of network on the target (same
page):

| Target network | You give |
| --- | --- |
| NSX VLAN | The destination VLAN ID; optionally the gateway IP address (when the source is a VDS port group or an NSX VLAN segment) |
| NSX overlay | The **Destination First Hop Router** (an NSX gateway) and *"the Gateway IP address and Prefix"*; optionally Mobility Optimized Networking (MON) |
| NSX VPC subnet | The VPC as first hop, the gateway IP address and prefix, and an access mode |

Two consequences for this phase:

- **Don't create the segment yourself first.** *"By default, VCF
  Operations HCX blocks attempts to extend the same subnet to the same
  Tier 1 router at the destination site."* A segment you made with
  nsx-segment-migration for the same subnet on that Tier-1 stands in the
  way. HCX has an option to allow overlapping subnets; you don't need it
  if you leave the segment to HCX.
- **The extension is done when HCX is set up**, not in this phase. In the
  mapping table, mark these networks as route "HCX extend". They get their
  target network during the HCX setup (the HCX page of this set, still to
  be written), before the first wave that needs them.

The gateway stays where it is until the cutover: one subnet, one gateway
(see [Before you start](#before-you-start)). MON changes that for the
VMs you select: *"You can select Mobility Optimized Networking (MON) for
all workloads that require routing through the local gateway at the
target site."* MON *"is not supported when extending networks to VLAN
segments or VPC subnets"*.

**Check.** Every "HCX extend" row in the mapping table has the target
type, first hop and gateway/prefix written down, so the extension can be
set up in one go.

---

## Step 4: the NSX distributed firewall

**Toolkit:** [NSXMigrationToolkit](https://github.com/jeroenburen/NSXMigrationToolkit)
by Jeroen Buren, described in his posts
([part 1](https://configmgr.nl/powershell/migrating-nsx-distributed-firewall-policies-the-right-way-a-powershell-toolkit/),
[part 2](https://configmgr.nl/powershell/migrating-nsx-distributed-firewall-policies-part-2/),
[part 3](https://configmgr.nl/powershell/migrating-nsx-distributed-firewall-policies-part-3/)).
It was written for an NSX 4 source and an NSX 9 target. The scripts are
newer than the posts: where they differ, this page follows the script
help (`Get-Help .\<script>.ps1 -Full`) and code, read on 2026-11-26 in the
repository's first version (19 Nov 2026; for example `Sanitize-NSX.ps1`
1.5.0) and again on 2026-12-11 after the merges of 9 and 10 December
(`Import-NSX-DFW.ps1` 1.10.0, `Compare-NSX-Migration.ps1` 1.9.0,
`Sanitize-NSXSegmentPaths.ps1` 1.0.0, `NSX-Common.ps1` 1.0.2). Use at
least those versions: the sequence number check in 4.5, the policy
order in 4.7 and the segment mapping in 4.7 and 4.8 need them. Every
script loads the shared `NSX-Common.ps1`, so keep all files of the
repository together in one folder.

**Why this step takes the most time.** It's usually the hardest part of
the whole migration. *"A firewall rule references security groups. A
security group may contain other security groups. A service group
references individual services"*, and *"If you try to import a group
before the group it references has been created, you get a 404"*
(part 1). On top of that come IDs from the NSX-V era, rules nobody
remembers the reason for, and tags that silently decide group
membership. So:

- **Rehearse it first.** Run 4.2 to 4.7 against a lab or an empty
  target, wipe it (4.10), fix the export, and run it again. The author
  worked the same way: *"I found myself repeatedly importing, discovering
  a problem, rolling back, fixing the export, and trying again"*
  (part 1).
- **Involve the people who own the rules.** 4.4 is a decision about
  which rules go along, not a technical step. Plan a review session with
  the security or network team, and get their sign-off on the comparison
  report in 4.7.
- **Plan time for it** in the migration plan, separate from the network
  work in steps 2 and 3.

![Migrating the NSX distributed firewall step by step with Jeroen Buren's toolkit. Read-only: from the source NSX 4 Manager, 4.2 export to one CSV per object type, 4.3 sanitize to renamed IDs with _sanitized and _id_mapping files while keeping tags that groups use, 4.4 review in Excel with the rule owners and check service groups by hand, 4.5 dry run with WhatIf. Changes the target: 4.6 import into the target NSX 9 Manager, conflict action Skip first. Read-only: 4.7 compare source and target with the mapping files, HTML report as sign-off. Rehearse 4.2 to 4.7 against a lab or empty target and wipe it with 4.10 until the comparison is clean. Later: 4.8 after each HCX extension, re-point groups with an extended segment as member; 4.9 per wave in phase 5, import the VM tags or use HCX Replicate Security Tags. Gateway Firewall is not covered.](images/networks-firewall/dfw.png)

The walkthrough below goes through it in nine steps:

| | What | Script | Changes the target? |
| --- | --- | --- | --- |
| [4.1](#41-prepare) | Prepare | – | No |
| [4.2](#42-export-from-the-source) | Export from the source | `Export-NSX-DFW.ps1` | No |
| [4.3](#43-sanitize-the-export) | Sanitize the export | `Sanitize-NSX.ps1` | No |
| [4.4](#44-review-the-csv-files) | Review the CSV files | – | No |
| [4.5](#45-dry-run-the-import) | Dry run the import | `Import-NSX-DFW.ps1 -WhatIf` | No |
| [4.6](#46-import) | Import | `Import-NSX-DFW.ps1` | **Yes** |
| [4.7](#47-compare-source-and-target) | Compare source and target | `Compare-NSX-Migration.ps1` | No |
| [4.8](#48-groups-that-refer-to-hcx-extended-networks) | Groups that refer to HCX-extended networks | Read-only snippets, then by hand | Only through the import |
| [4.9](#49-vm-tags-per-wave-phase-5) | VM tags, per wave (phase 5) | With HCX: *Replicate Security Tags* in the Mobility Group; without HCX or as the fallback: `Import-NSX-DFW.ps1 -ImportTags` | **Yes** |

Undo is at the end, in [4.10](#410-undo). With HCX network extension,
[The DFW with HCX-extended networks](#the-dfw-with-hcx-extended-networks-phase-by-phase)
puts the firewall work of both sides in order, phase by phase.

### 4.1 Prepare

1. **Timing.** Do this after step 3, so the segments exist on the target
   before the security groups that may refer to them, and **before the
   first VM moves**, so a VM is covered by its rules the moment it
   arrives.
2. **The target needs no NSX segments for the DFW.** The DFW also
   protects VMs on VDS port groups ("NSX on DVPGs"). For that, NSX creates
   *"A VLAN transport zone for each VDS"*, and *"These objects are
   system-generated and are not configurable or editable"*
   ([vDefend Firewall 9.0, Distributed Firewall for vSphere Distributed Switch](https://techdocs.broadcom.com/us/en/vmware-security-load-balancing/vdefend/vdefend-firewall/9-0/vdefend-distributed-firewall/distributed-security-for-vds.html);
   the transport zone's name is explained in
   [KB 393650](https://knowledge.broadcom.com/external/article/393650)).
   On a greenfield VCF 9.1.1 target this is active by default (field- and
   lab-verified 2026-11-12; no Broadcom page states the default).
3. **A machine that reaches both NSX Managers**, with the whole
   repository in one folder: every script loads `NSX-Common.ps1` from its
   own folder, and `Sanitize-NSX.ps1` calls the other sanitize scripts.
   The import and the undo open a Windows file dialog for each CSV,
   unless you name the file with its `-<Type>Csv` parameter (for example
   `-GroupsCsv`); with no dialog available the script stops and asks for
   that parameter (script code). On a Windows desktop the dialogs work;
   elsewhere, name every file.
4. **Accounts.** An NSX admin account on the source and the target NSX
   Manager. Every script asks for credentials when it starts
   (`Get-Credential`), unless you pass `-Credential` (the comparison
   takes `-SourceCredential` and `-DestCredential`); nothing is stored.
5. **A folder per run** in your working folder, for example
   `<working-folder>\dfw`. Everything below writes into it.
6. **Logging.** The scripts take `-LogTarget Screen|File|Both` and
   `-LogFile <path>`. Use `Both` for the real runs, so you keep a record
   next to the exports. Every script ends with an exit code: 0 is
   success, 1 a fatal error, and 2 (export, import, undo, seed) *"finished
   with errors"* (script notes). Anything but 0 means: read the log
   before the next step.
7. **A DFW licence on the target.** Without one, the NSX API refuses
   DFW policies and rules, not just the UI: a PATCH returns 403 with
   *"This feature is not supported with the current applied license.
   Please upgrade your license in order to use this feature."* (error
   505), while groups still go through (lab-verified on NSX 9.0.2 with
   no licence applied, 2026-11-18). The import would then create the
   groups and fail on every policy and rule. In NSX 9.1, *"vDefend
   features (including DFW) require the License Hub component for
   license management"*
   ([KB 446503](https://knowledge.broadcom.com/external/article/446503)).
   Check the target's licence, and for a rehearsal (4.2 to 4.7) use a lab
   in evaluation mode or with a licence.
8. **What's not covered.** *"The export script currently excludes Gateway
   Firewall policies, focusing only on DFW"* (part 1). List the gateway
   firewall rules separately and rebuild them on the target's gateways
   yourself.

**Check.** The whole repository is in one folder on a machine that can
reach both NSX Managers on 443, the target has a DFW licence, and the
run folder exists.

### 4.2 Export from the source

1. Run the export against the **source** NSX Manager. Every object type
   is off unless you switch it on (*"All export types are opt-in and
   default to $false"*, part 1), so name them all:

   ```powershell
   .\Export-NSX-DFW.ps1 -NSXManager <source-nsx> -OutputFolder <working-folder>\dfw `
     -ExportIPSets $true -ExportServices $true -ExportGroups $true `
     -ExportProfiles $true -ExportPolicies $true -ExportTags $true `
     -LogTarget Both -LogFile <working-folder>\dfw\export.log
   ```

2. Enter the source credentials when asked.
3. Look at what it wrote. One CSV per object type (script help and
   part 1):

   | File | Holds |
   | --- | --- |
   | `NSX_IPSets.csv` | IP sets / address groups |
   | `NSX_Services.csv` | Services |
   | `NSX_ServiceGroups.csv` | Service groups |
   | `NSX_Groups.csv` | Security groups |
   | `NSX_Profiles.csv` | Custom context profiles (system profiles are left out: they exist on every NSX) |
   | `NSX_Policies.csv` | DFW policies |
   | `NSX_Rules.csv` | DFW rules |
   | `NSX_VMTags.csv` | NSX tags on VMs |

   Every row has readable columns plus a `RawJson` column with the full
   object. The import uses only `RawJson`; the other columns are for you.
   The export already strips read-only fields such as `_create_time` and
   `_revision`, which would otherwise fail on the target (part 1).
4. **System objects: tags and descriptions.** The export above leaves out
   the system-owned services and groups (the built-in ones, such as
   HTTPS or DNS), because they exist on every NSX. Their objects
   *"cannot be created or deleted, but their 'tags' and 'description'
   fields can be modified by users"* (script help of
   `Export-NSX-SystemObjects.ps1`). Take those changes along with a
   second, read-only export. Both types are off unless you switch them
   on, like everywhere in the toolkit, and the script stops when neither
   is set (changelog 1.2.0):

   ```powershell
   .\Export-NSX-SystemObjects.ps1 -NSXManager <source-nsx> -OutputFolder <working-folder>\dfw\system `
     -ExportServices $true -ExportGroups $true `
     -LogTarget Both -LogFile <working-folder>\dfw\export-system.log
   ```

   It writes `NSX_SystemServices.csv` and `NSX_SystemGroups.csv`, and
   only for objects with tags or a description (`-OnlyModified`, on by
   default). No file, and a warning that none were found, means nobody
   changed a system object of that type: nothing to do in 4.6.

**Check.** Every file is there, and the row counts look like the source
(for example, the number of policies in `NSX_Policies.csv` matches what
the NSX Manager UI shows under Security → Distributed Firewall). The
export changed nothing on the source.

### 4.3 Sanitize the export

Why: objects that date from NSX-V often have an ID like
*"securitygroup-223 or ipset-286"* while their name is something
readable. Imported as-is, the target ends up full of those IDs (part 1).
Sanitizing renames the IDs to the names and fixes every reference.

1. Run the orchestrator on the exported files:

   ```powershell
   .\Sanitize-NSX.ps1 -GroupsFile <working-folder>\dfw\NSX_Groups.csv `
     -ServicesFile <working-folder>\dfw\NSX_Services.csv `
     -ServiceGroupsFile <working-folder>\dfw\NSX_ServiceGroups.csv `
     -RulesFile <working-folder>\dfw\NSX_Rules.csv `
     -PoliciesFile <working-folder>\dfw\NSX_Policies.csv `
     -ProfilesFile <working-folder>\dfw\NSX_Profiles.csv `
     -NSXManager <source-nsx> `
     -LogTarget Both -LogFile <working-folder>\dfw\sanitize.log
   ```

   Leave out the line of any file the export didn't write, usually
   `-ProfilesFile` when the source has no custom context profiles: a
   missing file stops the run (*"Input file not found"*, script code).

   `-NSXManager` is optional and only reads: with it, the tag check below
   also looks at the system-owned groups on the **source** NSX Manager,
   which aren't in the export; without it, only the exported groups are
   checked (script help). Use it, or a tag that only a built-in group
   matches on is removed without a warning. If a step fails, the orchestrator stops there (changelog 1.5.0).
2. What it does, in this order (script header and parts 1 to 3):
   - **Groups:** the ID becomes the display name, every `/groups/<old-id>`
     reference is rewritten. Characters NSX doesn't allow in an ID become
     a dash; two groups with the same name get `-1`, `-2` with a warning.
   - **Services, then service groups:** the same, for `/services/<old-id>`.
     The service groups run second, with the services' new IDs already
     known, so their members point at the renamed services (script
     help).
   - **Rules and policies:** group and service references in source,
     destination and *applied to* are rewritten. Policy names lose the
     legacy suffix *":: NSX Service Composer – Firewall"*; names that
     become equal get `-1`, `-2` (part 3).
   - **Tags on the objects themselves** (groups, services, profiles) are
     removed as migration artefacts, **except** tags that a group's
     membership condition refers to: those are kept with a warning
     (`Get-NSXTagsInUse` in `NSX-Common.ps1`). Removing them *"would
     silently change group membership"* (script help of
     `Sanitize-NSXGroups.ps1`).
3. Look at the output: next to each input file a `_sanitized.csv`, and
   the mapping files (old ID → new ID): `NSX_Groups_id_mapping.csv`,
   `NSX_Services_id_mapping.csv` (services **and** service groups),
   `NSX_Rules_id_mapping.csv` and `NSX_Policies_id_mapping.csv` (script
   help). **Keep the mapping files**: 4.7 needs them.
4. Read the console or log for warnings: duplicate names that got a
   suffix, and tags that were kept.

**Check.** You have a `_sanitized.csv` for every file you passed, the
four mapping files, and you've read every warning.

### 4.4 Review the CSV files

This is the step where you decide what goes to the target.

1. Open each `_sanitized.csv` in Excel.
2. **Delete the rows of objects you don't want on the target**: test
   policies, rules for systems that won't move, groups nobody uses. The
   import skips what isn't in the file (part 1).
3. Watch for dependencies when you delete: a rule that stays needs its
   groups and services; a group that stays needs the groups it refers to.
4. Note any group whose membership is a **segment** that HCX will extend
   (route "HCX extend" in the mapping table). In the export such a member
   is a path to the **source** segment, and HCX creates a different
   network on the target. How to import those groups is in 4.8; decide
   it now, because it can change what goes in the import folder.
5. Save the files as CSV, keeping the `RawJson` column intact.
6. **Put the import set in its own folder**, `<working-folder>\dfw\import`:
   the reviewed `_sanitized.csv` files of every type, plus
   `NSX_IPSets.csv` and `NSX_VMTags.csv` (the sanitizer doesn't touch
   those). The import and the undo both open their file dialogs in this
   folder, so you pick from one set. Why it matters: the undo in 4.10
   deletes by the IDs in the files you give it: *"Select the SAME files
   you imported"*, the sanitized ones, *"because the destination objects
   carry the sanitized Ids"* (script help). The raw export has the old IDs, and nothing of what the
   import created is found.

**Check.** Every row that's left is something you want on the target,
nothing that's left refers to something you deleted, and `dfw\import`
holds one file per type and nothing else.

### 4.5 Dry run the import

1. Run the import against the **target** NSX Manager with `-WhatIf`,
   with every object type except the VM tags:

   ```powershell
   .\Import-NSX-DFW.ps1 -NSXManager <target-nsx> -InputFolder <working-folder>\dfw\import `
     -ImportIPSets $true -ImportServices $true -ImportServiceGroups $true `
     -ImportGroups $true -ImportProfiles $true -ImportPolicies $true -WhatIf `
     -LogTarget Both -LogFile <working-folder>\dfw\import-whatif.log
   ```

2. It checks the credentials and the connection first, then opens a file
   dialog for each object type, all at the start, in the import folder
   (script help and changelog 1.9.0). The dialog's title names the type
   (`[DFW Rules] Select the CSV file`). Which switch opens which dialog
   (script code):

   | Switch | Dialog(s) | Pick | Or name it with |
   | --- | --- | --- | --- |
   | `-ImportIPSets` | IP Sets | `NSX_IPSets.csv` (not sanitized) | `-IPSetsCsv` |
   | `-ImportServices` | Services | `NSX_Services_sanitized.csv` | `-ServicesCsv` |
   | `-ImportServiceGroups` | Service Groups | `NSX_ServiceGroups_sanitized.csv` | `-ServiceGroupsCsv` |
   | `-ImportGroups` | Security Groups | `NSX_Groups_sanitized.csv` | `-GroupsCsv` |
   | `-ImportProfiles` | Context Profiles | `NSX_Profiles_sanitized.csv` | `-ProfilesCsv` |
   | `-ImportPolicies` | **two:** DFW Policies, then DFW Rules | `NSX_Policies_sanitized.csv`, then `NSX_Rules_sanitized.csv` | `-PoliciesCsv`, `-RulesCsv` |
   | `-ImportTags` (4.9 only) | VM Tags | `NSX_VMTags.csv` | `-TagsCsv` |

   - **Rules have no switch of their own.** `-ImportPolicies` imports
     the policies and their rules, and asks for both files.
   - **Context profiles only when there is a file.** The export writes
     `NSX_Profiles.csv` only when the source has custom context profiles
     (otherwise it logs *"No custom Context Profiles found."*, script
     code). Without that file, leave `-ImportProfiles $true` out of the
     command: cancelling a dialog stops the whole run (*"File selection
     cancelled."*, `Resolve-CsvFile` in `NSX-Common.ps1`). The same goes
     for any other type you have no file for.
   - Without a desktop, or to skip the dialogs, name each file with the
     parameter in the last column.
3. Read what it would do. The import runs in dependency order: IP sets,
   services and service groups, security groups, context profiles, then
   policies and rules (script help). Objects that already exist on the
   target show up as conflicts.
4. **Sequence number warnings.** Before it imports policies, the script
   checks their sequence numbers, read-only and also under `-WhatIf`
   (`Import-NSX-DFW.ps1` 1.10.0, script help and code). It warns about
   two policies with the same `SequenceNumber` in the same category in
   the CSV, and about a policy that keeps a number which a *different*
   policy on the target already uses in that category (a policy with the
   same ID is not a clash: it is skipped or overwritten). For example:

   ```text
   ⚠ Sequence number 10 is used by 2 policies in category 'Application' in the CSV: pol-a, pol-b
   ⚠ Policy 'pol-c' keeps sequence number 999 in category 'Application', which the destination already uses for: default-layer3-section
   ```

   The count is in the summary as `Sequence warnings`. The warning
   changes nothing: the import still uses the source numbers, and the
   target then shows the banner described in [4.6](#46-import). Either
   accept that and fix it afterwards there, or change `SequenceNumber`
   and `sequence_number` in `RawJson` of the policies CSV first (script
   log).

**Check.** No errors, the number of objects it would create matches
what you kept in 4.4, and every sequence number warning is either fixed
in the CSV or noted for 4.6.

### 4.6 Import

1. Run the same command **without** `-WhatIf`, and pick the same files.
2. Leave `-ConflictAction` at its default, `Skip`: objects that already
   exist on the target are left alone with a warning. The other choices
   are `Overwrite`, `Prompt` (ask per object) and `Abort`. The author
   runs *"with Skip first to get a baseline inventory, then with Overwrite
   once I'm satisfied the data is correct"* (part 1).
3. Read the log. Every object is either created, skipped as a conflict,
   or failed with the NSX API's error.
4. Fix the cause of any failure (often a reference to something you
   deleted in 4.4), then run the import again: what's already there is
   skipped.
5. **System objects**, only if 4.2 wrote `NSX_SystemServices.csv` or
   `NSX_SystemGroups.csv`. The script only updates *"tags"* and
   *"description"* on the system objects that already exist on the
   target; both types are off unless you switch them on (script help):

   ```powershell
   .\Import-NSX-SystemObjects.ps1 -NSXManager <target-nsx> -InputFolder <working-folder>\dfw\system `
     -ImportServices $true -ImportGroups $true -WhatIf `
     -LogTarget Both -LogFile <working-folder>\dfw\import-system.log
   ```

   It picks the files like the import: a file dialog in `dfw\system`, or
   `-ServicesCsv` and `-GroupsCsv` (script help). Switch on only the
   type that 4.2 wrote a file for. Then run it without `-WhatIf`. An object that doesn't exist on the
   target is logged as NOT FOUND (*"different NSX version?"*, script
   code). The undo in 4.10 doesn't take these changes back.

**Banner: "Duplicate sequence numbers for policies detected".** The
NSX Manager UI of the target can show this after the import (seen at a
customer, 2026-12-09), with a *Revise Sequence Numbers* link. The import
writes each policy with the `sequence_number` from the export, as it was
on the source (script code). Two policies end up with the same number
when the source already had duplicates, or when an imported policy gets
the number of a policy that was already on the target. From
`Import-NSX-DFW.ps1` 1.10.0 the dry run (4.5) warns about both cases
beforehand, with the policy IDs. With an older version, or to check the
target afterwards, find out which:

```powershell
# On the source, from the export (offline)
Import-Csv '<working-folder>\dfw\NSX_Policies.csv' |
  Group-Object SequenceNumber | Where-Object Count -gt 1 |
  Select-Object @{n='Seq';e={$_.Name}}, @{n='Policies';e={($_.Group | ForEach-Object { "$($_.DisplayName) [$($_.Category)]" }) -join ', '}}

# On the target, read-only (PowerShell 7)
$c = Get-Credential
$r = Invoke-RestMethod "https://<target-nsx>/policy/api/v1/infra/domains/default/security-policies" -Credential $c -Authentication Basic -SkipCertificateCheck
$r.results | Group-Object sequence_number | Where-Object Count -gt 1 |
  Select-Object @{n='Seq';e={$_.Name}}, @{n='Policies';e={($_.Group | ForEach-Object { "$($_.display_name) [$($_.category)]" }) -join ', '}}
```

Then check the order per category against the source, especially where
a deny or drop rule is involved, and use *Revise Sequence Numbers* when
the order is right; check the order once more afterwards. The
comparison in 4.7 checks the order, not the numbers
(`Compare-NSX-Migration.ps1` 1.9.0), so policies that only got a new
number are a MATCH. With version 1.8.0 or older they show as a MISMATCH
on `sequence_number`; explain those in writing. The toolkit counts
duplicates per category; whether the banner also counts them across
categories has not been checked on a real NSX Manager yet (the
author's note on the change). We haven't read Broadcom's KB articles on
this banner verbatim yet.

**Check.** The log shows no failures, and in the NSX Manager UI of the
target the policies appear in the right order under Security →
Distributed Firewall, without the duplicate sequence numbers banner.

### 4.7 Compare source and target

1. Run the comparison, with the mapping files from 4.3 so it can match
   renamed objects:

   ```powershell
   .\Compare-NSX-Migration.ps1 -SourceNSX <source-nsx> -DestNSX <target-nsx> `
     -CompareIPSets $true -CompareServices $true -CompareGroups $true `
     -CompareProfiles $true -ComparePolicies $true `
     -GroupMappingFile <working-folder>\dfw\NSX_Groups_id_mapping.csv `
     -ServiceMappingFile <working-folder>\dfw\NSX_Services_id_mapping.csv `
     -PolicyMappingFile <working-folder>\dfw\NSX_Policies_id_mapping.csv `
     -RuleMappingFile <working-folder>\dfw\NSX_Rules_id_mapping.csv `
     -SegmentMappingFile <working-folder>\dfw\segment_map.csv `
     -OutputFolder <working-folder>\dfw\compare `
     -LogTarget Both -LogFile <working-folder>\dfw\compare.log
   ```

   **Name every type.** Each `-Compare*` switch defaults to `$false`
   (script help). A type you leave out isn't compared, so it can't fail
   either, and with none set the script only warns *"No comparisons
   selected"* and ends with exit code 0 (script code).

   `-SegmentMappingFile` only applies when you corrected segment paths
   in 4.8; leave it out otherwise (see item 4).
2. Each object gets one of these results (script help; the badge is how
   the HTML report shows it, script code):

   | Result | Badge in the report | Meaning | What you do |
   | --- | --- | --- | --- |
   | MATCH | ✔ MATCH (green) | On both sides, key fields agree | Nothing |
   | MISMATCH | ⚠ MISMATCH (amber) | On both sides, key fields differ | Look at the difference; fix it, or explain it |
   | MISSING_DST | ✗ MISSING ON DST (red) | On the source, not on the target | Expected only for rows you deleted in 4.4 |
   | MISSING_SRC | ✗ EXTRA ON DST (blue) | On the target, not on the source | Expected only for things you created on purpose |
   | REVIEW | ~ REVIEW (purple) | A group on your review list (step 3) that would otherwise be MISMATCH | Nothing more: you explained it when you listed it |

3. Groups that are logically the same but built differently (*"same
   conditions split across different criteria blocks"*) can be listed in
   a text file passed as `-GroupReviewList`; they then show as REVIEW and
   don't count as mismatches. One group ID per line, lines starting with
   `#` are skipped, and the ID is the one in the report's ID column: the
   **source** ID, from before the sanitizer renamed it (script code).
4. **Groups and rules you corrected in 4.8: pass the same
   `segment_map.csv`.** With `-SegmentMappingFile` (1.8.0) the
   comparison translates source segment paths to
   `/infra/segments/<TargetId>` before it compares group path
   expressions, the source, destination and *applied to* of rules, and
   the *applied to* of policies; paths below a segment, such as
   `/ports/<port>`, are translated as well (script help). The corrected
   objects are then a MATCH. It reads only the columns `SourceId` and
   `TargetId` (`,` or `;`), skips rows with an empty `TargetId`, and
   stops when a source ID is mapped to two target IDs (script code), the
   same rules as the scripts in 4.8.

   **Without the mapping file** (or with 1.7.x) they show as MISMATCH: a
   group reports
   `paths added on dst: /infra/segments/<target-id> | paths missing on dst: /infra/segments/<source-id>`, and a rule with
   a segment in its source, destination or *applied to* reports the same
   difference in that field (script code). Check each one against
   `segment_path_changes.csv`; put the groups on the review list and
   explain the rules in writing (the review list is for groups only). A
   network whose `TargetId` you left empty (extended later) stays a
   MISMATCH either way until you correct and import it.
5. **Policy order.** Policies are compared on their order within each
   category, not on the raw `sequence_number` (1.9.0, script help).
   Only policies on both sides count, renamed IDs included. Policies
   with the same number on the source may be in either order on the
   target. A policy that moved relative to another one is a MISMATCH
   that names the other policy (`order in category 'Application': now
   before 'pol-c' (was after)`), and so is a policy that ties with
   another one on the target where the source had an order (`now tied
   with ...`), because the order on the target is then undefined. Rules
   are still compared on their `sequence_number`.
6. **The output: an HTML report and a CSV.** Both land in `-OutputFolder`
   as `NSX_Migration_Validation_<yyyyMMdd_HHmmss>.html` and `.csv`, with
   the same findings; the log names both
   (*"HTML report written to: ..."*). The HTML report is a single file
   with no external links, so it opens offline in any browser and can be
   mailed or attached as it is. It is meant to be shown to the customer
   (script help). What it holds, top to bottom (script code):

   - **Header:** report date, source and destination NSX Manager, domain,
     and the **overall status**: PASSED (green), PASSED WITH REVIEWS
     (amber) or ISSUES FOUND (red). PASSED means no MISMATCH and no
     MISSING ON DST; EXTRA ON DST doesn't change the status.
   - **Tiles:** Matched, Mismatched, Missing on Dst, Extra on Dst and
     Total Compared. REVIEW rows have no tile of their own; they count in
     the total and in the status.
   - **Summary by Object Type:** one row per type you compared, with a
     ✔ or ⚠ in front.
   - **Groups in Review List:** only when you passed `-GroupReviewList`,
     with the IDs from the file.
   - **Detailed Findings:** one row per object (type, ID, display name,
     result, detail), with filter buttons per result. The detail column
     says `(renamed to '<new-id>' on destination)` for an object the
     sanitizer renamed, and per difference what differs, such as
     `action: 'ALLOW' → 'DROP'`, *"members missing on dst"* or *"paths
     added on dst"*.
   - **Footer:** the script version and the date.

   ![Example of the Compare-NSX-Migration HTML report, made with the script's own report code (1.7.0) and fictitious data: header with source and destination NSX Manager and overall status ISSUES FOUND; tiles 9 matched, 1 mismatched, 2 missing on destination, 1 extra on destination, 14 compared; summary by object type; one group on the review list; detailed findings with filter buttons, including a group whose segment path points at the HCX network (REVIEW), a service and a group missing on the destination, a rule whose action differs (MISMATCH) and a test rule that only exists on the destination (EXTRA ON DST).](images/networks-firewall/compare-report.png)

   *Example with fictitious data, made with the report code of
   `Compare-NSX-Migration.ps1` 1.7.0. Click to enlarge.*

7. The exit code is 0 for *"PASSED (or PASSED WITH REVIEWS)"* and 2 for
   *"ISSUES FOUND"* (script notes).

**Check.** Overall status PASSED or PASSED WITH REVIEWS, or every
remaining finding explained in writing (the CSV is handy for that: add a
column with your explanation). Keep the HTML report with the exports:
it's the sign-off for this step.

### 4.8 Groups that refer to HCX-extended networks

A security group with a segment as member refers to that segment by its
path. A network that HCX extends only exists on the target after the
extension (see [Networks that HCX extends](#networks-that-hcx-extends)),
under a name HCX chooses. The export still holds the path of the
**source** segment, which the target doesn't have, and NSX 9 refuses
that group: a PATCH like the import's returns *"The path=[...] is
invalid"* (error 500012), and a rule that uses the missing group then
fails with *"could not be found"* (lab-verified on NSX 9.1.1,
2026-11-18). The import logs both as failed and carries on (script
code), so the rest of the import is not held up. A rule's *applied to* can't point at
a segment directly: NSX 9.1.1 answers *"Valid values are groups or
labels pointing to groups"* (same test), so groups are the only place to
correct. This page doesn't yet confirm what HCX names the network on
the target; the matching below assumes the target name contains the
source network's name, and you check every match by hand.

The work for the groups you noted in 4.4, in order:

| | What | Changes something? |
| --- | --- | --- |
| 1 | [Extend first, where you can](#extend-first-where-you-can) | HCX only |
| 2 | [Find the references and the target IDs](#find-the-references-and-the-target-ids) | No (read-only snippets) |
| 3 | [Check and complete segment_map.csv](#check-and-complete-segment_mapcsv) | No (you edit one CSV) |
| 4 | [Correct the paths with Update-NSXSegmentPaths.ps1](#correct-the-paths-with-update-nsxsegmentpathsps1) (or the toolkit's `Sanitize-NSXSegmentPaths.ps1`) | Copies of the CSV files only |
| 5 | [Networks that are extended later](#networks-that-are-extended-later) | The target, through the import |

#### Why the corrected paths last past the cutover

Unextending removes the L2 path, not the target segment
([docs/35, Unextend](35-cutover-and-clean-up.md#unextend)), and an NSX
object's ID is part of its path and can't be changed afterwards (only
its display name can), so the segment keeps the ID you point the groups
at. By default it stays disconnected from its gateway after the
unextend, unless you tick **Connect cloud network**; that is a routing
question for docs/35, not for the DFW.

#### Extend first, where you can

HCX is paired in phase 1, so the networks marked "HCX extend" can be
extended in phase 3, before the DFW import (4.5). The target network
then exists when the groups arrive, and you can look up its ID.

#### Find the references and the target IDs

Three read-only snippets. The first reads both NSX Managers through the
Policy API and needs PowerShell 7; the other two only work on files and
also run in Windows PowerShell 5.1. Each can be saved as its own `.ps1`
file: they pass their results on through CSV files in
`<working-folder>\dfw`.

1. **List the segments on both sides.** This read-only snippet
   (PowerShell 7, NSX Policy API) writes one CSV per NSX Manager with
   every segment's ID, name and path. Run it once with the source and
   once with the target NSX Manager:

   ```powershell
   $nsx  = '<source-nsx>'      # then '<target-nsx>'
   $cred = Get-Credential
   $all = @(); $cursor = $null
   do {
     $uri = "https://$nsx/policy/api/v1/infra/segments" + $(if ($cursor) { "?cursor=$([uri]::EscapeDataString($cursor))" })
     $r = Invoke-RestMethod -Uri $uri -Credential $cred -Authentication Basic -SkipCertificateCheck
     $all += $r.results; $cursor = $r.cursor
   } while ($cursor)
   $all | Select-Object id, display_name, path,
       @{n='Vlan';e={$_.vlan_ids -join ','}},
       @{n='TZ';e={($_.transport_zone_path -split '/')[-1]}}, connectivity_path |
     Export-Csv "<working-folder>\dfw\segments_$nsx.csv" -NoTypeInformation -Encoding utf8
   ```

   Compare the row count with the segments in the NSX Manager UI.
2. **Find every segment reference in the import set.** Offline, from the
   groups, policies and rules files in the import folder (the `RawJson`
   column):

   ```powershell
   $imp  = '<working-folder>\dfw\import'
   $refs = foreach ($p in Get-ChildItem $imp -Filter 'NSX_*.csv' | Where-Object Name -match '^NSX_(Groups|Policies|Rules)') {
     foreach ($row in Import-Csv $p.FullName) {
       foreach ($m in [regex]::Matches($row.RawJson, '/segments/([^/"]+)')) {
         [pscustomobject]@{ File = $p.Name; Object = $row.DisplayName; ObjectId = $row.Id; SegmentId = $m.Groups[1].Value }
       }
     }
   }
   $refs | Export-Csv '<working-folder>\dfw\segment_refs.csv' -NoTypeInformation -Encoding utf8
   $refs | Group-Object SegmentId | Select-Object Count, Name
   ```

   It writes the list to `segment_refs.csv`, so the next snippet also
   works as a separate `.ps1` file or in another window. Run it before
   `Update-NSXSegmentPaths.ps1` (or `Sanitize-NSXSegmentPaths.ps1`):
   afterwards the `_segments.csv` copies in
   the folder would be counted twice.

3. **Match each source segment to the network HCX created.** For every
   reference, this looks up the source segment's name and the target
   segments whose name contains it. It writes two files:
   `segment_references.csv` (one row per reference, to see which object
   uses which segment) and `segment_map.csv` (one row per source
   segment, the file you complete in the next section):

   ```powershell
   $refs   = Import-Csv '<working-folder>\dfw\segment_refs.csv'
   $source = Import-Csv '<working-folder>\dfw\segments_<source-nsx>.csv'
   $target = Import-Csv '<working-folder>\dfw\segments_<target-nsx>.csv'
   $sourceById = @{}; $source | ForEach-Object { $sourceById[$_.id] = $_ }
   $targetById = @{}; $target | ForEach-Object { $targetById[$_.id] = $_ }
   $refs | ForEach-Object {
     $name  = $sourceById[$_.SegmentId].display_name
     $cands = @(if ($name) { $target | Where-Object { $_.display_name -like "*$([WildcardPattern]::Escape($name))*" } })
     $_ | Add-Member -PassThru -NotePropertyMembers ([ordered]@{
       SourceName      = $name
       OnTarget        = $targetById.ContainsKey($_.SegmentId)
       CandidateCount  = $cands.Count
       TargetCandidate = ($cands.id -join '; ')
       TargetName      = ($cands.display_name -join '; ')
     })
   } | Export-Csv '<working-folder>\dfw\segment_references.csv' -NoTypeInformation -Encoding utf8

   # One row per source segment; TargetId is filled in where the answer is clear
   Import-Csv '<working-folder>\dfw\segment_references.csv' | Group-Object SegmentId | ForEach-Object {
     $r = $_.Group[0]
     [pscustomobject]@{
       SourceId   = $_.Name
       SourceName = $r.SourceName
       TargetId   = if ($r.OnTarget -eq 'True') { $_.Name } elseif ($r.CandidateCount -eq '1') { $r.TargetCandidate } else { '' }
       Candidates = $r.TargetCandidate
       Status     = if ($r.OnTarget -eq 'True') { 'on target' } elseif ($r.CandidateCount -eq '1') { 'check' } elseif ([int]$r.CandidateCount -gt 1) { 'choose' } else { 'look up' }
       References = $_.Count
     }
   } | Sort-Object Status, SourceName | Export-Csv '<working-folder>\dfw\segment_map.csv' -NoTypeInformation -Encoding utf8
   ```

#### Check and complete segment_map.csv

`segment_map.csv` is the mapping the script uses: per source segment,
`TargetId` says which target segment its paths must point at. Open it in
Excel and go through it by `Status`:

| Status | What it means | What you do |
| --- | --- | --- |
| `on target` | The target has a segment with the same ID; `TargetId` equals `SourceId` | Nothing; the script leaves these alone |
| `check` | Exactly one target segment has the source name in its name; it's in `TargetId` | Confirm it's the right network, for example against the VLAN or subnet of the source segment in `segments_<source-nsx>.csv`. Wrong: put the right ID in `TargetId` |
| `choose` | Several target segments match (`web` is also in `web-prod`); they're in `Candidates` | Put the right ID in `TargetId` |
| `look up` | No target segment matches | Find the network in the target NSX Manager and put its ID in `TargetId`. Not extended yet: leave `TargetId` empty, see [Networks that are extended later](#networks-that-are-extended-later) |

The script only reads `SourceId` and `TargetId`; `Status` and the other
columns are there for you. So a `check` row that turns out right needs no
change: its `TargetId` is used as it is. To keep track, you can set
`Status` to `ok` once checked.

The target ID is the `id` column of `segments_<target-nsx>.csv`, not the
name; for HCX segments the two often differ. A row with an empty
`TargetId` is skipped by the script with a warning, and its paths stay
as they are.

**Saving from Excel.** Save as CSV. Excel with Dutch (or other European)
regional settings separates the columns with `;` instead of `,`; the
script recognises both (from version 1.1.0). `References` shows how many
objects use each segment, `segment_references.csv` which ones.

**Check.** Every row has `on target`, a confirmed `TargetId`, or an empty
`TargetId` for a network that is extended later.

#### Correct the paths with Update-NSXSegmentPaths.ps1

**Download:**
[Update-NSXSegmentPaths.ps1](https://docs.hollebollevsan.nl/scripts/Update-NSXSegmentPaths.ps1)
([source on GitHub](https://github.com/pauldiee/VCFUpgradeGuide/blob/main/tools/Update-NSXSegmentPaths.ps1)).
A separate script from this site, not part of Jeroen Buren's toolkit: it
reads the toolkit's CSV files (the `RawJson` column) and contains none of
its code. It runs on Windows PowerShell 5.1 or PowerShell 7, needs no
modules and no NSX connection, and changes nothing in NSX. Tested on test
data on both PowerShell versions; first field use is pending.

**Or the same step from the toolkit.** Since 9 December 2026 the toolkit
has the same correction as `Sanitize-NSXSegmentPaths.ps1` 1.0.0 (*"STEP
2c (optional)"*, script help), contributed from this script. Same
mapping rules, same `_segments` copies and `segment_path_changes.csv`,
same warnings. The differences (script help and code):

| | `Update-NSXSegmentPaths.ps1` (this site) | `Sanitize-NSXSegmentPaths.ps1` (toolkit) |
| --- | --- | --- |
| Dry run | `-DryRun` | `-WhatIf` |
| Log file | `-LogFile` | `-LogFile` with `-LogTarget File` or `Both` |
| Needs | Nothing else | `NSX-Common.ps1` in the same folder |
| Mapping file | `segment_map.csv`, or `segment_references.csv` directly | The same |
| A comma after the last `-InputFile` | Stops with a clear message (1.1.1) | No check of its own |

Use one of the two, not both on the same files. Either way, pass the
same `segment_map.csv` to the comparison in 4.7 as
`-SegmentMappingFile`.

What it does (script help):

- It takes the mapping from `segment_map.csv` (columns `SourceId` and
  `TargetId`; other columns are ignored, `,` or `;` as separator). Rows
  with an empty `TargetId` are skipped with a warning; rows where
  `TargetId` equals `SourceId` need no change. A source ID mapped to two
  different target IDs stops the script. (It also accepts
  `segment_references.csv` directly, but then nothing is checked by
  hand.)
- In every column of every row it replaces `/segments/<source-id>` with
  `/infra/segments/<target-id>`, in one pass, so a target ID that equals
  another source ID isn't replaced twice. A Tier-1-scoped source path
  (`/infra/tier-1s/<t1>/segments/<id>`) gets the same target path.
- It never changes the input files. For each file with a change it
  writes a copy with `_segments` in the name, and one list of every
  change, `segment_path_changes.csv` (file, object, old path, new path,
  note).
- It warns about a path that goes on with `/ports/<id>` (a segment port,
  whose ID is different on the target: check it by hand) and lists the
  segment IDs the files refer to but the mapping doesn't cover.

1. **Dry run.** Logs every path it would replace and writes only the list
   of changes:

   ```powershell
   .\Update-NSXSegmentPaths.ps1 -MappingFile <working-folder>\dfw\segment_map.csv `
     -InputFile <working-folder>\dfw\import\NSX_Groups_sanitized.csv, `
                <working-folder>\dfw\import\NSX_Policies_sanitized.csv, `
                <working-folder>\dfw\import\NSX_Rules_sanitized.csv `
     -ChangesFile <working-folder>\dfw\segment_path_changes.csv `
     -LogFile <working-folder>\dfw\segment-paths.log -DryRun
   ```

   `-ChangesFile` keeps the list of changes out of the import folder
   (by default it lands next to the first input file).

   **Commas only between the files.** If you leave out one of the three
   files, also remove the comma at the end of the line before it: after
   the last file there is no comma. With a comma too many, PowerShell
   passes the next parameter name as one more file, and the script stops
   with *"'-ChangesFile' was passed as an input file: there is a comma
   after the last file in -InputFile"* (1.1.1; earlier versions said
   *"Input file not found: -ChangesFile"*).

2. **Check `segment_path_changes.csv`**: every old path has the target
   ID you expect, and every warning is explained.
3. Run the same command **without** `-DryRun`.
4. **Swap the files in the import folder.** For each file that got a
   `_segments.csv` copy, move the original out of `dfw\import`, so one
   file per type is left there and the import (4.5, 4.6) and the undo
   (4.10) pick the same files.

Without the script, the same correction is a search and replace of
`/segments/<source-id>` in the `RawJson` column. The import only reads
`RawJson`; the other columns are for you.

#### Networks that are extended later

1. **A network that can only be extended later:** keep its groups, and
   the rules that use them, out of the first import, in a second import
   folder. Correct the paths and import that folder after the extension.
   The undo (4.10) then also runs per folder.
2. Fill in the new `TargetId` in `segment_map.csv`, and run the
   comparison (4.7) again with that file as `-SegmentMappingFile`: the
   corrected groups and rules are then a MATCH. Without the mapping
   file, or with `Compare-NSX-Migration.ps1` 1.7.x, expect them as
   MISMATCH, because the member path differs from the source on
   purpose; write that down with the sign-off.

**Check.** Every row of `segment_references.csv` is either on the target
or has a confirmed target ID, the import log shows no failed groups or
rules, and every group with an extended segment as member points at the
network HCX created.

### 4.9 VM tags, per wave (phase 5)

NSX tags are what puts a VM into a tag-based security group. They belong
to a VM, so they go on per wave in phase 5, not in phase 3. The main
import (4.5 and 4.6) leaves them out: its command has no `-ImportTags`,
and the default is `$false` (script code). A tag-based group
is imported like any other group and stays empty until VMs with its tags
arrive (or the optional dummy VMs below).

**With HCX: HCX carries the tags.** Tick **Replicate Security Tags** in
the Mobility Group, per group or per VM: it *"Replicates tags that are
associated with a virtual machine undergoing migration"*
([docs/33, what HCX carries over](33-migrating-with-hcx.md)). The tags
then arrive with the VM, and per wave you only check them (Check below).
The toolkit's tag import is only the fallback, for a VM whose tags
didn't arrive, for example because it was migrated without the option.

**Without HCX**, or as that fallback, the toolkit sets them after each
wave. It can only set them on VMs that are on the target already: the
import *"verifies that the VM's external ID (the vCenter UUID) exists in
the destination NSX fabric inventory. If it doesn't, the VM is skipped
with a warning."* (part 1). How it works (script code):

- `NSX_VMTags.csv` has one row per tag: `VMDisplayName`, `ExternalId`,
  `TagScope`, `TagValue`. `ExternalId` is the vCenter instance UUID,
  and the import matches on it, **not on the VM name**. A VM whose
  instance UUID changes on the way to the target is skipped like a VM
  that hasn't arrived.
- Skipped VMs count under *Skipped* in the summary, not as errors, so
  the exit code stays 0. Read the skip lines, not only the exit code.
- With HCX, check in phase 4 that the test VM still has the same
  instance UUID on the target, so the fallback works for the waves.

The run, per wave:

1. run the import with only the tags:

   ```powershell
   .\Import-NSX-DFW.ps1 -NSXManager <target-nsx> -InputFolder <working-folder>\dfw\import `
     -ImportTags $true -LogTarget Both -LogFile <working-folder>\dfw\tags-wave-<n>.log
   ```

   (with `-WhatIf` first), and pick `NSX_VMTags.csv` (or name it with
   `-TagsCsv`). The tags are *"added to the tags already on the VM"*
   (script help);
2. check the warnings: VMs of later waves are skipped, which is expected.

**Check.** Every VM of the wave carries its NSX tags on the target and is
a member of the groups it was in on the source.

**While an application is split across both sides.** A wave is meant to
be a whole application, but a large one, or one whose database moves
separately, can run partly on the source and partly on the target for a
while. Each side then has its own DFW, and a tag-based group only holds
VMs from its own NSX: tags are set on VMs in that NSX's inventory (the
import above skips VMs that aren't there), and the source NSX doesn't
know the VMs that left. A rule that allows one tier to reach another by
tag then misses the half on the other side, in both NSX environments.
For as long as the application is split:

1. **Before the wave**, list the application's flows between the VMs that
   move and the VMs that stay (the rules that use its groups).
2. **Add the IP addresses of the other side** to those groups, as an IP
   set, on both sides: on the target, the IPs of the VMs still on the
   source; on the source, the IPs of the VMs that left. With kept IP
   addresses that's the same list as before the move.
3. **Test the flows** right after the wave, with the application owner,
   as part of the wave's sign-off.
4. **When the last VM of the application has moved**, take the IP sets
   out of the target groups, so the rules work on tags again, and check
   once more that the application works. The source rules go with the
   source.

**Check.** No application spans both sides with rules that only match on
tags; every IP set added for a split application is written down with the
wave that removes it.

### The DFW with HCX-extended networks, phase by phase

With HCX network extension, the firewall work is spread over four phases
and two NSX environments. This overview puts the pieces from 4.1 to 4.9,
[docs/33](33-migrating-with-hcx.md) and
[docs/35](35-cutover-and-clean-up.md) in order.

![The DFW with HCX-extended networks, phase by phase, in three lanes. HCX: phase 1 deploy, pair and build the Service Mesh; phase 3 extend the networks marked HCX extend, HCX creates the target network; phase 4 diagnostics, Transport Analytics and a test VM there and back; phase 5 per wave, Replicate Security Tags on in the Mobility Group so NSX tags go with the VM; phase 6 per network, unextend with Connect cloud network. Target DFW: phase 3, steps 4.2 to 4.7, groups with an extended segment pointed at the HCX network (4.8), optionally dummy VMs carrying every tag; phase 4, the test VM has its tags and groups and the expected rules hit; phase 5, check tags and groups per VM, and for a split application an IP set with the VMs still on the source; phase 6, check the groups of the network, take the IP sets out after the last VM of a split application, remove the dummy VMs. Source DFW: keeps running unchanged, the export only reads it; in phase 5 a split application gets an IP set with the VMs that left; the rules retire with the source.](images/networks-firewall/dfw-hcx.png)

| Phase | HCX | Target DFW | Source DFW |
| --- | --- | --- | --- |
| 1 | Deploy, pair, Service Mesh | – | Unchanged |
| 3 | Extend the "HCX extend" networks | 4.2 to 4.7; groups with an extended segment point at HCX's network (4.8); optionally dummy VMs (below) | Unchanged; the export only reads it |
| 4 | Diagnostics, Transport Analytics, test VM there and back | The test VM has its tags and groups, the expected rules hit ([docs/34](34-prove-the-path.md)) | Unchanged |
| 5, per wave | Replicate Security Tags in the Mobility Group (4.9) | Check tags and groups per VM; split application: IP set of the VMs still on the source (4.9) | Split application: IP set of the VMs that left (4.9) |
| 6, per network | Unextend with Connect cloud network ([docs/35](35-cutover-and-clean-up.md)) | Check the groups of the network (4.8); IP sets out after the last VM of a split application; remove the dummy VMs | Retires with the source |

**Optional: groups with members before the first wave.** On the target,
tag-based groups stay empty until the first VMs arrive with their tags.
`Seed-NSX-DFW-Dummy-VMs.ps1` creates small powered-off dummy VMs on the
target and gives them every NSX tag from `NSX_VMTags.csv`, *"so that NSX
DFW tag-based groups are populated before real VMs are migrated"*
(script help). That lets you see in phase 3 or 4 that every tag-based
group picks up members, before a real VM depends on it.

They are a check, not a step the tags depend on: with HCX the real VMs
bring their tags themselves (4.9). **Our advice: skip them** when the
test VM of phase 4 arrives with its tags and lands in the right groups,
and the check per wave in 4.9 is enough for you. **Use them** when there
are many tag-based groups and you want them all proven before wave 1,
for example because the first waves run in short maintenance windows.

- One dummy VM per 30 tags: *"NSX enforces a hard limit of 30 tags per
  VM"*, and a tag used by many VMs still needs only one dummy VM (script
  help). The flip side: *"a group that requires two tags on the SAME VM
  (tag A AND tag B) only resolves if both tags end up on the same dummy
  VM"* (script notes). Such a group can stay empty until the first real
  VM arrives.
- It needs the target vCenter as well as the target NSX Manager, and
  PowerCLI (the script loads `VMware.VimAutomation.Core`). Without a
  template (`-TemplateVM`) it builds a VM with no disks, 1 vCPU and 4 MB
  of memory. It asks for both sets of credentials, or takes
  `-Credential` (NSX) and `-VCenterCredential`.
- Dry run first; it supports `-WhatIf`.

  ```powershell
  .\Seed-NSX-DFW-Dummy-VMs.ps1 -NSXManager <target-nsx> -VCenter <target-vcenter> `
    -TagsCsv <working-folder>\dfw\import\NSX_VMTags.csv `
    -Datacenter <datacenter> -Cluster <cluster> -Datastore <datastore> -WhatIf `
    -LogTarget Both -LogFile <working-folder>\dfw\seed.log
  ```

- While they exist, the dummy VMs are members of every tag-based group.
  Remove them from vCenter when the real VMs carry their tags (script
  notes); at the latest in phase 6.

### 4.10 Undo

![Undoing a DFW import. The import creates IP sets, services, service groups, security groups, context profiles, then policies and rules. The targeted undo deletes in the reverse order: policies with their rules, context profiles, security groups, service groups, services, IP sets. Targeted undo with Remove-NSX-ImportedObjects.ps1 picks the CSV files like the import (file dialog in the input folder, or the Csv parameters) and deletes by ID, so pick the same sanitized files the import used; the raw export has the old IDs. RemoveProfiles removes context profiles too; ClearVMTags removes only the tags in the VM tags CSV; objects already gone are logged as NOT FOUND. Full wipe with Remove-NSX-AllCustomObjects.ps1 needs no CSV files, deletes every custom DFW object including context profiles, never touches system-owned objects, and is only for a target with nothing else on it, never the source. Both: WhatIf first, both ask for confirmation.](images/networks-firewall/dfw-undo.png)

There are two ways back. Pick the one that fits, and run it with
`-WhatIf` first: both scripts list what they would delete and ask for
confirmation before they do.

**Targeted: remove what the import created.**
`Remove-NSX-ImportedObjects.ps1` deletes the objects listed in the CSV
files, in the reverse order of the import: *"1. DFW Policies (with their
rules) 2. Context Profiles 3. Security Groups (dependents first)
4. Service Groups / Services (dependents first) 5. IP Sets"* (script
help). Use this when the target already had other DFW content, or when
only part of the import has to go.

1. Give it the **same files the import used**, the ones in the import
   folder from 4.4. Like the import, it opens a file dialog per type in
   `-InputFolder`, or takes `-PoliciesCsv`, `-RulesCsv`, `-ProfilesCsv`,
   `-GroupsCsv`, `-ServiceGroupsCsv`, `-ServicesCsv`, `-IPSetsCsv` and
   `-TagsCsv`, and it deletes by the IDs in those files (script help).
2. Dry run:

   ```powershell
   .\Remove-NSX-ImportedObjects.ps1 -NSXManager <target-nsx> -InputFolder <working-folder>\dfw\import `
     -RemovePolicies $true -RemoveProfiles $true -RemoveGroups $true `
     -RemoveServiceGroups $true -RemoveServices $true -RemoveIPSets $true -WhatIf `
     -LogTarget Both -LogFile <working-folder>\dfw\undo.log
   ```

3. Run it without `-WhatIf`. Objects that are already gone are logged as
   NOT FOUND and skipped.
4. **VM tags:** `-ClearVMTags $true` removes *"the tags listed in the VM
   tags CSV from those VMs. Tags that are not in the CSV stay on the
   VM"* (script help).
5. What it leaves alone (also the full wipe below): tags and
   descriptions put on system objects in 4.6, and the dummy VMs of the
   seed script, which you delete in vCenter.

**Full wipe: start the target over.** `Remove-NSX-AllCustomObjects.ps1`
needs no CSV files. It *"Removes all custom (non-system-owned) NSX DFW
objects directly from inventory"*, context profiles included, and
*"System-owned objects are never touched by this script"* (script help). This is the
rehearsal reset from the start of step 4.

1. **Only** on a target that has no other DFW content yet, and **never**
   on the source: it doesn't know which objects came from the import.
2. Dry run, with the object types you want gone:

   ```powershell
   .\Remove-NSX-AllCustomObjects.ps1 -NSXManager <target-nsx> `
     -RemovePolicies $true -RemoveGroups $true -RemoveServiceGroups $true `
     -RemoveServices $true -RemoveIPSets $true -RemoveProfiles $true -WhatIf
   ```

3. Run it without `-WhatIf`.
4. With `-ClearVMTags $true` it clears tags on the VMs in the NSX
   inventory: only the tag scope you name with `-ClearTagScope` (for
   example `env`), so other tags stay. Without `-ClearTagScope` it asks;
   a blank answer means all tags, confirmed by typing `YES`, and `'*'`
   clears *"ALL tags on ALL VMs"* (script help).

**Check.** After a targeted undo, the comparison (4.7) shows the undone
objects as missing on the destination and nothing else changed. After a
full wipe, the target has no custom DFW objects left, and you can run
4.5 again.

---

## Step 5: services on the NSX gateways

**Only when the source uses NSX gateways.** A subnet on an NSX overlay
segment often needs more from its source Tier-1 or Tier-0 than routing:
NAT, a load balancer VIP, DHCP, a DNS forwarder, an IPsec or L2 VPN, the
gateway firewall. These live on the gateway, not on the segment. Step 3
carries the segments and the DFW toolkit carries the distributed firewall
(*"The export script currently excludes Gateway Firewall policies"*,
[part 1](https://configmgr.nl/powershell/migrating-nsx-distributed-firewall-policies-the-right-way-a-powershell-toolkit/));
neither carries the gateway services. If the subnet's routing moves at the
cutover and its services don't, the application works only half.

### 5.1 List them, per gateway and per subnet

On the **source** NSX Manager, for every Tier-1 and Tier-0 that a segment
in the mapping table connects to:

| Service | What to write down |
| --- | --- |
| NAT | Every rule: action (SNAT, DNAT, reflexive, no-SNAT, no-DNAT), source, destination, translated IP and port, the gateway, *Apply To*, firewall setting, priority |
| Load balancer | Every virtual server (VIP and port), its pool members, monitors, profiles and certificates, and the Tier-1 the LB service is attached to |
| DHCP | Per segment: the DHCP type (segment DHCP server, gateway DHCP server or DHCP relay), the DHCP profile, ranges, static bindings, options, lease time; for relay, the DHCP servers it relays to |
| DNS forwarder | **Networking**, **IP Management**, **DNS**: the gateway, the listener IP, the default zone and the FQDN zones with their DNS servers |
| IPsec VPN, L2 VPN | Per VPN service: the gateway, local endpoint IPs, sessions, peers, profiles, and for L2 VPN the segments in each session |
| Gateway firewall | The gateway policies and rules per gateway |
| Route advertisement | Per Tier-1, which types are advertised besides the connected segments: *"All NAT IP's"*, *"All DNS Forwarder Routes"*, *"All LB VIP Routes"*, *"All LB SNAT IP Routes"*, *"All IPSec Local Endpoints"* |

Then link each service to the subnets that use it, in the mapping table.
A NAT rule, a VIP or a DNS forwarder serves clients on certain subnets;
it has to move in the cutover window of the subnet it belongs to, or stay
on the source until the last subnet that needs it has moved. A service
that serves subnets in different waves is a planning decision for phase 0.

Sources for the field names and the route advertisement types:
[Configure an NSX NAT](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-0/advanced-network-management/administration-guide/network-address-translation/configure-an-nsx-nat.html),
[Add an NSX DNS Forwarder Service](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-0/advanced-network-management/administration-guide/ip-address-management-ipam/add-an-nsx-dns-forwarder-service.html),
[Configure NSX DHCP Service](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-0/advanced-network-management/administration-guide/nsx-dhcp-policy-ui/configure-nsx-dhcp-service.html),
[Add an NSX Tier-1 Gateway](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-0/advanced-network-management/administration-guide/tier-1-gateways/add-an-nsx-tier-1-gateway.html).

### 5.2 Where each one lands on the target

First the gateway itself. A target Tier-1 that only routes may have no
NSX Edge cluster. To run services it needs one: *"Select an NSX Edge
cluster if you want this tier-1 gateway to host stateful services such as
NAT, load balancer, or firewall"*, and then *"a service router will always
be created (even if you do not configure stateful services), affecting the
north/south traffic pattern"*
([Add an NSX Tier-1 Gateway](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-0/advanced-network-management/administration-guide/tier-1-gateways/add-an-nsx-tier-1-gateway.html)).
The gateway's HA mode limits what it can run, see the table. If the target
uses VPCs instead of Tier-1 gateways, where each service goes is a design
question; see the
[VCF 9 deployment planning guide](https://vcf-planning.hollebollevsan.nl/).

| Service | On the target | Watch out |
| --- | --- | --- |
| NAT | NAT rules on the target Tier-1 or Tier-0 | SNAT and DNAT: *"Supported on tier-0/tier-1 gateways running in active-standby mode"*, and *"Stateful NAT services are supported when using Stateful Active-Active HA mode"*. A Tier-0 in plain active-active only offers *Reflexive* ([NAT](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-0/advanced-network-management/administration-guide/network-address-translation.html), [Configure an NSX NAT](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-0/advanced-network-management/administration-guide/network-address-translation/configure-an-nsx-nat.html)) |
| Load balancer | Usually **Avi Load Balancer**, not the NSX load balancer | From VCF 9.0, *"General purpose load balancing features are no longer part of the VCF entitlement"*; the NSX load balancer is supported only for VCF appliances and Layer 4 for vSphere Supervisor ([KB 401492](https://knowledge.broadcom.com/external/article/401492)). Existing NSX LB use on VCF 9.0/9.1 may continue *"until May 30, 2027, provided they have secured the equivalent Avi licenses"*, and Broadcom points to the vDefend and Avi Conversion Tool (vACT) for the move ([KB 439411](https://knowledge.broadcom.com/external/article/439411)). Decide this in phase 0: it's a licence and a design question |
| DHCP | The same DHCP type on the target segment, with a DHCP profile on the target | nsx-segment-migration copies the segment as it is, including its DHCP fields, but doesn't create DHCP profiles: create the profile on the target first and check the segment's DHCP profile reference in the export. The target is a different NSX, so it starts without the source's leases; keep the ranges and static bindings the same |
| DNS forwarder | A DNS service on the target Tier-1 or Tier-0 with the **same listener IP** | VMs send their queries to that IP. Create it with **Admin Status** off and turn it on in the cutover window ([Add an NSX DNS Forwarder Service](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-0/advanced-network-management/administration-guide/ip-address-management-ipam/add-an-nsx-dns-forwarder-service.html)) |
| IPsec VPN, L2 VPN | A VPN service on a target gateway in **active-standby** | IPsec VPN and L2 VPN are on the list of services that a stateful active-active gateway does not support ([Stateful Services on Tier-0 and Tier-1](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-0/advanced-network-management/administration-guide/tier-0-gateways/stateful-services-on-tier-0-and-tier-1-gateways.html)). On a Tier-0, *"the local endpoint IP address must be different from the Tier-0 gateway's uplink interface IP address"* ([Add Local Endpoints](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-0/advanced-network-management/administration-guide/virtual-private-network-vpn/add-local-endpoints.html)). The remote peer is configured against the source endpoint: agree with whoever runs the other side whether the endpoint IP moves or changes. L2 VPN needs a new peer code from the server side ([NSX VPN services](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-0/advanced-network-management/administration-guide/virtual-private-network-vpn/adding-nsx-vpn-services.html)) |
| Gateway firewall | Gateway policies on the target gateway, rebuilt by hand | The DFW toolkit leaves them out (above). On the target it's a vDefend feature: *VMware vDefend Gateway Firewall* is one of the vDefend component keys ([KB 424676](https://knowledge.broadcom.com/external/article/424676)), and in NSX 9.1 *"vDefend features (including DFW) require the License Hub component for license management"* ([KB 446503](https://knowledge.broadcom.com/external/article/446503)). Check the target's licence before the first wave |

### 5.3 Build them ready, switch them on at the cutover

Services that own an IP address on the gateway are advertised like a
subnet: NAT IPs, LB VIPs, the DNS listener and IPsec local endpoints each
have their own route advertisement type on the Tier-1 (5.1). Built and
active on the target while the source still runs them, they would be
advertised from both NSX environments, the same problem as a subnet with
two gateways
([docs/35, Networks on NSX overlay](35-cutover-and-clean-up.md#networks-on-nsx-overlay)).
So:

- **Build them now, disabled**, where the object has a switch: a NAT rule
  has **Enabled**
  ([Configure an NSX NAT](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-0/advanced-network-management/administration-guide/network-address-translation/configure-an-nsx-nat.html)),
  a DNS service has **Admin Status**.
- **Otherwise prepare them from the list** and create them in the window.
- **Gateway firewall rules** carry no IP of their own: build them now, on
  the target gateway, so traffic is filtered from the moment the subnet
  arrives.
- Write each service in the cutover plan of its subnet: what to switch
  off on the source, what to switch on on the target
  ([docs/35, the cutover](35-cutover-and-clean-up.md#the-cutover)).

**Check.** Every gateway service from 5.1 has a target in the mapping
table, the target gateway has an NSX Edge cluster and an HA mode that
supports it, the load balancer route (NSX LB or Avi) and its licence are
decided, and the target's DHCP profiles exist.

---

## Phase 3 is done when

- [ ] Every network in use has a row in the mapping table, with a target
      and a route.
- [ ] Every recreated VDS port group exists on a switch that all target
      hosts in the cluster are connected to.
- [ ] Every recreated NSX segment exists in the right transport zone,
      with its profiles.
- [ ] Networks that HCX will extend are marked "HCX extend" with their
      target details, and have no hand-made segment on the target.
- [ ] No subnet has a gateway on both sides while HCX extends it.
- [ ] The DFW comparison shows nothing missing on the destination, and
      mismatches are explained.
- [ ] Every service on a source NSX gateway (NAT, load balancer, DHCP,
      DNS forwarder, VPN, gateway firewall) is listed with the subnets
      that use it, and has a place on the target (step 5).
- [ ] Gateway firewall rules are rebuilt on the target gateway; NAT rules
      and DNS services are built disabled or prepared for the window.
- [ ] Exports, mapping files and the comparison report are in the working
      folder.

Then go on with phase 4 in
[docs/29](29-side-by-side-migration.md#phase-4-prove-the-path).

---

## Sources

Checked on 2026-11-13.

- [KB 344959](https://knowledge.broadcom.com/external/article/344959):
  Cross vCenter Migration and Clone requirements in VMware vSphere 6.x and
  later
- VCF 9.0 HCX user guide:
  [Extending Networks](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-0/workload-mobility/vmware-hcx-user-guide-vcf-9-0/extending-networks-with-vmware-hcx/extending-networks-using-vmware-hcx.html)
- vDefend Firewall 9.0 TechDocs:
  [Distributed Firewall for vSphere Distributed Switch](https://techdocs.broadcom.com/us/en/vmware-security-load-balancing/vdefend/vdefend-firewall/9-0/vdefend-distributed-firewall/distributed-security-for-vds.html)
- [KB 393650](https://knowledge.broadcom.com/external/article/393650):
  clarification on the system-generated transport zone
- Jeroen Buren, configmgr.nl, 2026-03:
  [part 1](https://configmgr.nl/powershell/migrating-nsx-distributed-firewall-policies-the-right-way-a-powershell-toolkit/),
  [part 2](https://configmgr.nl/powershell/migrating-nsx-distributed-firewall-policies-part-2/),
  [part 3](https://configmgr.nl/powershell/migrating-nsx-distributed-firewall-policies-part-3/),
  and the script help and code in
  [NSXMigrationToolkit](https://github.com/jeroenburen/NSXMigrationToolkit)
  (read 2026-11-26, repository version of 2026-11-19 with
  `NSX-Common.ps1` 1.0.0; until then this page followed the earlier copy
  in his `Repository` repo, read 2026-11-13 and 2026-11-18; the VM tag
  handling and the seed script's notes re-read 2026-12-09;
  `Import-NSX-DFW.ps1` 1.10.0, `Compare-NSX-Migration.ps1` 1.9.0,
  `Sanitize-NSXSegmentPaths.ps1` 1.0.0 and `NSX-Common.ps1` 1.0.2 read
  2026-12-11, after the merges of his PRs #2 to #4 and #6; the per-category
  note in 4.6 from the description of #6)
- Segment ID comparison in 4.8: NSX Policy API `GET
  /policy/api/v1/infra/segments` (paged with `cursor`), the endpoint
  nsx-segment-migration uses; the snippets and
  [Update-NSXSegmentPaths.ps1](https://github.com/pauldiee/VCFUpgradeGuide/blob/main/tools/Update-NSXSegmentPaths.ps1)
  1.1.1 were written for a field migration on 2026-12-09 (tested on test
  data in PowerShell 7 and Windows PowerShell 5.1)
- Duplicate sequence numbers banner in 4.6: seen at a customer after the
  import (2026-12-09); sequence numbers taken over from the export
  (`Import-NSX-DFW.ps1` code); the warning before the import from
  1.10.0 (toolkit issue #5); Broadcom KBs not yet read verbatim
- Toolkit READMEs:
  [VDSPortGroupManager](https://github.com/pauldiee/VDSPortGroupManager) 1.4.0 (read 2026-11-16; the folder prompt in 2.4 from 1.6.0 and the VM vNIC pool fix and failure summary from 1.6.1, read 2026-11-18; private VLAN port groups from 1.7.2, read 2026-11-26),
  [nsx-segment-migration](https://github.com/pauldiee/nsx-segment-migration)
- PowerCLI cmdlet syntax (`Get-NetworkAdapter`, `Export-VDPortGroup`,
  `New-VDPortgroup -BackupPath`): VCF.PowerCLI 9.1.1
- Step 5, read on 2026-11-16: NSX administration guide for VCF 9.0,
  [Network Address Translation](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-0/advanced-network-management/administration-guide/network-address-translation.html),
  [Configure an NSX NAT](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-0/advanced-network-management/administration-guide/network-address-translation/configure-an-nsx-nat.html),
  [Stateful Services on Tier-0 and Tier-1](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-0/advanced-network-management/administration-guide/tier-0-gateways/stateful-services-on-tier-0-and-tier-1-gateways.html),
  [Add an NSX Tier-1 Gateway](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-0/advanced-network-management/administration-guide/tier-1-gateways/add-an-nsx-tier-1-gateway.html),
  [Configure NSX DHCP Service](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-0/advanced-network-management/administration-guide/nsx-dhcp-policy-ui/configure-nsx-dhcp-service.html),
  [Add an NSX DNS Forwarder Service](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-0/advanced-network-management/administration-guide/ip-address-management-ipam/add-an-nsx-dns-forwarder-service.html),
  [NSX VPN services](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-0/advanced-network-management/administration-guide/virtual-private-network-vpn/adding-nsx-vpn-services.html),
  [Add Local Endpoints](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-0/advanced-network-management/administration-guide/virtual-private-network-vpn/add-local-endpoints.html);
  [KB 401492](https://knowledge.broadcom.com/external/article/401492)
  (NSX load balancer entitlement from VCF 9.0),
  [KB 439411](https://knowledge.broadcom.com/external/article/439411)
  (NSX LB to Avi, until 30 May 2027),
  [KB 424676](https://knowledge.broadcom.com/external/article/424676) and
  [KB 446503](https://knowledge.broadcom.com/external/article/446503)
  (vDefend keys, License Hub in NSX 9.1); nsx-segment-migration source
  (no DHCP profile handling)
