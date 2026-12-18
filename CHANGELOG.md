# Changelog

## v3.5.2 – 2026-12-18
- README License section: additional permission for ITQ to show the guide
  on its internal documentation site, on top of CC BY 4.0 (GitLab #173,
  #194).

## v3.5.1 – 2026-12-18
- Licence in Paul's name: the guide text is CC BY 4.0 (`LICENSE`), the code
  in `tools/` and `web/` is MIT (`LICENSE-CODE`); README gets a License
  section (#194).

## v3.5.0 – 2026-12-11
- `docs/35`: new section *Going back after a cutover (HCX)* under
  *Networks on NSX overlay*: the way back as run in the field (gateway
  back to the old NSX, routing, VMs migrated back, segment deleted,
  network extended again; HCX can keep refusing with *"... already exists
  on the destination site"* for a while after the delete, and then works
  without *Allow Overlapping IP Subnet*; groups and `segment_map.csv`
  need the new segment ID), plus the documented but untested alternative
  of extending onto the existing segment. *Before you cut over a network*
  gets a check of the overlay path to the target Edges (tunnels up,
  `vmkping` to the Edge TEP), because an extension hides a broken path
  until the unextend; *The order* links to the new section (#191).

## v3.4.9 – 2026-12-11
- `docs/31` step 4 follows NSXMigrationToolkit after the merges of 9 and
  10 December: `Import-NSX-DFW.ps1` 1.10.0 warns about duplicate or
  clashing policy sequence numbers in the dry run (new 4.5 item 4, 4.6
  banner text); `Compare-NSX-Migration.ps1` 1.9.0 compares policy order
  per category instead of `sequence_number` (new 4.7 item 5) and 1.8.0
  takes `-SegmentMappingFile`, so segment paths corrected in 4.8 compare
  as MATCH (4.7 command and item 4, *Networks that are extended later*);
  4.8 names the toolkit's `Sanitize-NSXSegmentPaths.ps1` 1.0.0 next to
  `Update-NSXSegmentPaths.ps1`, with the differences; toolkit versions in
  the step 4 intro and Sources (#192).

## v3.4.8 – 2026-12-10
- `docs/35`: new section *Watching the cutover*: a continuous ping with
  a timestamp per line (PowerShell 7 one-liner that also logs to a file,
  `ping -D -O` and `fping` on Linux) and the four paths to watch,
  including one through the target Tier-0 from a segment behind another
  Tier-1 (#191).

## v3.4.7 – 2026-12-10
- `docs/35`: extra checks for an HCX unextend onto an NSX segment. A
  baseline from a test VM before the window (ping, traceroute, the
  gateway's ARP entry); in the unextend sequence a check of the segment in
  the target NSX and `get route` / `advertised-routes` on the target
  Tier-0 Edges; with MON, the per-VM static routes on the Tier-1 before
  and after, with a link to VCF9-DeploymentPlanning `docs/38` §8.6; the
  overlay cutover's step 4 also names `get route`; *After each network*
  gets a row for the gateway's ARP entry and MAC address (#191).

## v3.4.6 – 2026-12-09
- New `docs/36` *VCF Recovery Coordinator*: the PowerShell UI for VCF 9.1
  Instance Backup & Restore and Fleet Disaster Recovery. Which module per
  release (TechDocs 9.0 vs 9.1), the TechDocs prerequisites, unsupported
  topologies (Supervisor, VKS), the backups it needs (credentials export
  from 9.1.1), the recovery plans, and a lab walkthrough (VCF 9.1.1.0200,
  module 9.1.2.1003, no restore) with two UI screenshots, the 36 tasks of
  Management Domain Recovery per thread, gotchas and what is not tested
  yet. Linked from the `docs/13` post-upgrade backups check (#190).

## v3.4.5 – 2026-12-09
- `tools/Update-NSXSegmentPaths.ps1` 1.1.1: a comma after the last
  `-InputFile` file now gives a clear error instead of *"Input file not
  found: -ChangesFile"*; `docs/31` 4.8 says to put commas only between
  the files (#189).
- `docs/31` 4.6: the *"Duplicate sequence numbers for policies detected"*
  banner after the import, where the duplicates come from (source or a
  policy already on the target), how to find them, *Revise Sequence
  Numbers*, and the `sequence_number` MISMATCH it gives in 4.7.

## v3.4.4 – 2026-12-09
- `docs/31` 4.7: what the comparison writes and how the HTML report
  looks (file names, header and overall status, tiles, summary, review
  list, findings with filters, the detail column), with an example
  screenshot made from the script's own report code and fictitious data.
  Results table with the report's badges and REVIEW; the review list
  takes source group IDs; groups and rules corrected in 4.8 show as an
  expected MISMATCH on their segment paths (#188).

## v3.4.3 – 2026-12-09
- `docs/31` 4.5: a table of which import switch opens which file dialog
  and which file to pick. Rules have no switch of their own
  (`-ImportPolicies` asks for the policies and the rules file); leave
  `-ImportProfiles` out when the export wrote no `NSX_Profiles.csv`,
  because cancelling a dialog stops the run. 4.3: leave out
  `-ProfilesFile` in that case too (#187).

## v3.4.2 – 2026-12-09
- Site: the *On this page* list now behaves like the one on the
  Deployment Planning site: no visible scrollbar, a fade at the bottom
  while there is more below, and the active entry scrolls smoothly into
  view (#186).

## v3.4.1 – 2026-12-09
- Site: the *On this page* list scrolls on its own when it is taller than
  the screen (it was cut off on long pages such as docs/31), and keeps the
  active entry in view while you read (#186).

## v3.4.0 – 2026-12-09
- `docs/31` dummy VMs (*Optional: groups with members before the first
  wave*): when to skip them and when to use them. They are a check; with
  HCX the real VMs bring their own tags (#185).

## v3.3.9 – 2026-12-09
- `docs/31` 4.9 now leads with HCX: with HCX, *Replicate Security Tags*
  in the Mobility Group carries the NSX tags with the VM, and the
  toolkit's tag import is the fallback (or the route without HCX). The
  section says the main import leaves tags out, and the step-4 overview
  row names both routes (#185).

## v3.3.8 – 2026-12-09
- `docs/31` 4.8 *Check and complete segment_map.csv*: the script only
  reads `SourceId` and `TargetId`; a checked `check` row needs no change,
  `Status` is for your own tracking (#184).

## v3.3.7 – 2026-12-09
- `docs/31` 4.8: what to do after the matching snippet was unclear. The
  snippet now also writes `segment_map.csv`, one row per source segment
  with `TargetId` pre-filled and a `Status` (on target / check / choose /
  look up); new subsection *Check and complete segment_map.csv* says per
  status what to do, and the script example uses that file. The matching
  snippet also runs in Windows PowerShell 5.1 (a one-candidate result
  counted as 0 there).
- `tools/Update-NSXSegmentPaths.ps1` 1.1.0: a mapping file saved by Excel
  with `;` as separator is read; a segment already on the target is no
  longer reported as unmapped (#184).

## v3.3.6 – 2026-12-09
- `docs/31` 4.8: the snippets also work as separate `.ps1` files. The
  reference snippet writes `segment_refs.csv` and the matching snippet
  reads it, instead of passing `$refs` in memory (lost between script
  files). Run the reference snippet before the script (its copies would
  be counted twice); the script example keeps the list of changes out of
  the import folder with `-ChangesFile`.

## v3.3.5 – 2026-12-09
- New script `tools/Update-NSXSegmentPaths.ps1` 1.0.0, served at
  `/scripts/Update-NSXSegmentPaths.ps1`: replaces `/segments/<source-id>`
  in an NSX DFW export with the target segment IDs from a mapping file
  (`SourceId,TargetId` or `segment_references.csv`), writes copies and a
  list of changes, warns about segment port paths and unmapped IDs;
  `-DryRun`. Standalone, no NSXMigrationToolkit code.
- `docs/31` 4.8 split into subsections (in *On this page*): why the paths
  last past the cutover, extend first, find the references and the
  target IDs, correct the paths with the script, networks extended
  later.
- `README.md`: version table for `tools/`; `CLAUDE.md`: how `tools/` is
  served (#184).

## v3.3.4 – 2026-12-09
- `docs/31` 4.8: read-only PowerShell 7 snippets to list the segments on
  source and target, collect every segment reference in the import set,
  and match each source segment to the network HCX created
  (`segment_references.csv`, how to read it); segment port paths need a
  hand check; the corrected paths last past the cutover, because the
  unextend keeps the target segment and an NSX ID can't be changed.
- `docs/31` 4.9: the tag import matches on the vCenter instance UUID
  (`ExternalId`), not the VM name; skipped VMs don't change the exit
  code. Seed script: a group that needs two tags on one VM only resolves
  when both land on the same dummy VM (#183).

## v3.3.3 – 2026-12-08
- `CLAUDE.md` *Git remotes*: GitLab URL updated to the moved project
  (`sddc/vcf/vcfupgradeguide`) (#182).

## v3.3.2 – 2026-12-08
- `docs/33` *Shared disks* and `docs/29` *Moves only powered off*: an
  HCX Bulk migration of an Oracle RAC VM can look successful while the
  shared disk loses its multi-writer flag and its data; multi-writer at
  the destination needs Eager Zeroed Thick (KB 395196). `docs/33` adds
  the database-level alternative (new nodes plus Data Guard) (#181).

## v3.3.1 – 2026-12-06
- `docs/34` *3. The IX and the ESX hosts*: how to get a shell on the IX
  (SSH service on HCX Manager, `admin`, `ccli`, `list`, `go <id>`, `ssh`;
  read in the HCX guide for VCF 9.1), which IPs to test (IX management
  interface to the NFC VMkernel and management IP), every host of the
  cluster, and the 902 test made concrete with `nc` (field, 2026-11-25)
  (#180).

## v3.3.0 – 2026-12-06
- `docs/29` and `docs/30`: VITagManager and VIFolderManager have been
  used in a customer migration (field), next to the lab tests: *Tested on
  this route*, the toolkit table, phase 2, *What has been tested*, and
  steps 2 and 5 (#179).

## v3.2.9 – 2026-12-04
- `docs/30` step 5: VIFolderManager 1.9.0 can undo an import
  (`-Mode Revert` from the undo journal; created folders only removed when
  empty) and check the result read-only (`-Mode Compare`, exit code 3 with
  differences); the *Undo* and *Check* paragraphs use them.
- `docs/32` *3. After*: Compare shows which VMs of the wave are not in
  their folder yet.

## v3.2.8 – 2026-12-04
- Side-by-side migration set, three gaps from #130:
  - `docs/29` phase 1: licensing during the overlap (both sides count
    cores while licensed, KB 313548; whether the subscription covers the
    overlap is agreed with Broadcom and written down; one licence
    allocation per VCF Operations instance, KB 452401) and capacity for
    all waves (HA failover capacity, vSAN operations threshold, HCX Bulk
    temporary space); the phase check now includes both.
  - `docs/29` *What doesn't move live*: domain controllers and
    machine-bound VMs move, but never as a *Keep VMs on the source* copy
    (Microsoft: such a copy *"will continue to run under the same identity
    as the source"*; KB 341662); `docs/32` points there from the wizard
    option.
  - `docs/32` *Sizing a wave* and `docs/33` step 1: check the target's
    room per wave (compute after HA, vSAN thresholds, policy overhead).
  - `docs/35` *Retiring the source*: end the licensing overlap as agreed
    (new step 5, checklist line).

## v3.2.7 – 2026-11-27
- `docs/30` and `docs/31`: every vCenter toolkit has a dry run now
  (VIRoleManager 1.8.0, StoragePolicyManager 1.5.0, VDSPortGroupManager
  1.9.0); the role and storage-policy imports and the VDS import and
  delete show the `-DryRun` step first (#178).

## v3.2.6 – 2026-11-27
- `docs/30`: VIRoleManager 1.7.0 and StoragePolicyManager 1.4.0 also start
  without `-vCenterServer` and ask on an untrusted certificate (W38).

## v3.2.5 – 2026-11-27
- `docs/30` (things all toolkits do the same way): VITagManager 1.5.0,
  VIFolderManager 1.8.0 and VDSPortGroupManager 1.8.0
  start without `-vCenterServer` and ask for it (saved logins as numbers),
  and ask whether to go on when the vCenter certificate is not trusted,
  instead of connecting silently; `-SkipCertificateValidation` answers it up
  front, an unattended run without it stops with exit code 2 (#177).
- `docs/31` step 3.3: a segment's id on the target is always its name
  (nsx-segment-migration Import 3.4.0, #26).

## v3.2.4 – 2026-11-27
- `docs/31` step 3 follows nsx-segment-migration Export 2.7.0 / Import
  3.3.0 / Remove 1.9.0 / Common 1.3.0 (nsx-segment-migration #24): exit
  codes now as in the vCenter toolkits (1 = something failed, 2 = a
  prompt needed console input; a failed object gave 2 before), and the
  banner check shows "Common : v1.3.0" (#176).

## v3.2.3 – 2026-11-27
- `docs/31` step 3 follows nsx-segment-migration Import 3.2 (#22): 3.3
  says a Tier-1 in the CSV may be its id or its name (VCF's Tier-1 ids
  are UUIDs); 3.4 explains the new gateway check, which asks per
  gateway that is missing on the target (a target gateway, without a
  gateway, skip, cancel) before anything is written, instead of NSX's
  HTTP 404 after the profiles were written (#175).

## v3.2.2 – 2026-11-27
- `docs/31` step 3 (NSX segments) follows nsx-segment-migration Import
  3.0 and `NSXSM-Common.ps1` 1.1. Step 3.4: when the export comes from
  another NSX Manager, Enter at the transport zone menu shows where the
  segments would land instead of keeping the source zone; type a number,
  or `KEEP` on purpose; the summary names the zone used (new check).
  Step 3.1: an untrusted certificate without `-SkipCertCheck` showed
  "The property 'Response' cannot be found on this object", which looks
  like a login problem; Common 1.1 shows the real error (#174).
- `docs/31` step 3 then follows Export 2.6 / Import 3.1 / Remove 1.8 /
  Common 1.2 (nsx-segment-migration #20): the scripts start without
  parameters and ask for the NSX Manager and the export, ask whether to go
  on when the certificate is not trusted, and save the login as
  `<manager>.cred` next to the scripts, as in the vCenter toolkits.

## v3.2.1 – 2026-11-27
- `docs/31` step 3 (NSX segments) rewritten as steps 3.1 to 3.8 a reader
  can follow, for nsx-segment-migration Export 2.5 / Import 2.9 / Remove
  1.7: preparing the jump host (whole folder, saved login in `creds\`),
  export and menu, the CSV, planning the import runs (one transport zone
  per run; overlay with and without `-Disconnected`, VLAN), dry run,
  import with the meaning of the last line and the exit codes (read them
  with `pwsh -File`), a read-only check on the target, and undo. New
  traps: pressing Enter at the transport zone prompt keeps the source id,
  and NSX's own default transport zones had the same id on both lab NSX
  Managers, so the segments land in the target's default zone instead of
  the one VCF attached the hosts to; Remove's profile list shows every
  custom profile on that NSX Manager. Lab timings for 500 segments (#173).

## v3.2.0 – 2026-11-27
- `docs/31` step 3 (segments): copy the whole nsx-segment-migration folder;
  from Export 2.5 / Import 2.8 / Remove 1.6 the scripts need
  `NSXSM-Common.ps1` next to them (nsx-segment-migration#11).

## v3.1.9 – 2026-11-27
- `docs/31` step 3 (segments): nsx-segment-migration Import 2.7 skips
  segments and profiles that already exist on the target
  (`-UpdateExisting` to overwrite), has exit codes 0 / 1 / 2, and the
  segment menu takes a filter (`/VLAN`, `/T1:<name>`, `/TZ:<name>`)
  (#171).

## v3.1.8 – 2026-11-26
- `docs/30` step 5 and `docs/33` Mobility Group: the placement sheet of
  VIFolderManager (`New-VIFolderPlacementSheet.ps1` 0.1.1) turns the
  target placement list into an offline HTML page for the HCX operator:
  per folder, per VM, and what needs attention (#172).

## v3.1.7 – 2026-11-26
- `docs/30` step 2 (tags): the baseline export now also asks for
  VITagManager 1.4.0 or later (it said 1.0.0, which includes the broken
  1.3.1) (#170).

## v3.1.6 – 2026-11-26
- `docs/29` phase 0: the HCX option for NSX tags is *Replicate Security
  Tags*, as in docs/31 and docs/33 (was "Migrate NSX Tags") (#169).
- `docs/31` 2.2: private VLANs. VDSPortGroupManager 1.7.2 rebuilds PVLAN
  port groups from the settings file and skips one whose private VLAN is
  missing from the target switch's map; compare the maps first (#169).
- `docs/30` folders: VIFolderManager 1.7.0 lets the import pick the export
  file itself (file dialog, typed `.json` path, `-ExportFile`) (#169).

## v3.1.5 – 2026-11-26
- `docs/29`, `docs/31`: Jeroen Buren's NSX DFW toolkit moved to its own
  repository, [NSXMigrationToolkit](https://github.com/jeroenburen/NSXMigrationToolkit)
  (the old `Repository` path is gone). Step 4 of `docs/31` re-checked
  against the reworked scripts (shared `NSX-Common.ps1`, read
  2026-11-26) (#168):
  - 4.2: `Export-NSX-SystemObjects.ps1` needs `-ExportServices` and
    `-ExportGroups` now (both default to `$false`) and has `-LogTarget`.
  - 4.3: `Sanitize-NSX.ps1` takes `-ServiceGroupsFile` (the manual
    service-group check is gone) and `-NSXManager` for the live tag check
    of system-owned groups.
  - 4.5 to 4.10: the import and undo take `-<Type>Csv` instead of the file
    dialog, so no Windows desktop is needed; every script takes
    `-Credential`.
  - 4.7: every `-Compare*` type defaults to `$false`; the command names
    all five.
  - 4.10: the targeted undo picks the same files as the import (no more
    standard names), removes context profiles with `-RemoveProfiles`,
    deletes policies with their rules first, and `-ClearVMTags` removes
    only the CSV's tags. `dfw-undo` and `dfw` diagrams redrawn.

## v3.1.4 – 2026-11-25
- `docs/30` step 2 (tags): VITagManager 1.4.0 reads tag assignments
  through the tagging associations API (`/api/vcenter/tagging/associations`),
  after a field test where the older call took 8 s for one VM; 1.3.1 should
  not be used, it read no tag assignments through the older API (#167).

## v3.1.3 – 2026-11-25
- `docs/30` step 2 (tags): VITagManager 1.3.1 gives every call to the
  tagging API two minutes and then reads the tags per object, after a
  field report of a call that hung on a greenfield vCenter 9.1.1 (#167).

## v3.1.2 – 2026-11-25
- `docs/30` step 1 (roles): VIRoleManager 1.6.0 asks what to do with a
  role that already exists on the target (skip, update all, pick) and can
  add the privileges it misses; `-ExistingRole Skip|Update` answers up
  front. New note: plugin privileges are left out until the plugin is
  registered on the target; import again and update (#166).

## v3.1.1 – 2026-11-24
- VCF 9.1.2 (GA 24 Nov 2026) across the guide (#165), quoted from the
  9.1.2.0 release notes (read 2026-11-24):
  - `docs/20`: the 9.1.2 patch dependencies and the Upgrade All warning,
    ESX 9.1.2.0 in the live-patch table (not live-patchable), VCFDT examples
    on 9.1.2.0, and a new section with the 9.1.2 known issues (parallel
    staging timeout, 5.2.4.0 version display) and the NSX fixes (12% stall,
    Backup Operation Check).
  - `docs/01`: 9.1.2 as the target (VMSA-2026-0011 fixes 9.1.x only in
    9.1.2), and the sources that reach 9.1.2 but not 9.1.1 (SDDC Manager
    5.2.5.0, NSX 4.2.5, VCF Operations 8.18.8, ESX 9.0.2.0200).
  - `docs/13`: status note and the 5.2.x → 9.1.2 known issues in phase 3.
  - `docs/19`: NSX in VVF from 9.1.2 as the vDefend platform (not full
    NSX), vSAN Object Storage GA, Configuration Profiles next to Host
    Profiles.
  - `docs/22`: converge and import with several management/vMotion
    VMkernel adapters, and vCenter on another management VLAN.
  - `docs/23` / `docs/33`: HCX 9.1.2 (DVPG extension without NSX transport
    nodes, eval mode, licence via VCF Operations, the 4.11.6 backup
    passphrase issue, Windows guest customization always changing the SID).
  - `docs/26`: orchestrator log issue fixed in 9.1.2; 8.18.1 → 9.1.2
    *Create Automation Cluster* failure with a slow Microsoft CA.
  - `docs/30` step 7: Content Library template sync through vCenter groups
    in VCF Operations, without ELM.

## v3.1.0 – 2026-11-19
- `docs/28` route B (#163): the second install route for a converted `.pak`
  (Integrations, Repository; content pack page), `_index` filters left out of
  an export, the Java memory error on a small workstation and its fix,
  skipped VMware packs and `-force`, and importing only the extracted fields
  in the Fields Library (community source).

## v3.0.9 – 2026-11-19
- `docs/30` (#161): `-Report` in VIFolderManager 1.6.0 and VITagManager 1.3.0
  writes the VI Export Viewer with the export in it; log lines and a text
  progress line for consoles that show no progress bar.

## v3.0.8 – 2026-11-19
- `docs/30` step 1 (#159): removing an imported custom role on a VCF 9.1.1
  target, with its own `vcf_reserved_<roleId>` permission, is lab-verified
  (one role by hand, 200 by script; nothing came back after 5 minutes,
  and the local `vcf_reserved_<roleId>` group was gone too).
  Replaces the advice to leave such a role in place.

## v3.0.7 – 2026-11-18
- `docs/30` step 5, `docs/29` and `docs/33` (#158): VIFolderManager 1.5.0
  writes, on import with `-Csv`, per VM the destination folder and its ID
  on the target vCenter: run it with `-MoveObjects:$false` before an HCX
  wave and use it for the folder per VM in the Mobility Group.

## v3.0.6 – 2026-11-18
- `docs/30` step 2 (#157): VITagManager 1.2.0 reads tag assignments
  through vCenter's tagging API; the per-object way took about 20 minutes
  for a field export of 2820 objects.

## v3.0.5 – 2026-11-18
- `docs/30` (#156): the shared toolkit notes mention the progress bar of
  VIFolderManager 1.4.0, VITagManager 1.1.0, VIRoleManager 1.5.0 and
  StoragePolicyManager 1.3.0.

## v3.0.4 – 2026-11-18
- `docs/30` step 2 (#155): the baseline export of all tag assignments needs
  VITagManager 1.0.0 or later. Earlier versions stopped the whole export on
  one tag on an object PowerCLI can't load (field report, vCenter 8.0.3:
  `vim.vslm.host.VStorageObjectManager ... has already been deleted`) and
  wrote nothing. Tags on first-class disks and content library items are
  not carried over. Version mentions updated.

## v3.0.3 – 2026-11-18
- `docs/30` (#154): the shared toolkit notes follow VIRoleManager 1.4.0,
  StoragePolicyManager 1.2.0 and VITagManager 0.2.0, which now behave like
  VIFolderManager 1.3.0: pickers with ranges and a name filter, the folder
  prompt with a folder browser, a log per run, red `FAILED` lines and exit
  codes 0/1/2. Step 1 mentions the VCF service roles in the role list and
  `-RoleName` with wildcards. Sources line updated.

## v3.0.2 – 2026-11-18
- `docs/30` step 5 and `docs/29` (#153): VIFolderManager 1.3.0. The
  backup-folder prompt with a folder browser, red `FAILED` lines with a
  failure list and exit code 1 (a missing role or folder is a yellow
  skip), and the per-wave folder import without prompts (`-ExportFile`,
  `-Datacenter`). Sources line updated.

## v3.0.1 – 2026-11-18
- `docs/33` (#152, Paul): new section **Migration Settings, option by
  option**, following the Mobility Group wizard step: Migration Type,
  Service Mesh, the Transfer and Switchover choices (including Defer
  switchover), and every Advanced Option under Virtual Hardware, Guest OS,
  Security and Transfer & Switchover, with what it does, which migration
  types support it and advice. Verbatim from the VCF 9.1 HCX user guide;
  labels as the HCX 9.1 UI shows them, TechDocs names in brackets. The intro
  links the MON explanation in the deployment-planning guide (docs/38 §8.4).
- `docs/29`, `docs/31`, `docs/33`, `docs/34` and the `dfw`, `dfw-hcx` and
  `routes` diagrams (#152): **Replicate Security Tags**, as the UI and the
  TechDocs option table name it (the TechDocs text says "Tag"). Upgrade VM
  Tools and Disable HCX Per-VM EVC also follow the UI now.

## v3.0.0 – 2026-11-18
- `docs/31` 2.4 (#151, Paul): use VDSPortGroupManager 1.6.1 or later for a
  rebuild with uplink mapping; up to 1.6.0 a source port group with VM
  vNIC pool `-1` failed with `invalidVmVnicResourcePoolKey`
  (field-verified on a live import, fixed and lab-tested in 1.6.1).
  Failures are logged in red and listed in the summary (exit code 1).
  Sources list the version.

## v2.9.9 – 2026-11-18
- `docs/31` 2.4 (#150, Paul): VDSPortGroupManager 1.6.0 asks for the backup
  folder when `-BackupDirectory` is left out (Enter for the default, `B`
  for the Windows folder browser, or a path) and shows how many backups
  it holds; no prompt in an unattended run. Sources list the version.

## v2.9.8 – 2026-11-18
- Site (#149, Paul): images in the docs are clickable, like the
  WordPress lightbox. Click (or Enter) opens the image large in an
  overlay; Esc, the close button or a click beside it closes it; arrow
  keys and buttons step through the page's images; a click on the image
  zooms to twice the size with scrolling; a button opens it in a new
  tab. Plain script in `BaseLayout.astro` and CSS in `site.css`, no
  library; hidden in print. Tested in a local preview.

## v2.9.7 – 2026-11-18
- `docs/31` 4.1 (#148, lab test Paul): new point, a DFW licence on the
  target. Without a licence the NSX API refuses DFW policies and rules
  too (403, error 505, *"This feature is not supported with the current
  applied license"*) while groups still go through; lab-verified on NSX
  9.0.2 with no licence applied. Rehearse in a lab in evaluation mode
  or with a licence. The 4.1 check names the licence.

## v2.9.6 – 2026-11-18
- `docs/31` 4.8 (#148, lab test Paul): NSX 9.1.1 refuses a group whose
  member is a path to a segment that doesn't exist (*"The path=[...] is
  invalid"*, error 500012), and a rule that uses that group then fails
  with *"could not be found"*; lab-verified 2026-11-18 with the same
  PATCH as the import. So correcting the path (or a second import
  folder) is required, not optional. Correction: a rule's *applied to*
  can't hold a segment path at all on 9.1.1 (*"Valid values are groups
  or labels pointing to groups"*), so the find and replace is limited to
  `NSX_Groups.csv`. What HCX names the target network is still open.

## v2.9.5 – 2026-11-18
- `docs/31` step 4 (#148, Paul): the DFW together with HCX network
  extension.
  - New subsection **The DFW with HCX-extended networks, phase by
    phase**, with a timeline diagram (`dfw-hcx`): what HCX, the target
    DFW and the source DFW do in phases 1, 3, 4, 5 and 6.
  - 4.8 now gives the order for groups (and *applied to*) with an
    extended segment: extend first where you can, correct the segment
    path in the import files, or keep those groups and their rules in a
    second import folder; expect them as MISMATCH in the comparison.
    What HCX names the target network, and whether the NSX 9 import
    accepts a path to a segment that doesn't exist, wait for a lab test.
  - 4.9: with HCX, Replicate Security Tag is the default and the
    `-ImportTags` run the fallback.
  - Toolkit scripts not covered before: `Export-/Import-NSX-SystemObjects.ps1`
    (tags and descriptions on system-owned services and groups, 4.2 and
    4.6) and `Seed-NSX-DFW-Dummy-VMs.ps1` (dummy VMs that fill tag-based
    groups before the first wave). 4.1 logging and 4.10 undo updated to
    match.

## v2.9.4 – 2026-11-18
- `docs/29`, `docs/31` (#147, Paul): the HCX option that carries NSX tags
  along with a VM is **Replicate Security Tag**, as the HCX user guide
  names it (Additional Migration Settings, quoted in `docs/33`), not
  "Migrate NSX Tags". Fixed in the docs/29 phase 5 list, the docs/31
  "What goes where" table and 4.9, and the `dfw` and `routes` diagrams;
  PNGs re-rendered.

## v2.9.3 – 2026-11-16
- `docs/29`, `docs/30`, `docs/32` (#144, Paul): VITagManager replaces the
  tags and custom attributes toolkit "in development". `docs/30` steps 2
  and 3 now carry the definitions over with it (export, `-Category`, dry
  run, import that never removes; system custom attributes skipped),
  with the PowerCLI way kept as the fallback; `docs/29` phases 2 and 5,
  the toolkit table and the credits name it; `docs/32` exports and
  re-applies the tags of a wave with it (`-VMName` from the wave list).
  Lab-tested from vCenter 8.0.3 and VCF 9.0.2 into 9.1.1, 2026-11-16.
- Review (Paul): VITagManager and VIFolderManager are now **lab-tested**
  instead of "still in test" in `docs/29`, `docs/30` and both diagrams;
  the toolkit table also says that VIRoleManager and StoragePolicyManager
  were tested from vCenter 8.0 U3, and the stale "8.x hasn't been tested"
  line is fixed (7.x still hasn't).
- `docs/29` Toolkits: new **why the toolkits** (a record of the source,
  dry run, safe re-runs, version differences reported, system objects
  left out, per wave, tested on this route) and **getting them** (git
  clone, ZIP with `Unblock-File`, offline jump host); `docs/30` Before
  you start lists VITagManager and links there.
- Diagrams `phases` and `order`: every toolkit chip is now "tested", the
  "Toolkit in development" and "still in test" legend entries are gone,
  PNGs re-rendered.

## v2.9.2 – 2026-11-16
- `docs/33`, `docs/34` (#142, Paul): ESX to IX on 31031 and 32032, as the
  Ports and Protocols listings for HCX 9.1.0 and 9.1.1 give it (read
  2026-11-16). 44046 for RAV comes from KB 319757 only and is now named
  as the KB's wording. The `docs/33` checklist also points to HCX Manager
  to IX on 8123 (bulk migration control), now in docs/38 §3.4 of the
  deployment-planning guide.
- `docs/33`, `docs/34`: IX to ESX 902 on the target side too (KB 432334:
  initial sync hangs, diagnostics clean), the proxy exclusion symptom (KB
  402723) and the VLAN stats check per vmnic (KB 375097) (#142).

## v2.9.1 – 2026-11-16
- `docs/30` (#140, Paul): the three vCenter configuration toolkits are
  lab-tested from a vCenter 8.0 U3 source into 9.1.1 (roles, tag and vSAN
  policies, folders with permissions; no VMs), a 7.x source is not. Step
  1 names the four privileges that 8.0.3 has and 9.1.1 doesn't, and the
  `vcf_reserved_` permission is now sourced (*Managing VCF Roles*: don't
  modify it). Step 4: a policy whose rules are all skipped fails to
  import (StoragePolicyManager #6), so tags come first. Toolkit versions
  in the sources updated.

## v2.9.0 – 2026-11-16
- The rest of the migration-set gaps (#129 items 2 to 5, Paul):
  - Applications split across both sides during the waves: `docs/31`
    4.9 adds the other side's IP addresses to the groups while an
    application runs on both DFWs, and takes them out after its last
    wave; `docs/29` phase 5 points there.
  - What doesn't move live, and what stays out: a new section in
    `docs/29` (infrastructure appliances and VMs a product deploys for
    itself, Kubernetes nodes with CNS-CSI volumes per KB 433258, VMs
    protected by vSphere Replication per KB 421671, shared disks per KB
    442091, the other HCX limits); `docs/32` and `docs/33` special cases
    point there.
  - Templates and content libraries: `docs/30` step 7 (templates move as
    VMs per KB 416264; VM templates in a library only sync between linked
    vCenters per KB 414494). `docs/33` no longer says cold migration
    takes templates.
  - Resource pools, DRS groups and rules: `docs/30` step 6 (cluster
    objects, KB 344959 per-VM settings only; export lines lab-checked
    read-only on 9.1.1; KB 301490 VM groups with a start dependency; KB
    429035 *Modify cluster* on the destination).

## v2.8.0 – 2026-11-16
- Services on the source NSX gateways in the migration set (#129 item 1,
  Paul): NAT, load balancer, DHCP, DNS forwarder, IPsec and L2 VPN, and
  the gateway firewall don't go with the segments or the DFW toolkit.
  `docs/31` has a new step 5: list them per gateway and per subnet (with
  the Tier-1 route advertisement types for NAT IPs, VIPs, the DNS listener
  and VPN endpoints), where each one lands on the target (an NSX Edge
  cluster on the target Tier-1, the HA mode per service, Avi for workload
  load balancing because the NSX load balancer left the VCF entitlement in
  9.0, KB 401492 / KB 439411, vDefend licensing for the gateway firewall,
  DHCP profiles the segment tool doesn't create), and how to build them
  disabled and switch them over at the cutover. `docs/29` question 3 and
  phase 3, and `docs/35` (before the cutover, a new step 5 in the overlay
  cutover, and a check after each network) point there.

## v2.7.3 – 2026-11-16
- `docs/31` step 2.3 (#137, Paul): exporting VDS port groups from a vCenter
  8 source is now lab-tested (VDSPortGroupManager 1.4.0, vCenter 8.0 U3 to
  9.1.1, all four test port groups identical to the source after the
  import, also when rebuilt with mapped uplink names). A vCenter 7 source
  stays untested. The sources list names VDSPortGroupManager 1.4.0.

## v2.7.2 – 2026-11-16
- `docs/31` step 3, overlay subnets that keep their IP addresses without
  HCX (#135, Paul): import them with `Import-NSXSegments.ps1 -Disconnected`
  (nsx-segment-migration 2.3) instead of removing `connectivity_path` from
  the export JSON by hand; the import ends with a table of the gateway to
  connect each segment to at the cutover.

## v2.7.1 – 2026-11-16
- `docs/30` *Before you start* and the `docs/15` prerequisites (#133, Paul):
  link the deployment-planning guide's new page on PowerShell 7 and
  VCF.PowerCLI on a jump host, with and without internet access, and note
  that Microsoft ended support for PowerShell 7.4 and 7.5 on 10-Nov-2026
  (7.6 LTS runs to 14-Nov-2028). `docs/31` and `docs/32` already point to
  `docs/30` for the workstation requirements.

## v2.7.0 – 2026-11-16
- `docs/28` agents (#131, Paul): installing the 9.1 agent is now the
  default route, re-pointing the 8.x agent only the fallback for an OS the
  9.1 agent doesn't support. Route C is *Reinstall or re-point*; Route C
  opens with why (agent authentication needs 9.1, the 8.x agent trusts the
  old certificate, 8.x against Log Management and auto-update to 9.1 are
  not documented); step 2 is now *Linux: install the 9.1 agent, re-point
  only as a fallback*; order of work, gotchas and the route diagram follow.
  `docs/11`, the nav blurb and `README.md` say the same. Sources re-read
  on 2026-11-16; added KB 402647 (8.18.x Windows agent *"backwards
  compatible"* with 9.0.x only, no automatic trust) and KB 433089 (vCenter
  9.1 ships its own agent and deletes a self-installed one on upgrade).

## v2.6.9 – 2026-11-13
- `docs/35` case A (#127, Paul): an L2 stretch between the sites that is
  the data centers' standard design (DCI, EVPN/VXLAN fabric, anycast
  gateway) needs no gateway move and no routing change; the stretch stays,
  only the source hosts leave the VLAN. HCX Network Extension isn't needed
  for such a VLAN, and extending it anyway risks a loop (*"does not detect
  or mitigate loops"*). A design check on where the gateway physically is
  and the traffic path. Case B step 6, the closing checklist and the
  `vlan-cutover` diagram now remove the stretch only when it was built for
  the migration. `docs/29` question 2 and `docs/31` *Kept, without HCX*
  mention the standard stretch.

## v2.6.8 – 2026-11-13
- **New `docs/35`: Cutting over and cleaning up** (#124), the last page of
  the set in #105. Phase 6 in order: per network (what else still uses it:
  physical servers, appliances, DHCP/DNS/NTP, per the unextend warning;
  firewall groups; a window with the network team), moving the gateway
  with HCX (what MON changes, KB 321599 defaults per migration type;
  Unextend with *Connect cloud network to cloud edge gateway*, *Block reuse
  of subnet CIDR*, the sequence so the subnet is never routed from both
  sides; Force Unextend, KB 448117, NSX Federation) or without HCX, the
  checks after each network, repointing what still points at the source
  (and watching the source for logins before switching it off), removing
  HCX in Broadcom's order (KB 317510; KB 314195 and 314206 when stuck), and
  retiring the source (archive, a quiet period powered off, backups,
  decommission, hosts to the target via DP docs/40). Phase diagram in
  `docs/images/cutover/`. docs/29, 32 and 33 link it; the site's empty
  *Coming* section is hidden now that every phase has a page.
- Same release, after review (#125, Paul): **NSX overlay networks.**
  docs/35 gets *Networks on NSX overlay*: the advertisement chain in both
  NSX environments (segment connectivity, Tier-1 Route Advertisement,
  Tier-0 Route Redistribution into BGP), one gateway on the old side during
  the waves (HCX keeps the target interface disconnected; without HCX the
  target segment has Connectivity None), the choice per subnet without HCX
  (one window per subnet, or an NSX Edge bridge on a shared VLAN, flagged as
  a design to prove in phase 4), and the cutover in one window: disconnect
  on the old NSX, check on the old Tier-0 Edges (`get route`, `get bgp
  neighbor ... advertised-routes`, KB 339392), connect on the new NSX,
  check its advertisement, the physical network's prefix filters, DHCP
  leases. docs/31 step 3: overlay subnets that keep their IPs without HCX
  are imported with Connectivity None (remove `connectivity_path` from the
  export, Enter at the prompt), and the import text now matches the
  script. docs/29 question 2 and docs/31 *Kept, without HCX* say that
  overlay segments can't be trunked like VLANs.
- Same release, after review (Paul): **physical VLAN gateways** and
  pictures. docs/35 gets *Where the gateway is, before and after* (four
  cases: gateway stays, moves to a router at the target site, moves into
  NSX, NSX to NSX) and *Networks on physical VLANs* with case A (no move,
  only clean-up), case B (target gateway prepared shut, route withdrawn and
  announced, route filters, the ARP cache and the new gateway's MAC, remove
  the stretch) and case C (into NSX), plus the HCX note that *Connect cloud
  network* doesn't apply to a DVPG or NSX VLAN target. Two new diagrams:
  `vlan-cutover` and `overlay-cutover` in `docs/images/cutover/`.
- Cross-links for the set (#105): `docs/22` points to the side-by-side
  route as the opposite of Converge and Import; `docs/23` points to
  docs/33 and docs/35 for using HCX in a migration.

## v2.6.7 – 2026-11-13
- **New `docs/34`: Proving the path** (#122). Phase 4 gets its own page
  instead of a short section in docs/29: what "proven" means (five
  conditions), choosing test VMs (wave 0, one per way of migrating, the
  special cases in scope), network tests without HCX with a command per
  flow (vCenter 443 both ways incl. IPv6, DNS A and PTR, certificate trust,
  NFC 902, vMotion with `vmkping` at full MTU and the vMotion stack
  gateway, provisioning network, NTP, layer 2 per VLAN, the Import VMs
  wizard as a test) and with HCX (data plane diagnostics, Transport
  Analytics and the underlay minimums, the IX-ESX flows 31031/44046, 443,
  902, layer 2 over the extension), the test VM there and back per route
  (Move-Wave.ps1 dry run, apply and re-run; a Mobility Group of one with a
  switchover schedule; reverse migration; the way back after a power cycle
  on newer CPUs), the checks after each move, measuring for the waves,
  what to do when a test fails, an evidence sheet, and a phase diagram
  (`docs/images/prove-the-path/`). docs/29, 32 and 33 point to it. vSphere
  9.1 and HCX 9.1 TechDocs and KBs, read 2026-11-13.

## v2.6.6 – 2026-11-13
- **New `docs/33`: Migrating with HCX** (#121, fifth page of the set in
  #105). Phase 5 with HCX Mobility Groups, the counterpart of docs/32;
  building HCX (deploy, site pair, service mesh, network extension,
  firewall) stays in VCF9-DeploymentPlanning docs/38 and is linked, not
  repeated. Before the first wave (HCX health, extended vs. mapped
  networks, the IX-to-ESX flows that later show up as errors: 31031/44046,
  443, 902), a migration type per VM (Bulk, RAV, HCX vMotion, Cold) with
  each type's limits, what HCX carries over (vCenter tags, custom
  attributes, NSX security tags, folder, MAC) and the options to leave off
  until sign-off, a runbook per wave (Mobility Group, schedules, sync and
  switchover, the switchover window), HCX 9.1 migration waves (CSV or
  VCF Operations for networks), outside vCenter (CBT deactivated, RAV's two
  folders), special cases per type, moving a VM back (the Bulk original in
  *Migrated VMs*, reverse needs 902), troubleshooting with eight common
  errors and KBs, and a wave diagram (`docs/images/with-hcx/`). HCX 9.1
  user guide (updated 2026-11-12) and KBs, read 2026-11-13. docs/29 and
  docs/32 link it; the site's planned card is replaced by the page.

## v2.6.5 – 2026-11-13
- **New `docs/32`: Migrating without HCX** (#119, fourth page of the set
  in #105). Phase 5 with Advanced Cross vCenter vMotion: before the first
  wave (ports, broadcast domain, VDS versions, privileges), which way to
  start a migration (Import VMs, Export, PowerCLI `Move-VM`) with the
  version rule for each, sizing a wave on vCenter's simultaneous-migration
  limits (two per host, eight per datastore), a five-step runbook per wave
  (before, migrate, after, check, sign off) with the tag export and
  re-apply, special cases (encrypted VMs need the API and a shared key
  provider, VDS versions, EVC, RDMs, powered-off batches, MAC addresses),
  moving a VM back, and a wave diagram (`docs/images/without-hcx/`).
  vSphere 9.1 TechDocs, KBs 344959 / 318582 and the PowerCLI help, read
  2026-11-13. The HCX route stays in VCF9-DeploymentPlanning docs/38.
- Same release, after review: **the wave script** (`Move-Wave.ps1` in the
  page, driven by a wave CSV: checks every row, dry run by default, tag
  export, `Move-VM -RunAsync`, waits per task, logs Success/Error/Skipped,
  re-applies tags, skips VMs already on the target so a wave can be re-run;
  parses on PS 7 and 5.1, not lab-tested yet), **Outside vCenter, per
  wave** (vSphere Replication must be stopped, KB 421671; backup,
  monitoring and performance history, automation reconciliation KB 402027,
  vApp membership, affinity rules, tasks and events, CMDB), and
  **Troubleshooting** (a failed migration reverts the VM; nine common
  errors with cause, fix and KB: 414748, 458498, 433237, 393932, 395832,
  425574, 429035, 318582, 381543, 394848). *Before the first wave* gains
  the Modify cluster and target-VDS permissions, DNS and certificate trust.
  Use-at-your-own-risk note for the script and the PowerCLI examples, as
  in docs/29 and docs/30.

## v2.6.4 – 2026-11-13
- **`docs/31` step 2: different uplink names are mapped, not rebuilt by
  hand** (#117). VDSPortGroupManager 1.2.0 writes a settings file with the
  complete port group configuration next to each zip, checks uplink names
  before importing, and rebuilds the port group with `-UplinkMap` when the
  target switch's names differ; a zip from a newer vCenter that won't
  restore on an older one falls back to the settings file. 2.1, 2.2
  (write down the uplink map, LACP), 2.3 (settings file), 2.4 (import with
  the map, what the rebuild carries, lab results) updated; `docs/29`
  toolkit table too.

## v2.6.3 – 2026-11-13
- **`docs/31`: networks that HCX extends** (#113). Per the VCF 9.0 HCX user
  guide, *"When you extend a network, a corresponding network is created
  at the destination site"*: these networks skip nsx-segment-migration.
  New subsection with what HCX asks per target type (NSX VLAN, overlay with
  Destination First Hop Router, VPC subnet), why not to pre-create the
  segment (HCX blocks the same subnet on the same Tier-1 by default), MON,
  and a check in step 4 for segment-based DFW groups after the extension.
  Diagram and closing checklist updated.
- **`docs/31` step 4 (NSX DFW) as a step-by-step walkthrough** (#115):
  why it's usually the hardest step (rehearse against an empty target,
  involve the rule owners, plan time), then 4.1 prepare, 4.2 export (file
  per object type), 4.3 sanitize (what gets renamed, tags kept when a
  group condition uses them, service groups to check by hand), 4.4 review,
  4.5 dry run, 4.6 import (conflict actions), 4.7 compare (results table,
  review list, HTML report as sign-off), 4.8 groups on HCX-extended
  networks, 4.9 VM tags per wave, 4.10 undo. From Jeroen Buren's posts and
  the script help, read 2026-11-13. With its own diagram of the pipeline
  (`docs/images/networks-firewall/dfw.png`): what is read-only, what
  changes the target, the rehearsal loop, and what comes later.
- **`docs/31` 4.10 undo made visual and corrected** (#115): a diagram of
  the import and undo order and the two ways back
  (`docs/images/networks-firewall/dfw-undo.png`). From the script code:
  the targeted undo reads the CSVs by their standard names and deletes by
  ID, so 4.4 now saves the reviewed, sanitized files as an import folder
  under those names, used by the import (4.5, 4.9) and the undo; the
  targeted undo doesn't remove context profiles; the full wipe is for an
  empty target only.
- **`docs/31` step 2 (VDS port groups) as a walkthrough** (#116): 2.1
  where the port groups land (the VCF-built switch, a migration switch at
  the source's VDS version, or not a VDS), 2.2 comparing uplink names, VDS
  version and MTU on both vCenters, 2.3 export, 2.4 import (existing or new
  switch, unique names), 2.5 hosts and uplinks on a new switch, 2.6
  standard switch port groups, 2.7 undo. From the VDSPortGroupManager
  README and code and PowerCLI 9.1.1 help.

## v2.6.2 – 2026-11-13
- **New `docs/31`: Carrying over the networks and the firewall** (#110,
  third page of the set in #105). Phase 3 of the side-by-side migration
  step by step: a network mapping table built from the networks VMs
  actually use, VDS port groups with VDSPortGroupManager (uplink names,
  unique names per datacenter, NSX-backed port groups skipped), NSX
  segments and profiles with nsx-segment-migration (transport zone,
  overlay gateway and subnet), networks HCX extends (one gateway per
  subnet), and the NSX DFW with Jeroen Buren's toolkit (export, sanitize,
  review, import, compare; Windows desktop needed; no Gateway Firewall;
  DFW also on VDS port groups, vDefend TechDocs and KB 393650). Undo and a
  check per step, closing checklist, overview diagram
  (`docs/images/networks-firewall/`). `docs/29` and `docs/30` link it.
- **Site: the side-by-side migration set grouped** (#111). A third card on
  the start page (*Upgrade in place, or build new and migrate?*), a
  `/migrate/` landing page with the set in phase order and the planned
  pages marked as coming, an own dropdown in the top navigation and an own
  sidebar group, a breadcrumb back to `/migrate/`, and pointers from the
  `/vcf/` and `/vvf/` pages. The docs left the Planning & licensing band.

## v2.6.1 – 2026-11-13
- **New `docs/30`: Carrying over the vCenter configuration** (#107, second
  page of the set in #105). Phase 2 of the side-by-side migration step by
  step: roles with VIRoleManager (skipped privileges, no privileges added
  that newer vSphere introduced, `vcf_reserved_*` on 9.1.1), tag categories
  and tags with PowerCLI until the tags toolkit is there (assignments
  exported as a baseline and re-applied per wave, per Jim Millard), custom
  attributes, storage policies with StoragePolicyManager (skipped rules
  weaken a policy silently), folders and folder permissions with
  VIFolderManager (dry run first, hidden root folders), and the other
  permissions via docs/06. Per step the toolkit link, undo and re-run
  behaviour, a check, and a closing checklist. Workstation needs
  PowerShell 7.4+ (KB 409981: VCF PowerCLI 9.x tag cmdlets fail on 5.1).
  Toolkit authorship and the use-at-your-own-risk disclaimer up front.
  With an overview diagram of what goes in phase 2 and what per wave
  (`docs/images/vcenter-config/`). Custom attributes join the tags
  toolkit in development (docs/29 updated to match).
  `docs/29` links it.

## v2.6.0 – 2026-11-13
- **New `docs/29`: Side-by-side migration** (#106, first page of the set
  in #105). The route for building a new VCF or VVF 9 environment next to
  the old one instead of upgrading in place: what a VM doesn't take with
  it on a cross vCenter migration (tags, custom attributes, permissions,
  folders, possibly storage policies; KB 344959; tag assignments don't
  follow the VM even when the tags exist, per Jim Millard), five questions that
  decide the route (HCX and its licensing, KB 440126; keeping IP
  addresses; NSX; VDS versions, KB 318582 incl. its 7.0.3 contradiction
  and William Lam's two options; identity across SSO domains), seven
  phases each closed by a check, and the PowerShell toolkits per phase,
  who made them and a use-at-your-own-risk disclaimer
  (VIFolderManager still in test, the tags toolkit in development, and
  Jeroen Buren's NSX DFW migration toolkit for the distributed firewall). With
  a phase diagram (`docs/images/side-by-side-migration/`). Linked from
  `docs/01`. TechDocs vSphere 9.1, KBs and the VCF HCX 9.1 blog, read
  2026-11-13. Jeroen Buren's configmgr.nl posts (parts 1 to 3) read the
  same day.

## v2.5.1 – 2026-11-12
- **`docs/28`: new section *Route C: the agents*** (#104). Sort the Log
  Insight agents by platform first: the 9.1 agent supports only RHEL 9/10,
  SLES 15 SP7/16, Ubuntu 22.04/24.04/26.04, Debian 12/13 and Photon 4.0+;
  Windows has no native agent and moves to Fluent Bit (Server 2022/2025,
  event logs only, 9543 to the VIP); older OS versions aren't documented.
  Re-pointing `liagent.ini` and the certificate-trust trap (KB 386897),
  embedded agents on VCF components, agent groups and auto-update in Log
  Management, and why agent authentication can only be enforced at the
  very end. TechDocs VCF 9.1 and KBs 371900 / 386897, read 2026-11-12.

## v2.5.0 – 2026-11-12
- **New `docs/28`: Log Insight to Log Management 9.1** (#103). Part by part
  from Aria Operations for Logs 8.x: the configuration import at deploy
  (forwarders copied but inactive, the 90-day link to the old cluster that
  can only be made during the deploy), the content pack to management pack
  converter for alerts, dashboards and third-party packs (steps, Java
  builds, unsigned PAK setting), re-pointing agents, sources and upstream
  forwarders, Logs Data Transfer (SSH 22, at most 90 days) and legacy
  archive import (NFS only), and the parts Broadcom doesn't document for
  an import (users and roles, data sets, partitions, archiving,
  notifications). With a route diagram (`docs/images/log-insight-migration/`).
  TechDocs VCF 9.1, read 2026-11-12.
- **`docs/11` corrected:** from 8.x there's no in-place upgrade, but the
  deploy wizard does import an 8.x configuration; the doc said to migrate
  it by hand. Links to docs/28. `docs/13` links docs/28 too.

## v2.4.1 – 2026-11-11
- **`docs/21`: Windows needs the WebView2 Runtime** (#101). Field-verified:
  the Windows binary errors at start on an admin host without it. New
  subsection with the registry check and, for air-gapped admin hosts, the
  Evergreen Standalone Installer (elevated, `/silent /install`), plus the
  no-updates-offline and change-process caveats. Microsoft Learn *WebView2
  distribution*, read 2026-11-11.

## v2.4.0 – 2026-11-02
- **New `docs/27`: Application Virtual Networks after an upgrade from VCF
  5.x** (#100). Keep or migrate: KB 443842 says no migration is required;
  the 9.1 design library's *Dedicated VLAN and NSX (Stretched) Overlay
  Segment* models are the AVN layout carried forward (the overlay page
  still has `logical-application-virtual-network-design` in its URL).
  Component placement table (VCF Automation stays on the existing network,
  Log Management on the Management Services network per KB 441062),
  Management Services network choice before Phase 3, recommendation, open
  items. **VCF only.** Pointer added to `docs/13` Phase 3. Read
  2026-11-02; not run on a build in this repo.

## v2.3.2 – 2026-11-02
- **`docs/26`: 5-IP rule confirmed for 9.1.1** (#99). TechDocs applies it to
  "9.1.0.400 and later", so the caveat is gone and no /29 is needed. The
  services runtime FQDN resolves to a sixth IP outside the 5.

## v2.3.1 – 2026-11-02
- **Open items answered in `docs/03`, `docs/26` and `docs/02`** (#98).
  `docs/03`: the VIDM to Identity Broker migration script is documented
  (new *Scripted migration* section: VIDM 3.3.7 source, instance-type
  target, one tenant per export, no NSX Global Manager, IdP config and
  OAuth clients by hand). An upgrade from 5.2 deploys Identity Broker only
  in the first VCF instance, as the instance type; embedded applies to
  9.0.x sources only. `docs/26`: KB 441811 (certificate chain leads to a
  silent greenfield deploy), KB 443720 still not fixed, per-tenant
  comparison as acceptance test, `vracli vro authentication` check after
  the upgrade (untested). `docs/02`: new section on VCF Fleet Disaster
  Recovery of the fleet components onto a different VLAN (DNS plus
  KB 443506, same size profile). Read from TechDocs 2026-11-02; not run on
  a build in this repo.

## v2.3.0 – 2026-10-30
- **New `docs/26`: Aria Automation 8.18.x to VCF Automation 9.1.1, with an
  external Orchestrator** (#97). Expands Phase 4 of `docs/13`. Covers the
  import into VCF Operations and the blue-green upgrade, the prerequisites
  and blockers (5 IPs or a /29, runtime FQDN, FIPS and truststore, binaries,
  Migration Service Engine order), tenants mapped to VM Apps organizations,
  and the separate Orchestrator upgrade after Automation (ISO procedure,
  version match, known issues). **VCF only**: the VVF order has no
  Automation step. Four questions Broadcom does not answer are listed as
  open items. Sourced from TechDocs, the 9.1.1.0 release notes and KBs
  ([440630](https://knowledge.broadcom.com/external/article/440630),
  [443720](https://knowledge.broadcom.com/external/article/443720),
  [455559](https://knowledge.broadcom.com/external/article/455559)),
  read 2026-10-30. Not run on a build in this repo.

## v2.2.5 – 2026-10-16
- **`docs/20`: a License Server patch replaces its self-signed
  certificate** (#96). Field-reported: after patching VCF Operations, the
  Cloud Proxies and the License Server from 9.1.1 GA to the 9.1.1.0100
  Express Patch, the License Server had a new self-signed certificate.
  vCenters with a manually imported trusted root needed it re-imported. A
  new *Known gotchas for 9.1.1 Express Patches* section covers this and
  links to the planning repo's workaround.

## v2.2.4 – 2026-10-16
- **`docs/05` + `docs/16`: "license server SSL certificates are not
  trusted" is a catch-all** (#96). VCF Operations pushes the License
  Server's certificate into vCenter's trusted roots with the vCenter
  account (KB 443480), and vCenter then talks to the License Server
  itself. Missing privileges, the vCenter proxy or a push that didn't land
  all show the same message. Both docs now point to the planning repo's
  new [License Server certificate trust](https://vcf-planning.hollebollevsan.nl/docs/26-vcf-operations-vvf-vcenter/#license-server-certificate-trust--how-it-works-and-a-manual-workaround)
  section. It has the flow, KB 424533's checklist and a field-reported
  manual trusted-root import workaround.

## v2.2.3 – 2026-10-16
- **`docs/01`: why 9.1.1, and which sources reach it** (#95). Prompted by
  Broadcom's [VCF blog of 2026-10-13](https://blogs.vmware.com/cloud-foundation/2026/10/13/customer-favorite-capabilities-accelerating-your-path-to-vcf-9-1-1/), read word for word.
  - **Support dates:** vSphere 8.0 and VCF 5.x reach End of General Support
    on 2027-10-11. VCF 9.0 ends earlier, on 2027-09-17, and 9.1.1 runs to
    August 2028.
  - **Upgrade Planner:** now covers 9.1.1, shows safe stopping points and
    exports to Jira and ServiceNow.
  - **Upgrade paths:** the back-in-time note now has a table re-checked in
    the Upgrade Path tool on 2026-10-16 (vCenter, ESX, SDDC Manager, NSX,
    VCF Operations, Operations for Networks).
  - **Corrections to the 2026-09-04 / 09-15 checks:** SDDC Manager 5.2.3.0
    and Operations for Networks 6.14.1 now reach every 9.1.0.x build, and
    6.14.3 now has a 9.1.1 path.
  - **New:** VCF Operations 8.18.5 has no 9.1.1 path. Go through 9.1.0.x
    (or 9.0.2) first.
  - The blog's "VCF 9.0.2 EP2" is matched to build 9.0.2.0100. That mapping
    isn't confirmed, so the doc says to match on build numbers.
- **`docs/04`: what the KB 455842 shrink is worth.** The blog's 9.1.0 → 9.1.1
  footprint figures (about 40 % less per profile) are added, plus the new
  Small HA profile that exists only from 9.1.1.

## v2.2.2 – 2026-10-15
- **`docs/04`: the Assignable: No core-count snippet is lab-verified**
  (#94). Ran against the holodeck lab (9.0.2, connected hosts). 12-core
  CPUs counted as 16 and a 24-core CPU as 24, so the 16-core-per-CPU
  minimum works. Untested becomes Lab-verified for connected hosts. A
  new warning says a host with no CPU data counts as 0 and lowers the
  sum. Disconnected and maintenance-mode hosts and a vSAN witness stay
  open questions. VCF Operations' vCenter detail panel in the same lab
  showed *No (72 unlicensed cores)*, matching the snippet's total. The
  note now points to that panel as a way to read the requirement
  before any license is assigned, with a redacted lab screenshot.

## v2.2.1 – 2026-10-15
- **`docs/04` + `docs/13`: how to take the Supervisor backup** (#93). The
  #92 field note asked for a Supervisor backup without saying how. Step 3
  now explains that it is the **Supervisors Control Plane** option in the
  vCenter (VAMI) backup schedule, supported from vSphere 8 U3, and to
  confirm a successful run. The recovery paragraph notes that the
  Supervisor restore is a separate vSphere Client workflow that needs a
  backup with a matching Kubernetes version. `docs/13`'s Backups
  prerequisite gets a Supervisor line. The full method lives in the
  planning repo's new
  [Supervisor control-plane backup and restore](https://vcf-planning.hollebollevsan.nl/docs/10-supervisor-enablement/#supervisor-control-plane-backup-and-restore)
  section (pauldiee/VCF9-DeploymentPlanning#403), linked rather than
  copied.

## v2.2.0 – 2026-10-15
- **`docs/04`: a past vLCM database reset deletes Supervisor VMs on the
  9.1.x upgrade** (#92). New subsection under vSphere Supervisor, based on
  Broadcom's 2026-10-09 critical advisory. If the vLCM/VUM database was
  reset ([KB 316581](https://knowledge.broadcom.com/external/article/316581))
  on vCenter 8.0 U3 or 9.0.x, the upgrade to 9.1.0 / 9.1.1 deletes the
  Supervisor Control Plane VMs and Foundation Load Balancers. It covers
  the pre-upgrade check (VDT `[FAIL] VUM SCHEMA CHECK`, or the checker in
  [KB 455737](https://knowledge.broadcom.com/external/article/455737)),
  the fix, and the revert-and-restore recovery
  ([KB 457944](https://knowledge.broadcom.com/external/article/457944)).
  The depot-token note now warns against the reset. From the advisory and
  KBs only, not field-verified; the SQL steps are flagged Untested.

## v2.1.9 – 2026-10-14
- **`docs/24`: links to the Ops & Logs Sizer** (#91). The companion repo's
  new [sizer](https://vcf-planning.hollebollevsan.nl/tools/ops-logs-sizing/)
  and its [guide](https://vcf-planning.hollebollevsan.nl/docs/30-ops-logs-sizing/)
  (pauldiee/VCF9-DeploymentPlanning#394) recommend a VCF Operations size
  and node count, Cloud Proxies, Log Management replicas and a Real-Time
  Metrics size. docs/24 now links them from "Where 9.1 sizing lives",
  "Does the current size still fit?" and Sources, rather than repeating
  the tables.

## v2.1.9 – 2026-10-14
- **`docs/04`: Assignable: No on vCenter is a capacity shortfall** (#90).
  Corrects the #87 field note. Hovering over the No shows the reason:
  the license needs at least the vCenter's full core requirement as
  allocated capacity (every managed host, ESX 8 included, at least
  16 cores per CPU), even with 0 cores used. Adds a PowerCLI one-liner
  (untested) to work out the requirement, and the ways to close the gap
  (portal allocation, removing hosts from scope, true-up). The ESX 9 host
  link is now noted as unconfirmed. Section renamed. Links in `docs/07`,
  `docs/14` and `docs/25` are updated.

## v2.1.8 – 2026-10-14
- **`docs/20`: which ESX 9 patches are live-patchable** (#89). New
  section with a per-release table for 9.0.x and 9.1.x, using each
  release note's "Live Patchable" row. Yes: 9.0.0.0100, 9.0.2.0100,
  9.1.0.0100 and 9.1.1.0100. Reboot: 9.0.2.0, 9.1.0.0200 and 9.1.1.0.
  9.0.1.0 is unconfirmed (its release note returns 404). It also covers
  the vLCM prerequisites
  ([KB 419942](https://knowledge.broadcom.com/external/article/419942/prerequisites-for-enabling-vsphere-lifec.html):
  DPU hosts are excluded, TPM is supported from 9.1), the VMkernel
  module blocker
  ([KB 428958](https://knowledge.broadcom.com/external/article/428958/vmkernel-live-patch-is-incompatible-beca.html))
  and the vSAN compute precheck failure going to 9.1.0.0100
  ([KB 442180](https://knowledge.broadcom.com/external/article?articleNumber=442180)).
  All of it comes from TechDocs and the KBs; none is field-verified yet.

## v2.1.7 – 2026-10-13
- **`docs/04`: what actually resolved "Cannot find vSphere HA master
  agent"** (#88). In the field case the HA election started and finished
  on each cluster as soon as its vLCM image tasks completed or timed
  out; powering on a disconnected host wasn't needed. The note now leads
  with waiting for the image tasks, and the checklist only applies to a
  cluster still stuck after they're done.

## v2.1.6 – 2026-10-13
- **A 9.x license won't assign to vCenter until it has an ESX 9 host**
  (#87). Field-observed: with every host still on ESX 8, assigning the
  upgraded vCenter its 9.x license from VCF Operations fails with *"No
  licenses are assignable. Check the Assignable column below to view
  details."* on Licenses & Registration → Assign Primary License. New
  `docs/04` section on what that means for the order of work (vCenter
  stays in 90-day evaluation until the host phase starts; mixed clusters
  count against 9.x capacity per KB 441187 / 445407). Pointers in
  `docs/07`'s post-upgrade licensing item, `docs/14` step 3 and
  `docs/25`'s evaluation-mode callout.

## v2.1.5 – 2026-10-13
- **`docs/04`: "Cannot find vSphere HA master agent" after the vCenter
  upgrade** (#86). Field-observed on several clusters after a vCenter 9
  upgrade; some cleared by themselves, the lingering ones had hosts in
  maintenance mode and disconnected hosts. New section: wait about two
  hours for ImageService depot validation on vLCM clusters (KB 374242),
  then check disconnected hosts (KB 449121), maintenance-mode hosts,
  pending reboots (KB 444836), reconfigure HA, and the image-version
  mismatch fix (KB 445940).

## v2.1.4 – 2026-10-13
- **`docs/05`: the VCF Operations credentials tip, for VVF readers too**
  (#85). The Credentials button on Administration → Integrations, the
  owner-only viewing rule, and the advice to register integrations as
  the local `admin` account were only in `docs/13` (VCF only). Now also
  under "Registering vCenter as a data source" in `docs/05`.

## v2.1.3 – 2026-10-13
- **`docs/13` Phase 1: where VCF Operations keeps stored credentials**
  (#84). Field-observed: there's no Credentials menu entry; they're
  behind a **Credentials** button on Administration → Integrations, and
  a credential can only be viewed by the user that owns it. Added
  advice to always create integrations and credentials as the local
  `admin` account, so no credential ends up owned by a personal
  account.

## v2.1.2 – 2026-10-13
- **Host profiles below 8.0 block the vCenter 9 upgrade** (#83).
  Field-observed: the pre-upgrade check errors with *"Source vCenter
  Server has unsupported version of host profiles"*. New `docs/04`
  section covering why (a profile's version is that of the host it was
  extracted from), the two fixes (re-extract from an 8.0 host, or delete
  unused profiles; the field case deleted them, as none were in use), and a PowerCLI one-liner to list profile versions
  ahead of the window (marked Untested). Sources: KB 318864 (legacy KB
  52932, the one the error cites) and KB 439270. Pointers added to the
  prerequisites in `docs/07`, `docs/13` and `docs/14`.

## v2.1.1 – 2026-10-13
- **`docs/16`: a working proxy exclusion doesn't make `localhost:1082`
  disappear from curl** (#82). The License Server callout said it would,
  which contradicts how the 9.x local proxy service works. Field-observed:
  with the License Server excluded, curl still shows the `CONNECT` and a
  `200`, which is the local proxy opening a tunnel, not proof of either
  path. Replaced with checks that do tell direct from proxied: the
  certificate issuer in the same output, the `--noproxy '*'` comparison,
  and the local proxy's access log (marked Untested).

## v2.1.0 – 2026-10-13
- **Custom `/etc/hosts` entries do carry over in a vCenter 8 → 9
  upgrade** (#80). Field-verified on 8.0.x → 9.1.1 with the manual GUI
  installer: entries added on the source before the upgrade were on the
  new appliance after Stage 2. This overturns the unverified v1.8.1 note
  (#48) in `docs/04` that expected them to be lost; the
  between-stages workaround is dropped. DNS stays the preferred fix, and
  `docs/07`'s post-upgrade side-effects bullet is updated to match.

## v2.0.9 – 2026-10-09
- **Cisco ACI VMM: Broadcom KB 450715 folded in** (#79). The ACI note
  in `docs/04` moves out of "Open items" into its own section, **Cisco
  ACI VMM integration**. The KB answers the open question behind Cisco's
  "VCF 9.0 does not support the SDDC manager" remark: SDDC Manager may
  not work with ACI VMM 6.2(2). The KB's advice is to do host and
  cluster operations in vCenter, or to run SDDC Manager and ACI VMM on
  separate VDSes. The KB also says Cisco does **not** support VCF 9.1
  with ACI VMM yet, which applies to standalone VVF 9.1 as well. New pointers: a prerequisites row in `docs/13` and a
  target-build note in `docs/14`.

## v2.0.8 – 2026-10-08
- **`docs/20`: the 9.1.1 UI's "VCF Operations patches on its own" banner**
  (#78). The VCF Management → Upgrade tab shows a banner stating that VCF
  Operations must be patched independently from the other management
  components, and that you must wait for it to complete before
  continuing. Quoted next to the matching TechDocs rule in Step 2
  (Lab-verified 2026-10-06, 9.1.1), with the screenshot in the Step 3
  UI walkthrough.

## v2.0.7 – 2026-10-08
- **`docs/19` (VVF vs VCF) rewritten around real comparison tables**
  (#77). It was bullet lists only and never mentioned Log Management.
  Re-read row by row from the whitepaper's revision dated Sep 30, 2026,
  now:
  - an at-a-glance component table;
  - **Log Management**: fully included in VVF, every log row ticked;
  - the complete VCF Operations list, split into "in VVF" and "VCF only"
    (incl. what needs the Advanced Cyber Compliance add-on);
  - only the differing rows for compute/storage, networking (incl. the
    three separate load-balancing rows) and VKS;
  - the add-on matrix, the upgrade paths from older SKUs, and the
    footnotes the tables cite;
  - VCF Edge is noted once: its column matches VCF on every row.

  **Correction:** the old text said VVF's row for SSO via the VCF
  Operations interface was "N/A". The N/A is on the VCF row for SSO
  via the *vSphere* interface; VVF simply has no tick for the VCF
  Operations interface.

## v2.0.6 – 2026-10-08
- **Site nav: the overloaded Reference band is split up** (#76).
  Reference held 10 guides mixing planning, Day-2 and troubleshooting
  material. The Guides menu now has six bands, two even rows in the
  three-column mega-menu:
  - **Planning & licensing** – `docs/19`, `22`, `24`, `25`;
  - **Pre-upgrade prep** – gains `docs/16` (vCenter proxy, i.e. depot
    access);
  - **Phase guides** – unchanged;
  - **Post-upgrade & Day 2** – `docs/03` plus `20` (patching a 9.1 fleet)
    and `18` (ProductLocker);
  - **Troubleshooting & tools** – `docs/04`, `17`, `21`;
  - **Hardware addenda** – unchanged.

  Page eyebrows follow (Planning / Day 2 / Troubleshooting). The track
  sequences still lead each landing page. README tables and CLAUDE.md
  labels regrouped to match.

## v2.0.5 – 2026-10-08
- **README and GitHub repo description now match the live site** (#75).
  The repo description still described the original internal VxRail
  5.2 to VCF 9.1.1 engagement; it now describes the public VMware Docs
  site, and the repo homepage points at docs.hollebollevsan.nl. README:
  - the intro now walks through what the site actually shows: the track
    picker (`/vcf/`, `/vvf/`; standalone vSphere still held back), the
    track-leading sequences, and the guide bands;
  - the Reference table gains an **Applies to** column taken from
    `web/src/nav.ts` tracks, in the site's order;
  - `docs/12` is marked repo-only, and the leftover `/vsphere/` landing
    page mention is dropped.

## v2.0.4 – 2026-10-01
- **New `docs/25-licensing-what-is-sent-to-broadcom.md`** (#74). For
  customers asking what leaves their environment. Contents:
  - The registration file, the 9.1 confirmation file and the usage file,
    field by field, from the 9.1 TechDocs tables. That includes 9.1's
    `additional_data` object counts (vCenter GUIDs and versions, hosts
    per ESX version, cluster, VKS and vSAN counts) and the relicensing
    statistics.
  - The documented setting to keep the FQDN out of registration
    (Untested).
  - How to decode the files yourself.
  - Connected vs. disconnected mode.
  - What happens when licenses lapse:
    - a timeline: 180-day reporting, expiry, a 90-day grace, then impact;
    - what stops and what keeps running (KB 391605): running VMs carry
      on, but nothing powered off can be powered on and hosts disconnect;
    - vCenter vs. host expiry scope;
    - upgrades from 8.x start in 90-day evaluation mode, and a fleet whose
      evaluation expires unlicensed must be reinstalled;
    - what a VCF Operations or License Server outage blocks, and how it
      counts against the 180 days (KB 443240).

  `docs/13`'s licensing row and `docs/14` also flag the evaluation-mode
  trap.

  Linked from `docs/13`'s licensing row and `docs/14`'s License Server
  step; added to `nav.ts` (Reference, VCF + VVF), `README.md` and
  `CLAUDE.md`.

## v2.0.3 – 2026-10-01
- **New `docs/24-vcf-operations-sizing-and-scaling.md`** (#73).
  Contents:
  - VCF Operations 9.1 node sizes from Configuration Maximums (KB 324340
    now points there for 9.1.x): vCPU, RAM, objects and metrics per node
    for a single node and in a cluster, max nodes, latency, and cloud
    proxy sizes.
  - How to check whether the current size still fits.
  - Which scaling each model supports.
  - Scale up (Build → Lifecycle → VCF Management → Scale), with downtime
    and a new backup afterwards.
  - Scale out (add replica / data nodes; the certificate must include the
    new FQDNs first, KB 430384; the Admin UI route for standalone VVF).
  - Collector scale-out with cloud proxies.

  All procedures were read word for word from the 9.1 TechDocs pages.
  Linked from `docs/05`; added to `nav.ts` (Reference, VCF + VVF),
  `README.md` and `CLAUDE.md`.

## v2.0.2 – 2026-10-01
- **`docs/14`: CPU and server check added to the pre-upgrade precheck**
  (#71). This is the same rule as `docs/13`'s prerequisites:
  discontinued CPU series block the ESX 9 upgrade, deprecated ones are
  supported on 9.x with a warning, Skylake-SP is in deprecated mode
  (KB 318697, KB 428874), and models marked "VCF Supported. Confirm
  w/Vendor" on the BCG get their hardware support from the OEM.
- **References to VCF9-DeploymentPlanning are now real links** (#72). In
  `docs/04`, `docs/13`, `docs/21` and the README, the plain
  `VCF9-DeploymentPlanning/docs/....md` paths now link to the live pages
  on vcf-planning.hollebollevsan.nl, including the certificate-authority
  and VCF Automation anchors. All targets were checked.

## v2.0.1 – 2026-10-01
- **`docs/13`: CPU prerequisite corrected** (#70). It said "no deprecated
  CPU families", but per KB 318697 deprecated CPU series (e.g. Cascade
  Lake, AMD EPYC 7001/7002) are still supported on all of 9.x, with only
  an installer warning. Only discontinued series block the install. Also
  added the Skylake-SP exception (deprecated-mode support on 9.x, KB
  428874) and the BCG "VCF Supported. Confirm w/Vendor" marking.

## v2.0.0 – 2026-10-01
- **Site: long first table columns wrap instead of overflowing** (#69).
  `site.css` used to keep every table's first column on one line, which
  was meant for short index columns but hit 25 tables across 11 docs
  with long first cells (up to 87 characters in `docs/03`).
  `rehypeWrapTables` in `astro.config.mjs` now marks tables whose first
  column is at most 30 characters as `first-col-tight`, and only those
  keep `nowrap`. The other first columns wrap, with a 16ch minimum
  width. (Version rolls over from v1.9.9, per the max-10-values rule.)
- **Sources sections are now lists in every doc.** 14 docs already used
  lists; `docs/02` and `docs/03` were the last ones still using tables.

## v1.9.9 – 2026-10-01
- **Sources sections in `docs/09` and `docs/23` are now lists** (#68). On
  the site, every table's first column is set to `nowrap`, which turned
  long source titles into a wide horizontal scroll with an unreadable
  "Used for" column.

## v1.9.8 – 2026-10-01
- **`docs/09` License Hub now links to the companion deploy guides**
  rather than leaving deployment unexplained. Links go to the
  VCF9-DeploymentPlanning License Hub deployment guide (full sequence,
  2.0 standalone OVA, 5.1.2 SSP Installer flow) and to the Avi guide's
  Licensing section, which covers onboarding the upgraded Controller as
  a License Hub endpoint.

## v1.9.7 – 2026-10-01
- **`docs/09` Avi + License Hub upgrade expanded from a link into a full
  guide** (#67). Built from the Avi for VCF 9.1 upgrade chapter and its
  child pages, the 32.1.x upgrade checklist, the Avi 32.1 Upgrade Guide,
  KB 456265, the Avi for VCF 9.1.1 release notes and the 9.1 Avi license
  management page, all read word for word. New sections:
  - Which procedure applies: the 9.1 chapter covers SDDC-Manager-deployed
    Controllers only.
  - Supported source versions: 22.1.4 is the minimum, and 31.2.3 can only
    go to 32.1.3.
  - Two traps:
    - On an upgraded 32.1.1–32.1.3 Controller, a UI-started upgrade can
      roll back to the old version (KB 456265), so later upgrades go
      through the CLI.
    - Legacy licenses get a hard 90-day grace period after the upgrade.
  - Prerequisites (single VPC-enabled cloud, Essentials-flavor block,
    `allow_unauthenticated_nodes`, backups and images).
  - Controller-then-SE-group procedure with data-plane impact. The CLI
    examples carry an Untested callout.
  - Post-upgrade Controller configuration for 9.1: truststore PKI profile,
    Enterprise Admin role, auto onboarding, VCF Automation discovery.
  - The ANSIX-4485 `nsxt-alb` lockout on the way to 9.1.1.
  - Before-moving-on checks and rollback scopes.
  - License Hub: how licensing relates to the Avi upgrade. Connected
    Controllers can register directly with the Avi Cloud Console.
  - Open item: upgrading a Controller that VCF Operations deployed.

  `docs/13`'s Avi row and rollback bullet were updated to match.

## v1.9.6 – 2026-10-01
- **New `docs/23-hcx-upgrade.md`: the VMware HCX phase** (#7). Built
  from Broadcom's 9.1 HCX upgrade chapter, the 9.1 lifecycle page, the
  HCX 4.11.4 release notes and KB 427904, all read word for word, plus
  the Interoperability Matrix's Upgrade Path data for HCX.
  Covers:
  - Position: step 13 in the 9.1 order, after VCF Automation and before
    the NSX Global Manager. VCF only, because the VVF 9.1 order has no
    HCX step.
  - Two paths: manual HCX Manager upgrade *to* 9.1; VCF Operations
    lifecycle (with its precheck) once HCX is on 9.1.
  - Version rules: pairing breaks across the 9.0 line, with no
    guardrail; 4.11.2 and earlier are End of Service.
  - A direct-path table from the matrix (captured 2026-10-01). The
    back-in-time rule applies to HCX too: only 4.11.3 to 4.11.5 go
    straight to 9.1.1; 4.11.0 to 4.11.2 need an extra step first; 4.10.x
    goes to 4.11.x first.
  - Prerequisites, including removing WAN Optimization, V2T Migration
    and Disaster Recovery from the compute profile and service mesh when
    upgrading from 4.11.
  - Manager-then-Service-Mesh order (IX before NE, about a minute of
    network-extension disruption), automatic appliance password changes,
    OSAM redeploy, before-moving-on checks, and snapshot rollback
    (HCX Manager only).

  `docs/13`'s HCX row, guide list and companion-doc list link to it;
  `docs/20` notes HCX's place at the start of the domain upgrade plan;
  added to `nav.ts` (Phase guides, VCF only), `README.md` and
  `CLAUDE.md`.

## v1.9.5 – 2026-10-01
- **`docs/13`: vSphere Kubernetes Service step before the Supervisor,
  checked and expanded** (#63). The 9.1 upgrade-order table, the VKS 3.6
  release notes and the 9.1 "Upgrade the VKS Version" page were all read
  word for word. The step is confirmed. New prerequisites: Supervisor
  Kubernetes 1.30 or later, VKS 3.3 or later for a direct upgrade, and
  every VKS cluster on VKr 1.32 or later **before** VKS 3.6. That
  corrects the earlier claim that guest clusters only upgrade after the
  Supervisor. Also added: the vSphere Client procedure (Install on
  Supervisors) and the regional Harbor prerequisite. The
  conditional-phases table now has no separate VKS row; the step is
  named in the Supervisor row instead.

## v1.9.4 – 2026-10-01
- **`docs/07` After cutover: plug-in re-registration and background
  historical data, with the actual steps** (#64). Both Broadcom 9.1
  pages were read word for word. Plug-ins: use the vendor's procedure
  first, and only if it fails unregister the extension through the
  Managed Object Browser (`ExtensionManager` → `UnregisterExtension`)
  and register again. Verify under Client Plug-Ins. KB 344648 covers
  removing unwanted plug-ins. Historical data: monitor it in the vCenter
  Management Interface (port 5480) and pause or resume it under
  **Manage**. Do not cancel: the data cannot be recovered, and
  importing it later means restarting from Stage 1.

## v1.9.3 – 2026-09-30
- **Post-upgrade actions completed across the three track docs** (#60),
  checked against Broadcom's 9.1 upgrade pages read verbatim.
  `docs/13`: new items for VCF configuration upgrades (the last step in
  Broadcom's management-domain list, not covered anywhere before) and
  for what is still on the old version (remaining VCF instances,
  workload domains as Day-N); the vDS upgrade is now marked optional;
  the HCX row says paired appliances must follow to 9.0 or later; the
  Supervisor section notes that vSphere Kubernetes Service 3.6.0 or
  later is its own step before the Supervisor. `docs/14`: VM hardware
  compatibility, a backups item, a pointer to the vCenter post-cutover
  checks, and the old vCenter appliance under Cleanup; the spot-check
  sentence now mentions vDS. `docs/07` After cutover: restore the DRS
  automation level, license the vCenter and Activate Management in VCF
  Operations (KB 424630), Broadcom's verification list, plug-ins and
  background historical data, and links to the depot token, proxy and
  `/etc/hosts` gotchas.
- **`docs/17`: no `unzip` on vCenter 9.1.1, and VDT 2.3.1 does not run
  there** (#59). A 9.1.1 appliance answers `command not found` to
  `unzip`, which KB 344917 still documents. Two alternatives added:
  Python's `zipfile` module on the appliance (flagged untested) or
  extracting locally and copying the folder with `scp -r`. The doc also
  quotes the KB's notice that VDT 2.3.1 is not currently working with
  vCenter 9.1.1, fixed in 2.3.2. `docs/13` and `docs/06` point at it.

## v1.9.2 – 2026-09-30
- **`docs/04`: stale vDS "upgrade in progress" banner** (#58), from the
  field. A vDS with no host members, upgraded from 8.0.0 to 9.1.0 on
  vCenter 9.1.1, keeps the "An upgrade for the vSphere Distributed Switch
  in datacenter is in progress" issue with a 1970 trigger time. KB 318804
  covers it but claims a fix in 6.7 U2 and lists only vCenter 6.x–8.x.
  The dummy-portgroup workaround did not help; resetting
  `vpx_dvs.upgrade_status` in VCDB and restarting vpxd did. The note
  warns that the KB's `update` hits every vDS and gives a scoped variant,
  flagged untested. Pointers added from `docs/13`'s post-upgrade vDS
  step, a new vDS item in `docs/14`'s post-upgrade validation, and
  `docs/07`'s After cutover list.

## v1.9.1 – 2026-09-30
- **`docs/21`: VCF Inspector download details** (#57). The binary table
  gains the macOS Intel build and file sizes. New notes: the portal
  lists the build as Release 1.400 while the tool's header says v1.427,
  and the portal publishes SHA-256 and MD5 checksums, with the commands
  to verify a download on Windows, macOS and Linux.

## v1.9.0 – 2026-09-30
- **`docs/21`: VCF Inspector v1.427** (#57), from the lab. The Actions
  tab now has ten actions, up from six: new are Clear Interrupted
  Software Downloads (KB 393159), Software Depot Connectivity & SSL Trust
  Management (KB 327186, KB 442978), VCF Services Runtime Post-Shutdown
  Recovery (KB 440862) and Shutdown VCF Services Runtime. Each is
  described from its card and the KB it names; none has been run. The
  consent banner now carries a backup advisory. New Runtime Health tab
  section (not captured before): a 100/100 score that ignores a missing
  backup listed as an issue right below it, the panel list, and what
  differs from v1.300. The Services tab is shorter: its health panels
  moved to Runtime Health. The readiness check now offers vCenter Server
  as a target next to VCF 5.2.x and 9.0.x. A lab run against a vCenter
  9.0.2 gave 41 checks with 2 failed, both probe timeouts that the tool
  counts as failures and that flip the verdict to "Upgrade Not Advised"
  (KB 421742 behind one of them). The full vCenter-path checklist is
  listed per category, with a note that the page's own counts do not
  add up (41 on the tile, 39 rows). A run against SDDC Manager on VCF
  9.0.2 gave 82 checks in 13 categories (3 failed, 3 warnings); the
  SDDC Manager, NSX, depot and version checks are listed and linked to
  the guides they relate to. Three tool defects noted: a saved
  connection restores the password despite the "never stored to disk"
  claim, a Data Capture's precheck totals disagree with the result
  page, and a vCenter run after an SDDC Manager run in one session
  fails all SDDC Manager checks. Not yet run without SDDC Manager in
  the environment, so the doc stays tagged VCF only for now. The
  credential-storage contradiction between the landing page and the
  Management Services connect form is still there in v1.427. Also
  covered: the expanded Platform IP Pool row, the two Deployment Monitor
  connect forms, Manage Connection, and Data Capture (a JSON snapshot
  with remediation hints, reloadable via Load Capture File). Two
  warnings: dark mode hides the conflicting status chips that light
  mode still shows, and Node Placement reports "Spread correctly"
  without any ESXi host data. Also the Actions tab's read-only kubectl console and its allowlist,
  the Service Certificate Status dialog (41 certificates by namespace,
  most on a 90-day cycle), and the proxy and CA import dialogs. Lab hostnames and IPs are redacted in the
  screenshots. The Deployment Monitor now splits into
  New Installation (VCF Installer) and Upgrade (SDDC Manager). Support
  Bundle is now a dropdown with per-component toggles, and Data Capture
  moved into the Menu next to a new Load Capture File entry. Dark mode
  hides two badges on the Actions tab; light mode shows them. Node
  Topology is documented as a service-by-node pod placement map, and
  the Advanced Troubleshooting tab has a v1.427 block (normalised log
  patterns, error counts on a healthy fleet, contradicting header
  chips). Screenshots replaced and added.

## v1.8.9 – 2026-09-29
- **`docs/16`: full step-by-step workaround for the compatibility-data
  (VCG) known issue behind a proxy** (#56). Reads the vLCM client
  credentials, downloads the bundle on the vCenter itself (KB 438438's
  online variant) or on a Windows admin machine and copies it over with
  `scp` (KB 405839's PowerShell variant), imports it with
  `hcl_datastore.py`, verifies, and cleans up; Sync Updates keeps it
  current afterwards. The secret prompts and cleanup are additions to
  keep the client secret out of shell history. Flagged untested (not yet
  applied in the field).

## v1.8.8 – 2026-09-29
- **`docs/16`: vCenter 9.x proxy field findings** (#55), from a VVF 9.1
  upgrade. How the 9.x local proxy service (`vmware-envoy-system-proxy`)
  works, with the shell port map (1081/1082/1083) and why a `407` can come
  from stale local settings. A field warning: after a reboot the service
  failed with a hand-edited but valid, readable `config.json`, taking all
  outbound traffic with it, and only saving the proxy through VAMI brought
  it back (root cause not found). Hence: prefer VAMI, restart-test right
  after any hand edit, `reset-failed` before repeat tests. New section on
  Lifecycle Manager download sources behind a proxy (token URLs, click
  path, curl tests, a KB-backed failure table), and the Broadcom known
  issue that blocks compatibility data (VCG) updates behind a proxy
  (KB 438438, workaround not applied). `docs/04`'s token note links to it.

## v1.8.7 – 2026-09-29
- **vCenter 9.x proxy blocks License Server trust** (`docs/16`, #54).
  Field-verified: with an outbound proxy on vCenter 9.x, license assignment
  from VCF Operations failed with *"The license server SSL certificates are
  not trusted by the vCenter instance"*. The cause was the proxy (curl from
  vCenter: `CONNECT` via `localhost:1082`, tunnel failed 502), not
  privileges or certificates. Disabling the proxy for the assignment fixed
  it. New section covers the diagnosis, a `--noproxy` direct-path test,
  and `no_proxy` as the lasting fix (untested).
- **`docs/05`: vCenter registration prerequisites now say monitoring
  permissions alone don't license the vCenter.** Points to
  VCF9-DeploymentPlanning `docs/26` for the licensing privileges, the SSO
  group and Activate Management, and to `docs/16` for the proxy trap.

## v1.8.6 – 2026-09-29
- **Verify `docs/14`'s Day-N Management Services quotes against the
  literal TechDocs text** (#53). The v1.8.5 quotes came from summarised
  fetches. Fixes: the SSL-proxy prerequisite is conditional on
  additional management components; sizing *is* stated (small by
  default, JSON spec to change it); VCF Operations and vCenter first is
  stated, not implied; autogenerated passwords are retrievable once the
  deployment begins; IP exclusion is 9.1.0.400+ only; License Server
  IPv6 change is 9.1.1+. Adds the offline Download Tool option and the
  shared internal-CIDR note.

## v1.8.5 – 2026-09-29
- **Add a Day-N walkthrough to `docs/14` for deploying VCF Management
  Services on standalone VVF** (#52). On VVF this runs from the VCF
  Installer (9.1.1+) Deployment Wizard → VMware vSphere Foundation →
  Deploy VCF Management Services, not VCF Operations / the SDDC Manager
  API. Covers prerequisites (FQDNs, IP pool per target build, internal
  cluster CIDR, no SSL-terminating proxy), the wizard screen by screen,
  and post-deployment checks. Identity Broker is not part of this
  procedure; an existing License Server is reused, not duplicated. Adds a
  version/product requirements table (stated vs. implied vs. not stated)
  and a screenshot of the Installer's Deployment Paths screen. Flagged
  not verified end-to-end.

## v1.8.4 – 2026-09-28
- **Add the connected → disconnected licensing mode switch to `docs/05`.**
  The procedure (Registration Details → Switch to Disconnected, no
  re-registration), the 180-day manual usage-file cycle it commits you
  to, Broadcom's stated consequence of missing it (hosts disconnected
  from vCenter), and KB 428209 for switching back. Previously only the
  reverse direction was linked.

## v1.8.3 – 2026-09-28
- **Add a never-disable-DRS warning to `docs/07`'s prerequisites.**
  Disabling DRS deletes the cluster's resource pools, loses affinity
  rules (KB 339325), leaves a Supervisor cluster unrecoverable
  (KB 323409), and is blocked outright while vApps exist (KB 410683).
  Only use Manual or Partially Automated during the upgrade, then
  restore the original automation level.

## v1.8.2 – 2026-09-28
- **Note in `docs/17` that fixing the PTR alone doesn't clear the STS
  connection string FAIL** (#49). The IP-based value is written into
  vmdir at deployment and isn't rewritten once DNS resolves; field-observed
  after a PTR fix via new DNS servers. Also check resolution from the
  appliance shell, not a workstation.

## v1.8.1 – 2026-09-28
- **Add an unverified field note on custom `/etc/hosts` ESX entries in a
  vCenter 8 → 9 upgrade** (`docs/04`, #48). The migration upgrade most
  likely doesn't carry hand-added entries over. Covers the DNS fix, the
  re-add-after-Stage-2 fallback, and the unconfirmed option of adding
  them between Stage 1 and Stage 2.

## v1.8.0 – 2026-09-23
- **Add VDT's output log path to `docs/17`.** VDT writes its report to
  `/var/log/vmware/vdt/` on the appliance, accumulating a file per run.
  Broadcom KB 344917 itself doesn't state the path (only that output is
  added to log bundles) – sourced from a community write-up instead.

## v1.7.9 – 2026-09-23
- **Add a Windows CLI `scp` command to `docs/17`'s default-shell
  callout.** Previously only said "SCP/WinSCP" with no concrete
  example. Added the OpenSSH `scp` syntax (ships with Windows 10/11),
  its `-r` directory variant, and a `pscp.exe` fallback note.

## v1.7.8 – 2026-09-23
- **Reorder `docs/17` field-observed symptoms to group by lsdoctor
  category.** "cs.identity Missing Node ID" and "Node In Multiple
  Sites" are both `VC Lookup Service Check` findings but got split apart
  by the (different-category) STS connection string entry when it was
  added in between. Regrouped, and fixed a stale "manual cleanup above"
  cross-reference that should have read "below".

## v1.7.7 – 2026-09-23
- **Make the hostname-not-reverted confirmation explicit in `docs/17`.**
  Field-confirmed the vCenter hostname specifically hasn't reverted to
  `localhost` (the KB's own title symptom) despite the `vpxd.cfg` parse
  failure being present, instead of leaving it implied by the general
  "none of those symptoms present" line.

## v1.7.6 – 2026-09-23
- **Walk back the blanket `<vcls>` block deletion for a real,
  vCLS-enabled cluster.** KB (legacyId 416489)'s `sed`-delete-the-block
  fix discards legitimate vCLS config, not just a syntax error, when the
  block describes a real currently-enabled cluster rather than stale
  data. `docs/17` and `docs/04` now branch on the UI cross-check: real
  and enabled → targeted fix of just the malformed token, or a Broadcom
  support request; stale/orphaned → the KB's blanket delete still fits.

## v1.7.5 – 2026-09-23
- **Add a cluster-ID UI cross-check to the `vpxd.cfg` `<vcls>`-block
  verification.** Confirmed the malformed block's cluster ID matches a
  real, vCLS-enabled cluster visible in the vSphere Client UI (cluster →
  Configure → vSphere Cluster Services). Added as a second, independent
  check in `docs/17`'s remediation steps, alongside the existing XML
  boundary check, before running the `sed` removal.

## v1.7.4 – 2026-09-23
- **Add a field-confirmation note to the `vpxd.cfg` `<vcls>`-block
  diagnosis.** Confirmed on a live vCenter that the reported parse-
  failure line falls inside a `<vcls>...</vcls>` block, matching KB
  (legacyId 416489)'s pattern. Only the diagnosis step is confirmed –
  the `sed` remediation itself stays flagged Untested pending a run.

## v1.7.3 – 2026-09-23
- **Correct `vpxd.cfg` parse failure: the KB's stopped-service scenario
  is the worst case, not a guarantee.** Field-observed a vCenter running
  completely normally despite the same malformed-`<vcls>`-block parse
  failure. Corrected `docs/17` and `docs/04`: `vpxd` only re-parses
  `vpxd.cfg` on its own startup, so the real risk is the *next* restart
  (an upgrade triggers one), not necessarily current instability.

## v1.7.2 – 2026-09-23
- **Document VDT's `vpxd.cfg` XML parse failure (malformed `<vcls>`
  block).** New `docs/17` field-observed subsection plus a `docs/04`
  pointer – per Broadcom KB (legacyId 416489), unlike the NTP crash this
  is a genuine `vpxd` stability issue (coredumps, 100% CPU on `vapi`,
  hostname reverting to `localhost`), not a VDT bug. The `sed` fix is
  flagged Untested in this repo pending field verification.

## v1.7.1 – 2026-09-23
- **Document VDT's "General Info" crash (`IndexError` in
  `getNtpServers`).** New `docs/17` Known issue subsection plus a
  `docs/04` pointer – per Broadcom KB 426374, VDT's own NTP-config
  parsing crashes on a malformed `/etc/ntp.conf` line; it's a VDT bug,
  not a finding about the vCenter. Includes the backup/clean/re-run fix.

## v1.7.0 – 2026-09-23
- **Correct `cs.identity Missing Node ID`: observed pre-upgrade on
  vCenter 8.x, not just post-9.1.** KB 448977 frames this purely as a
  post-9.1-upgrade symptom, but the same FAIL was field-observed in a
  read-only lsdoctor sweep against an un-upgraded vCenter 8.x. Corrected
  `docs/17` and `docs/04` to treat it as an expected pre-upgrade FAIL
  (the Identity Broker component it belongs to doesn't exist yet on
  8.x) rather than something to remediate immediately.

## v1.6.9 – 2026-09-23
- **Add a field-observed lsdoctor symptom: `cs.identity Missing Node ID`.**
  New `docs/17` field-observed subsection plus a `docs/04` pointer – a
  known VCF/vCenter 9.1 upgrade defect (Broadcom KB 448977), not an
  environment misconfiguration. Includes the three remediation options
  from the KB and the "only applies if the path transits 9.1.0.x"
  qualifier from the tool's own output.

## v1.6.8 – 2026-09-23
- **Increase contrast of the `h2`/`h3`/`h4` divider rules.** The dividers
  added in v1.6.7 used the low-contrast `--border-default`/`--border-subtle`
  hairline tokens, which barely registered in dark mode. Switched all
  three to `--border-strong`, and `h2` to `--border-width-strong` (2px),
  so section boundaries read clearly while scrolling instead of blending
  into the background. Verified visually in a local preview.

## v1.6.7 – 2026-09-23
- **Add divider rules to `h3`/`h4` in rendered docs pages.** `h2` already
  had a visible top border marking section boundaries; `h3` and `h4` had
  only whitespace, so scrolling through docs with many field-observed-
  symptom subsections read as a continuous wall of text with no visual
  cue for where one section ended and the next began. Added a scaled-down
  `border-top` divider to both, verified visually in a local preview.

## v1.6.6 – 2026-09-23
- **Increase heading-to-content spacing in rendered docs pages.** `h2`/`h3`
  headings' `margin-bottom` was being silently lost to normal CSS margin
  collapsing (the following paragraph/list/code-block's own top margin was
  larger and won), and `h4` had no prose styling at all despite docs using
  `####` subsections. Gave each heading an explicit `margin-bottom` and
  zeroed the immediately-following element's `margin-top` so the heading
  actually controls the gap. Verified visually in a local preview.

## v1.6.5 – 2026-09-23
- **Add a field-observed lsdoctor symptom: STS connection string pointing
  to the vCenter's own IP.** New `docs/17` field-observed subsection plus
  a `docs/04` pointer – observed on a standalone (non-ELM) vCenter,
  correlated with a missing PTR record rather than the KB's default
  ELM-decommission framing. Not service-impacting at rest, but the
  documented failure mode (services failing to restart) is exactly what
  an upgrade triggers, so it's a pre-upgrade fix-it item, not a defer.

## v1.6.4 – 2026-09-23
- **Document the vCenter appliance default-shell SCP failure.** The
  appliance's default login shell (`appliancesh`) fails SCP/WinSCP until
  switched to `bash` – confirmed still true on vCenter 9.0, not just
  7.x/8.x. Added as a shared note in `docs/17` (both the VDT and lsdoctor
  copy steps), a pointer from `docs/06`'s lsdoctor copy step, and a new
  gotcha in `docs/04`.

## v1.6.3 – 2026-09-23
- **Add VCFDT's `--latest` one-liner shortcut to `docs/20`.** A fourth
  option (D) alongside the existing spec-file/filtered-catalog/binary-ID
  pulls, sourced from William Lam's VCFDT 9.1.1 one-liners: EP-patches-only
  for an already-deployed fleet, full install-with-EPs for a fresh
  deployment. Flagged as not independently field-verified in this repo.

## v1.6.2 – 2026-09-22
- **Add a version interop quick-reference table to `docs/22`.** One
  table across Converge and Import: target VCF build, min vCenter/ESX,
  NSX requirement, and known gate – including the 9.1.0.x back-in-time
  block vs. its 9.1.1.0+ resolution (KB 448135) and the NSX 9.1 /
  vCenter 8.0 U3a+ incompatibility. Framed explicitly as a starting
  point, not a replacement for re-running the Upgrade Path tool against
  the exact source build.

## v1.6.1 – 2026-09-22
- **Strengthen `docs/22`'s root-cause claim from "matches" to
  "confirmed."** The williamlam.com article's vCenter 8.0 U3c → NSX
  4.2.4.1 example wasn't just a version-number coincidence with this
  repo's own field-notes case – confirmed as the actual mechanism behind
  it.

## v1.6.0 – 2026-09-22
- **Add `docs/22-converge-and-import-existing-infrastructure.md`, a new
  reference doc distinguishing Converge (VCF Installer, brownfield
  vSphere into a new VCF/VVF instance) from Import (VCF Operations, an
  existing vCenter into a new workload domain on an already-running VCF
  fleet – VCF only).** Covers version bars and prerequisite checklists
  for both, field-observed import blockers not in the official checklist
  (DRS Fully Automated, VDS 8.0+/2 uplinks, ELM deactivated, static
  VMkernel IPs), and the shared root cause behind the NSX auto-selection
  back-in-time trap already documented in `docs/04`/`docs/13` (KB
  429205, KB 430524, KB 430825), with the three ways to avoid or recover
  from it. Trimmed the duplicated converge version-bar detail out of
  `docs/05`, pointing at the new doc instead. Cross-linked in both
  directions with `docs/04` and `docs/13`. Added to `nav.ts`,
  `README.md`, `CLAUDE.md`. Closes #29.

## v1.5.6 – 2026-09-22
- **Fix track misplacement: move the fleet-wide NSX back-in-time
  cross-link from `docs/07` to `docs/13`.** `docs/07` is VVF/standalone
  vSphere only (no Fleet Management), but the finding it pointed to
  (SDDC Manager's Plan Component Upgrade, management domain, workload
  domain import) is full-VCF-only – none of that exists outside VCF
  Management Services. Added instead to `docs/13` Phase 2 (SDDC Manager
  upgrade), where Plan Component Upgrade is actually driven.

## v1.5.5 – 2026-09-22
- **Add a field note to `docs/04`: the NSX back-in-time restriction (KB
  448135, NSX 4.2.4 and later vs. VCF 9.1.0.x) blocks upgrade plan
  validation fleet-wide, not just for the domain running the
  incompatible NSX version.** A workload domain imported into a VCF
  9.1.0 fleet with NSX 4.2.4.1 already in place caused a
  **management-domain-only** Plan Component Upgrade to fail validation
  without touching the imported domain at all. Cross-linked from
  `docs/07`'s back-in-time section (the vCenter-side version of the same
  restriction). Closes #28.

## v1.5.4 – 2026-09-22
- **Correct `docs/21`: VCF Inspector does not open in the system
  browser.** It launches as its own standalone application window with
  a web-style UI (the light/dark toggle, the "browser local storage"
  wording) rather than opening as a page in Chrome/Edge/Firefox –
  corrected after the tool's actual behavior didn't match the earlier
  description.

## v1.5.3 – 2026-09-22
- **Fix screenshots rendering at cramped reading-column width across all
  docs, not just `docs/21`.** CommonMark wraps a bare `![]()` in a `<p>`,
  and the prose stylesheet's `74ch` text-measure cap (meant for
  paragraphs) was inherited by that wrapper, squeezing every embedded
  image down to ~660px regardless of its real size or the available
  column width. Added `.prose p:has(> img:only-child) { max-width: none }`
  plus a bordered/rounded `.prose img` treatment matching the existing
  table/code-block styling, so screenshots now use the full content
  column. Verified with a local preview build.

## v1.5.2 – 2026-09-22
- **Add a full field-observed walkthrough of the Management Services
  Inspector to `docs/21`** (lab environment, v1.300): the Services tab
  (IP pool sizing/expansion path corroborating `docs/20`'s Build →
  Lifecycle → VCF Management navigation, Virtual IPs/Node IP tables, the
  8 deployed-service cards, and a **VCF Management Services Backup
  check that directly gates patching** – cross-linked to `docs/20`'s
  backup section), the Advanced Troubleshooting tab's per-service Log
  Analyzer error/warning pattern counts, and the Actions tab's six
  live remediation actions (DNS restart, credential renewal, database
  compaction, etc.) gated behind an explicit authorization toggle.
  Flagged a recurring multi-chip UI pattern (contradictory-looking
  status badges shown together) and an NTP anomaly (nodes badged "Not
  Synced" despite ~0.0ms offset). Embedded three screenshots (landing
  page, Advanced Troubleshooting, Actions tab) under
  `docs/images/vcf-inspector/` – the only three confirmed free of
  IP/hostname data; the data-heavy Services tab panels stay as prose/
  tables instead. Noted an open, untested question: whether the same
  connect form also works against a VCF Automation control-plane node,
  since Automation runs its own separate deployment and wasn't among
  the 8 fleet-wide services this lab showed.

## v1.5.1 – 2026-09-22
- **Expand `docs/21-vcf-inspector-fling.md` with field-observed (v1.300,
  lab run) UI detail** for all three modes: the version-toggle field on
  the readiness checker (source must be 5.2.x or 9.0.x, not 9.1), the
  Bootstrap-VM auto-discovery on the deployment monitor, and the
  SSH-to-runtime-control-plane-VM connection (with optional SSH key)
  on the Management Services Inspector. Flagged a real discrepancy: the
  landing page claims credentials are "never stored to disk," but the
  Management Services Inspector's own footer says they're "stored in
  browser local storage only" – contradicts the blanket claim, and
  matters before pointing the tool at a production control plane.

## v1.5.0 – 2026-09-22
- **Add `docs/21-vcf-inspector-fling.md`, a new reference doc for the VCF
  Inspector Fling.** A standalone, no-install VMware Fling covering
  fleet-level pre-upgrade validation, deployment monitoring with
  automatic stuck-task detection, and health diagnostics – **VCF only**
  (it targets a VCF control-plane node, which doesn't exist in VVF or
  standalone vSphere). Cross-linked from `docs/20`'s Upgrade All failure
  account, since stuck-task detection is exactly what that 13-day silent
  deadlock needed. Added to `nav.ts`, `README.md`, and `CLAUDE.md`.

## v1.4.4 – 2026-09-22
- **Add product/UI specificity to `docs/20` Step 3's walkthrough.**
  Named the product (VCF Operations, replacing the standalone SDDC
  Manager UI for lifecycle ops in 9.x), clarified the **Build** pillar
  sits alongside **Manage**, and distinguished the VCF Management
  Components table (`Build → Lifecycle → VCF Management`) from the
  domain-level components table (`Build → Lifecycle Management → VCF
  Instance`) that the doc already referenced elsewhere for Express
  Patches.

## v1.4.3 – 2026-09-22
- **Move VCF Automation and Migration Service Engine to the end of
  `docs/20`'s 14-step patching order.** Neither has a documented reason
  to run early (only "Automation before Migration Service Engine" is a
  hard constraint), and the pair carries the most known risk in the list
  – cloud-integration deprecation, required profile cleanup, the 6-hour
  `vmsp_upgrade` failure mode, and the Upgrade All 13-day deadlock – so
  validate the lower-risk components first.

## v1.4.2 – 2026-09-22
- **Add the VCF unified versioning model diagram to `docs/20`'s Express
  Patches section**, hotlinked from williamlam.com, showing how major,
  minor, maintenance, and Express Patch releases differ in stack
  synchronization and installation method.

## v1.4.1 – 2026-09-22
- **Fix `docs/20`'s 14-step patching order to match its own "first two
  steps are fixed" claim.** The numbered list (sourced from Cosmin.us)
  had VCF Operations second and VCF Services Runtime third, contradicting
  the arunnukula.com-confirmed rule added in v1.4.0 that Fleet Lifecycle
  and VCF Services Runtime are the two truly fixed-first components.
  Swapped Services Runtime to position 2 and VCF Operations to position
  3, and noted the reorder against the original source.

## v1.4.0 – 2026-09-21
- **Add a "Backup before patching, and what rollback actually means"
  section to `docs/20`, and refine the patching order with a second
  independent source.**
  - New backup/rollback section: Identity Broker, Log Management, and
    Software Depot get an **automatic** pre-patch backup to a
    fleet-level SFTP target (Build → Lifecycle → VCF Management →
    Backup & Restore) – with two documented failure modes checked ahead
    of time (an uppercase FQDN fails the SSH known-hosts check, KB
    453300; a full backup server times out with the generic
    `VCFMS-BACKUP-COMPONENT-006` error, KB 441165). VCF Automation's
    file-based backup is separate and must be time-aligned with
    Identity Broker's, or a restore locks everyone out. Components with
    no documented automatic backup (SDDC Lifecycle, Salt, Real-Time
    Metrics, Telemetry) rely on a pre-patch snapshot instead. No clean
    one-click rollback exists for a failed component patch either way.
  - Per a second independent account, only **Fleet Lifecycle** and
    **VCF Services Runtime** are strictly fixed-first – the rest of the
    14-step order is *a* valid sequence, not *the only* one, with Fleet
    Lifecycle managing remaining dependencies automatically beyond
    known pairwise constraints. Added the concrete failure symptom for
    patching Migration Service Engine out of order: a 6-hour run that
    fails on `vmsp_upgrade`.

## v1.3.9 – 2026-09-21
- **Replace the vague "don't use Upgrade All" gotcha in `docs/20` with
  a real, detailed failure account**, and add several new 9.1.1-specific
  gotchas from two more sources:
  - **Upgrade All / parallel patching**: per a real lab account, Upgrade
    All started VCF Automation and the Migration Service Engine
    together, letting the Migration Service Engine jump ahead and
    attempt a PostgreSQL v14→v17 upgrade an old admission webhook
    rejected – triggering a silent Flux/Helm reconciliation loop (the
    `vcd-migrator` release cycled through **19,905 revisions** over 13
    days) while the UI reported everything **Healthy** the whole time.
    Fix required deleting the offending Helm Bundle and resetting the
    target version.
  - **9.1.1 isn't "just" a maintenance release**: added gotchas for the
    Secure Boot certificate migration (VMware Tools 13.1.5+, July 2026
    Windows Cumulative Update, VM reboots), ESX 9.1.1.0 not being
    live-patchable, distributed firewall configs causing post-install
    remediation, and Host Profiles with vSAN failing batch remediation.
  - **Express Patches section now cites the official VMware Cloud
    Foundation blog** instead of only a community write-up – confirms
    a monthly cadence and the official UI steps, with the community
    post kept as supplementary.

## v1.3.8 – 2026-09-21
- **Expand `docs/20`'s Step 1 with the field-verified depot procedure
  from the companion repo.** `VCF9-DeploymentPlanning/docs/09-binary-depot.md`
  already has a much deeper, field-verified treatment of this than the
  web-research-sourced version here – cross-referenced per this repo's
  "cross-reference, don't duplicate" convention rather than re-deriving
  it. Points to that doc for the one-time offline-depot build-out
  (web server, TLS cert SANs, the auth split), and pulls the **Day-N
  "filling the depot for a fleet upgrade" procedure in full** since
  that's exactly this doc's scope: the sync → check → export → download
  → re-check loop, the undocumented `--download-spec-file` flag, three
  ways to pull binaries (spec file / filtered catalog / by ID) with the
  100+ GiB size-trade warning for an unfiltered pull, the root-owned
  file → 403 → misleading "Stage Precheck Binaries" failure gotcha, and
  `binaries cleanup` for reclaiming space. Both cross-repo links
  verified live (page + anchor) before shipping.

## v1.3.7 – 2026-09-21
- **Inline the sources throughout `docs/20`** instead of leaving them
  only in the bottom Sources list – each claim (Express Patch rules,
  depot mechanics, the mandatory dependency quotes, the worked-order
  attribution, each gotcha's KB) now links directly to its source at
  the point it's used. Also fixed a stale KB-number mismatch in the
  Sources list entry (had leftover incorrect numbers from before the
  v1.3.6 KB-verification pass). Two gotcha KBs (448993, 451147) are
  cited by number only, flagged as no direct URL confirmed, rather than
  guessing a link that might not resolve.

## v1.3.6 – 2026-09-21
- **Re-target `docs/20` at VCF 9.1 specifically, dropping the 9.0.x
  material.** The worked-example order, timing table, and gotchas were
  sourced from a 9.0.1 → 9.0.2 practitioner run – replaced with a
  9.1.0.x → 9.1.1-specific 14-step order, timing, and gotchas (KB
  388305, 448993, 451147, 400822 – the last two swapped in after the
  originally-cited KB numbers for two gotchas couldn't be independently
  verified, while these were). Added a new "Two kinds of patch in 9.1"
  section explaining **Express Patches** (`9.1.0.01XX`, any order except
  a Fleet-Lifecycle-containing EP goes first, cumulative) as distinct
  from maintenance releases, since that mechanism didn't exist in 9.0.
  Updated the title, `README.md`, `web/src/nav.ts`, and `CLAUDE.md` to
  say 9.1 rather than 9.x.

## v1.3.5 – 2026-09-21
- **Renamed and expanded `docs/20` into the full "how to patch a
  current VCF 9.x fleet" guide** (`docs/20-patching-an-existing-vcf9-fleet.md`,
  was `docs/20-depot-and-binary-management.md`). The depot/binary content
  from the previous version is folded in as Step 1 rather than being the
  whole doc. Added: the mandatory dependency chain from `docs/04`
  (trimmed there to a short pointer, same cross-reference pattern as
  `docs/17`); a full worked-example patching order for a real 9.0.1 →
  9.0.2 run (Fleet Management → Operations for Logs → Operations →
  Operations for Networks → Automation → SDDC Manager → NSX → vCenter →
  host firmware → ESX → vSAN File Services), explicitly flagged as a
  practitioner account rather than Broadcom TechDocs; the actual UI
  click-path (Binary Management → Download → Trigger Inventory Sync →
  Run Prechecks → remediate → Upgrade → monitor via Tasks); four known
  gotchas (90-day password expiry, VCF Operations for Networks disk
  space, expired NSX Edge credentials, vCenter RDU backup/spare-IP
  prerequisites); and a rough per-component timing table. Updated
  `README.md`, `web/src/nav.ts`, and `CLAUDE.md` to the new filename.

## v1.3.4 – 2026-09-21
- **Document the day-2 patching order for VCF Management Services
  components, and add `docs/20-depot-and-binary-management.md`.** Two
  related additions, both about a fleet already running VCF 9.x (not the
  initial 5.2/8.x → 9.x upgrade):
  - `docs/04-field-notes.md`'s "VCF Management Services Runtime" section
    gets a new entry with the full dependency chain for a maintenance
    patch (e.g. 9.1.0.x → 9.1.1), quoted verbatim from Broadcom's
    Lifecycle Management of VCF Components TechDocs: Fleet Lifecycle
    patches before anything else; VCF Operations never patches in
    parallel with other components; ESX hosts need VCF Operations and
    its License Servers patched first (Cloud Proxy/License Server patch
    automatically alongside VCF Operations); each VCF Management
    Services Runtime patches before the Identity Broker or Salt RaaS
    instance it hosts; VCF Automation patches before its migration
    service engine; a depot patch blocks every other component patch
    while in progress.
  - New guide `docs/20-depot-and-binary-management.md`: online vs.
    offline depot modes (only one connection ACTIVE at a time), download
    tokens vs. activation codes (activation code is mandatory for ESX
    binaries specifically), VCF Download Tool (VCFDT) command examples
    for install/upgrade/ESX binary downloads, and the Day-N manual
    binary upload requirement for a disconnected depot (Log Management,
    Real-time Metrics, VCF Operations for Networks, new domains). Added
    to `README.md`, `web/src/nav.ts`, and `CLAUDE.md`.

## v1.3.3 – 2026-09-21
- **Document licensing an air-gapped/isolated vCenter in `docs/05`.**
  New subsection under "Deploy License Server": vCenter 9.x can't fall
  back to a standalone license key when it has no path to any VCF
  Operations instance (symptom: "No licenses found," no manual key
  field, stuck in Evaluation mode). Per Broadcom KB 404155, centralized
  license management across disconnected sites isn't supported – each
  isolated segment needs its own VCF Operations instance *and* its own
  License Server (confirmed against Broadcom's License Server Overview:
  no single-vCenter exception exists), each carrying entitlement across
  the air gap via the same Business Services Console file exchange as
  the disconnected-mode steps above. Also clarifies that this doesn't
  mean standing up a new fleet – a standalone, unattached VCF Operations
  instance is a normal pattern, not an SDDC-Manager-orchestrated fleet.

## v1.3.2 – 2026-09-21
- **New guide: `docs/19-vvf-vs-vcf-feature-comparison.md`.** Summarized
  from Broadcom's official Sep 2026 "VCF 9.1.1 and VVF 9.1.1 Feature
  Comparison & Upgrade Paths" whitepaper (a ~200-row table) rather than
  scattered facts across other docs: what's entirely VCF-only (NSX, VCF
  Automation, VCF Operations for Networks, Private AI Services, Fleet
  Management/Lifecycle via VCF Operations, several VCF Operations
  sub-features), what's present in both with a caveat (Host Profiles/Auto
  Deploy not Fleet-Management-integrated in VCF, VVF's Storage/Network
  Service limited to VM Service/VKS), and what's a paid add-on regardless
  of tier (Avi, vDefend, SRM, Live Recovery Cloud, ACC). Flags an
  actionable deadline: Broadcom's legacy built-in VCF load balancer is
  usable only until **May 30, 2027** before requiring Avi licenses (KB
  439411). Added to `README.md`, `web/src/nav.ts`, and `CLAUDE.md`.

## v1.3.1 – 2026-09-21
- **Add the missing "how do I actually populate the repository" step to
  `docs/18-vmware-tools-productlocker.md`.** The doc covered pointing
  `/productLocker` at a shared path but not how to get VMware Tools
  content into that path in the first place. New "Populating and
  updating the shared repository" section: create-folder-and-chmod steps,
  the exact `vmtools/`/`floppies/` file list and `cp -r` commands from KB
  313876, and the update procedure (empty the folder, re-run the same
  steps, no re-pointing needed). Flagged as sourced from documentation
  rather than lab-verified, unlike the pointer-setting methods above it.

## v1.3.0 – 2026-09-21
- **Show the bare `domainjoin-cli leave` form directly in `docs/06`'s
  code block**, labeled alongside the credentialed form, instead of only
  describing it in the prose below.

## v1.2.9 – 2026-09-21
- **Mark `docs/06`'s bare-`leave` behavior as field-verified.** The
  claim that `domainjoin-cli leave` with zero arguments disjoins locally
  without contacting AD was sourced only from the man page; now noted as
  observed happening exactly this way on a live vCenter.

## v1.2.8 – 2026-09-21
- **Fix `docs/06`'s `domainjoin-cli leave` CLI example.** The shown
  command included a domain-name argument that doesn't belong to
  `leave`'s syntax (that's a `join`-only parameter) – per the actual man
  page, `leave` only optionally takes `[username [password]]`, no domain
  argument at all. Corrected the command and added an explicit note that
  running `leave` completely bare (no arguments) disjoins the appliance
  locally **without contacting AD at all**, distinct from the
  already-documented "credentials omitted" behavior.

## v1.2.7 – 2026-09-21
- **Convert `docs/17`'s three "Field-observed symptom" lead-ins to real
  `####` headers**, nested under "Always run the read-only check first"
  so they show up in the on-page nav, matching the header-hierarchy fix
  already applied to `docs/05`. `docs/16` and `docs/18` were checked and
  already used real headers throughout. No content changes.

## v1.2.6 – 2026-09-21
- **Document a Machine ID mismatch symptom in `docs/17`.** Field-observed:
  lsdoctor's read-only check can report a `MachineGuid` desync between the
  VMAFD service and the Likewise registry (and separately, `vpxd.cfg`).
  Per Broadcom KB 312479 this is not just diagnostic noise – it can block
  a 7.0.x → 8.0.x vCenter upgrade outright (`Exception occurred in
  postInstallHook` at Stage 2), and it's the same check VDT's own Machine
  ID Check validates. Added the full fix (offline snapshot first,
  `vmafd-cli get-machine-id`, `lwregshell` add/set, service restart) with
  exact commands quoted from the KB.

## v1.2.5 – 2026-09-21
- **Document decommissioned SRM/VLSR cleanup in `docs/17`.** A common,
  confirmable source of lsdoctor's generic "3rd party/Orphaned service
  registrations" warning: an old SRM/VLSR appliance that was
  decommissioned improperly or went unreachable before it could
  unregister itself. Added the field-observed symptom, other ways it
  shows up (VAMI SSL error, a specific vSphere Client connection-refused
  error, stale Client Plug-Ins entries), and the full three-step cleanup
  (vCenter MOB extension unregister, `lstool.py` CLI service-registration
  removal, VMDIR/LDAP solution-user removal as a last resort) per
  Broadcom KB 337576. Cross-linked from `docs/02-disaster-recovery.md`'s
  Convergence section, since this is exactly the kind of leftover an
  SRM/VLSR convergence workstream can surface.

## v1.2.4 – 2026-09-21
- **New guide: `docs/18-vmware-tools-productlocker.md`.** ProductLocker
  is the per-host symlink controlling where ESXi looks for the VMware
  Tools repository – left on its local default at scale, versions drift
  host-to-host. Covers both PowerCLI methods (Advanced Settings, needs a
  reboot; the MOB API via `ExtensionData`, doesn't) and why it needs
  re-verifying after every ESXi upgrade rather than treated as a one-time
  setup step (a confirmed-and-fixed ESXi 7.0 path-truncation bug, plus the
  general fact that a per-host advanced setting has no guaranteed survival
  across a reimage/reprovision). Lab-verified against the holodeck lab:
  confirmed no reboot is needed for the MOB API method, but found and
  documented two corrections to what secondary sources claim about it –
  the target folder must already exist first (a nonexistent path fails
  the task outright, it does not silently succeed), and a vSAN datastore
  target comes back as an internal canonicalized path rather than the
  friendly path that was set. Cross-linked from `docs/13` and `docs/14`'s
  post-upgrade validation (VMware Tools row) and `docs/15`'s vLCM
  migration "Before moving on" checklist. Added to `README.md`,
  `web/src/nav.ts`, and `CLAUDE.md`.

## v1.2.3 – 2026-09-21
- **Wording cleanup in `docs/04-field-notes.md`'s "Open items to
  confirm" section and matching historical CHANGELOG entries** (v0.5.2,
  v0.5.3, v0.5.4, v0.5.6).

## v1.2.2 – 2026-09-21
- **Follow-up cleanup pass on `docs/13`, `docs/14`,
  `docs/04-field-notes.md`, `docs/vxrail-addendum.md`, and `docs/17`.**
  `docs/13`'s pre-upgrade precheck section now describes only the SDDC
  Manager precheck and VDT; `docs/14`'s equivalent section points at VDT;
  `docs/04-field-notes.md` and `docs/vxrail-addendum.md` list only Dell's
  own pre-check tools; `docs/17`'s intro no longer contrasts VDT/lsdoctor
  against anything else. Matching wording cleaned up in the historical
  CHANGELOG entries too (v0.5.1, v0.5.4, v0.5.5, v1.1.1, v1.1.6, and
  today's own v1.2.1 entry).

## v1.2.1 – 2026-09-21
- **New guide: `docs/17-vdt-and-lsdoctor-diagnostics.md`.** Both are
  self-service diagnostic tools – consolidated rather than split, since
  VDT (general appliance health
  sweep: DNS/NTP/disk/certs/AD-LookupService/services/VCHA) and lsdoctor
  (deeper Lookup Service/SSO/vmdir repair) are meant to be used in
  sequence. Pulled the existing VDT walkthroughs out of `docs/07` and
  `docs/13` into this one reference (both now link to it instead of
  duplicating the steps). Added the full lsdoctor flag table plus, per a
  fresh Broadcom KB pull: **every lsdoctor repair mode requires a
  `service-control` restart afterward** (not an appliance reboot, but a
  vCenter/PSC management-plane outage), with the exact restart scope
  quoted per flag (`-t` and `-p` are site-/LB-wide, not single-node) –
  something to plan a maintenance window around, not assume is
  consequence-free. Also documented a field-observed "Node In Multiple
  Sites" failure and its tool-provided fix. Cross-linked from
  `docs/04-field-notes.md` and `docs/06-iwa-ldaps-migration.md`; added to
  `README.md`, `web/src/nav.ts`, and `CLAUDE.md`.

## v1.2.0 – 2026-09-21
- **Expand `docs/16-vcenter-proxy-configuration.md`.** It shipped thin;
  added: the `wget`-vs-`curl` distinction behind why proxy handling used
  to be inconsistent (KB 373713), a complete worked `config.json` example
  for the 9.x method (all three protocol objects plus a mixed
  domain/CIDR `no_proxy` list), a `python3 -m json.tool` validation step
  to catch a broken edit before assuming it took effect, and a
  "Verifying the proxy is actually reachable" section with KB 373713's
  `curl`/`wget` test commands – explicitly scoped as testing the proxy
  server's own reachability, not confirmation that vCenter's app-level
  config is being read.

## v1.1.9 – 2026-09-21
- **New guide: `docs/16-vcenter-proxy-configuration.md`.** Configuring the
  vCenter appliance's own outbound proxy turned out to have two
  incompatible methods depending on major version – 7.0.x/8.0.x uses
  `/etc/sysconfig/proxy` (VAMI GUI or manual file edit, KB 370265); 9.x
  uses a different JSON file, `/var/lib/vmware-envoy-system-proxy/config.json`,
  and explicitly warns against touching the old file (KB 402684). The 9.x
  VAMI UI's proxy validation is also broken and rejects CIDR exclusions,
  making the JSON file the only reliable path there. Added to
  `README.md`, `web/src/nav.ts` (Reference band, all three tracks), and
  `CLAUDE.md`'s file layout table; cross-linked from a new gotcha bullet
  in `docs/04-field-notes.md`'s "NSX and vCenter" section.

## v1.1.8 – 2026-09-21
- **Lab-verify the `Get-VDSwitch` spot-check line in `docs/13`.** Ran
  against the holodeck lab (PowerCLI 13.5.1, vCenter 9.1.1) – returned
  clean `Name`/`Version`/`NumUplinkPorts`/`NumPorts` output per switch,
  `Version` confirmed as a plain string. Upgraded the callout from
  Untested to Lab-verified.

## v1.1.7 – 2026-09-21
- **Wording fix in `docs/vxrail-addendum.md`'s hardware-lifecycle table.**
  The row naming VxRail Manager's replacement now matches the rest of the
  doc, which already correctly uses **VxRail Operations Manager (VOM)**.

## v1.1.6 – 2026-09-21
- **Wording cleanup across `docs/13`, `docs/14`, `docs/vxrail-addendum.md`,
  and `docs/04-field-notes.md`.** `docs/13`'s pre-upgrade precheck section
  now covers the SDDC Manager precheck and VDT only. The `docs/13` timing
  table is attributed to general field experience and planning guidance
  rather than any single source. **VDT** keeps its full name, commands,
  and citation (KB 344917) throughout, unaffected by this pass. Matching
  historical CHANGELOG entries (v0.5.1, v0.5.4, v0.5.5, v1.1.1) updated
  for consistency.

## v1.1.5 – 2026-09-21
- **Convert `docs/05`'s upgrade-step lead-ins to real markdown headers.**
  The numbered steps in Walkthrough A and Walkthrough B (Pre-upgrade,
  Apply the upgrade, Deploy the Primary node, etc.) were bold text, not
  headings, so they were invisible to the page's on-this-page navigation.
  Converted them to `###` headers (APUAT stays nested as `####` under
  "1. Pre-upgrade") so the on-page nav reflects what's actually in the
  doc. No content changes.

## v1.1.4 – 2026-09-21
- **Expand the APUAT procedure in `docs/05` and add the field-verified
  offline-cluster gotcha.** The Pre-Upgrade Readiness Assessment Tool step
  was a single line; broken out into its own "Pre-Upgrade Readiness
  Assessment Tool (APUAT)" subsection with the full PAK download/install
  steps, report retrieval, and what the System Validation Checks and
  Removed/Disconnected Metrics tabs mean. Field-verified: running APUAT
  against an **offline** cluster silently produces an empty
  Removed/Disconnected Metrics tab (reads as "nothing affected" rather
  than an error) – it must be run against the online cluster. Added as a
  callout in `docs/05` and a new entry in `docs/04-field-notes.md`.

## v1.1.3 – 2026-09-21
- **Strengthen `docs/05`'s cluster-network-topology citation with a
  genuinely VCF 9-branded source.** Checked whether a VCF 9 copy of the
  Aria Operations cluster-networking-requirements page exists –
  it doesn't; VCF Operations is Aria Operations rebranded at the code
  level and this is one of the places VCF 9's docs still point back at
  the source product's own tree. Added KB 397782 ("VCF Operations 9.0
  Sizing Guidelines," already in this doc's Sources) as a corroborating
  VCF-9-specific source: matches the < 5ms latency figure and adds a
  separate < 10ms (peaks to 15ms) datastore-latency figure plus a
  per-cluster-size bandwidth table instead of a flat floor.

## v1.1.2 – 2026-09-21
- **Add a network-topology check to `docs/05`'s fresh-vs-in-place
  decision.** Analytics cluster nodes are only supported on a single
  Layer 2 network/subnet (Broadcom TechDocs: *"A stretched Layer 2 or
  routed Layer 3 network is not supported"*, plus a 5ms RTT / 1gbps
  bandwidth floor between nodes) – applies identically to VCF Operations,
  not just 8.18. An already-non-compliant existing cluster is a strong
  signal toward fresh install, since in-place carries the layout forward
  as-is. Added as its own subsection plus a new comparison-table row.

## v1.1.1 – 2026-09-20
- **Add validation-tool steps: VDT and lsdoctor.** Both are Broadcom-
  maintained, KB-distributed diagnostic scripts, added where they fit the
  existing flow rather than as a bolted-on reference list:
  - **VDT (VCF Diagnostic Tool for vSphere)** – new "Validate with VDT
    before you start" section in `docs/07` (no SDDC Manager fleet precheck
    exists on that path, so this is the closest equivalent: DNS, NTP, disk
    space, certs, AD/Lookup Service, VCHA), and a pointer alongside
    the precheck section in `docs/13` (self-service, run it yourself
    ahead of time).
  - **lsdoctor** – new "Validate SSO/Lookup Service health with lsdoctor"
    step in `docs/06`, right after adding the AD-over-LDAPS identity
    source and before the permissions re-verification, using its
    read-only `-l` check. Its more invasive repair modes need the same
    same-instant-across-the-SSO-domain snapshot the doc's own backup
    section already covers. Also added a general pointer under
    `docs/04`'s "Identity Broker / VCF SSO" field notes.

## v1.1.0 – 2026-09-20
- **Give `docs/07` a proper "Backup, before touching anything" section**
  instead of a single thin bullet. Checked against Broadcom's own
  prerequisites page first: this upgrade type only requires a snapshot,
  not the file-based/VAMI backup `docs/06` treats as mandatory – a real
  structural difference (this upgrade deploys a brand-new appliance and
  leaves the old one intact, so the old appliance itself is the primary
  fallback; `docs/06`'s in-place SSO change has nothing else to fall back
  to). Added TechDocs' own failure-recovery statement ("delete the newly
  deployed vCenter appliance, and restore the vCenter appliance from
  backup") and cross-linked it to the "After cutover" rollback section.

## v1.0.9 – 2026-09-20
- **Document powering the old appliance back on as a rollback path in
  `docs/07`, with the destructive gotcha attached.** It only exists
  because the two-stage installer deploys a brand-new appliance and
  leaves the old one powered off but not deleted – not available for an
  in-place, single-appliance mechanism. Broadcom KB 313288 documents that
  powering the old appliance back on while still network-connected
  **deletes the new one** (the opposite of a rollback), but that KB only
  explicitly covers RDU, not this doc's plain GUI/CLI path – flagged as
  plausible-but-unconfirmed for the plain path rather than asserted,
  since this doc's own intro already calls it "the same underlying
  two-stage migration mechanism."

## v1.0.8 – 2026-09-20
- **Fix a real inaccuracy: VAMI does not drive vCenter version upgrades,
  major or RDU.** `docs/07-vcenter-manual-upgrade.md` used to say vCenter
  "is upgraded the traditional way, from its own installer, VAMI, or the
  CLI" – wrong, and traced back to a real mix-up (a colleague asked whether
  major upgrades are now possible from VAMI; researched it and they
  aren't). Added a "Not VAMI – a common mix-up" section: major upgrades
  are GUI-installer or CLI-installer only (per Broadcom TechDocs' listing),
  RDU is driven from the **vSphere Client's Update Planner** (not VAMI –
  Broadcom KB 313288 explicitly warns against running RDU and VAMI at the
  same time, which only makes sense if they're separate mechanisms), and
  9.1's new "vCenter quick patch" (VAMI-driven) is scoped to security
  patches, not version upgrades. Fixed the same loose "VAMI / installer"
  phrasing in `docs/14-standalone-vvf-upgrade.md`'s vCenter step.

## v1.0.7 – 2026-09-19
- **Lab-verify `docs/15`'s PowerShell script section, fix a bug in
  Broadcom's own README.** Downloaded the real
  `VcfBaselineClusterTransition.ps1` release and ran it against the
  holodeck lab's SDDC Manager. `-Connect`, `-ShowBaselineResources`, and
  `-ShowImagesInVcenter` all worked and returned correct results. Found
  and fixed:
  - The upstream README's own compliance-check example uses
    `-WorkloadDomain`, a parameter the script doesn't actually define –
    only `-WorkloadDomainName` exists (confirmed by reading the script's
    `Param()` block). Fixed the copied example.
  - `Install-Module -Name VCF.PowerCLI` fails with an Authenticode
    publisher mismatch against an existing `VMware.PowerCLI` install (the
    VMware→Broadcom code-signing rebrand) – documented the
    `-SkipPublisherCheck` fix.
  - `VCF.PowerCLI` actively conflicts with a co-installed
    `VMware.PowerCLI` (the module this repo's other snippets use) – noted
    as a real gotcha if both are ever needed in the same session.
  - `-CreateHostRemediationOptionsFile` is fully interactive with no
    unattended path at all, despite being an ordinary-looking CLI flag –
    confirmed it hangs on stdin and explicitly refuses `-Silence`.
  Added a non-interactive `-Connect -JsonInput` example (confirmed
  working) as an alternative to the interactive prompt.

## v1.0.6 – 2026-09-19
- **New guide: `docs/15-vum-to-vlcm-migration.md`.** vLCM baselines aren't
  supported on VCF 9.0+, and this prerequisite was previously just a bare
  line in `docs/13`'s prerequisites table and the VxRail addendum's vLCM
  row, with no procedure of its own – promoted per the "promote a topic to
  its own `docs/NN-*.md`" rule (GitHub issue #1). Covers both mechanisms:
  the `VcfBaselineClusterTransition.ps1` PowerShell script (VCF, SDDC
  Manager-driven, sourced from the script's GitHub repo README) and the
  native vSphere Client wizard (standalone VVF, no SDDC Manager), plus two
  real gotchas – a documented extraction failure on hosts with ISO-upgrade
  history (Broadcom KB 407728) and NSX-enabled-cluster-specific caveats
  (credited to ITQ's own published write-up). Cross-linked from
  `docs/13`, `docs/14`, and `vxrail-addendum.md`; added to
  `web/src/nav.ts`, `README.md`, and this file's file-layout table.
  Verified the Astro build stays clean with the new nav entry before
  pushing.

## v1.0.5 – 2026-09-19
- **Make GitHub Issues the primary issue tracker, to match `origin`.**
  GitLab now only serves as a secondary push target and the internal Pages
  mirror – it's no longer where issues get filed. Updated CLAUDE.md's
  GitHub issues discipline and Git remotes sections accordingly.

## v1.0.4 – 2026-09-19
- **Pin the exact Broadcom Support Portal path for the vSAN File Service
  download, and flag it's six files, not one OVA.** Search **Cloud
  Foundation** → select the release → **VMware vSAN** product page →
  **Drivers & Tools** tab → **VMware vSAN File Services Appliance** section
  – confirmed via screenshot against a real download for 9.1.1.0. The
  section lists the `.ovf` plus `.mf`/`.cert` signature files and three
  separate `.vmdk` disks (cloud-components, log, system); all six need to
  land in the same folder before pointing the wizard's file picker at the
  `.ovf`, or deployment fails partway through.

## v1.0.3 – 2026-09-19
- **Call out the manual OVA download for vSAN File Service upgrades.** The
  "vSAN File Service in detail" section described the Automatic/Manual
  choice in the upgrade wizard but didn't flag that Manual mode is just a
  file picker – it doesn't fetch or point at the OVA, so it has to be
  downloaded from the Broadcom Support Portal ahead of time, and Automatic
  needs depot/internet reachability that a restricted environment may not
  have. A real, if not complicated, trip-up.

## v1.0.2 – 2026-09-19
- **Add a vDS version check to the post-upgrade PowerCLI spot-check.** The
  checklist already listed "vSphere Distributed Switch – upgrade vDS
  versions" as an item, but the script didn't check it. Added a
  `Get-VDSwitch` line, marked **Untested** – not yet run against a live
  vCenter, unlike the rest of that script's lines.

## v1.0.1 – 2026-09-19
- **Fix "this lab" → "my lab" in the two lab-verified PowerCLI callouts.**
  The docs are authored in Paul's voice; referring to his own holodeck lab
  as "this lab" read as if someone else were narrating it.

## v1.0.0 – 2026-09-19
- **Make `origin` point to GitHub instead of GitLab.** Plain `git push`/
  `git pull` now default to the public GitHub repo. Renamed remotes
  (`origin` → `gitlab`, `github` → `origin`), re-pointed `main`'s upstream
  to `origin/main`, and updated the `pushall` alias to `git push origin &&
  git push gitlab`. GitLab stays primary for ITQ-internal **issue
  tracking** only – that didn't change, just the push target. Updated
  CLAUDE.md's Git remotes table and the GitHub issues discipline section's
  cross-reference to match.

## v0.9.9 – 2026-09-19
- **Lab-verify the two PowerCLI scripts added in v0.9.7, fix what broke.**
  Ran both against the holodeck lab (PowerCLI 13.3.0, vCenter/ESXi 9.1.1),
  including building throwaway VSS port groups to actually exercise
  `08-vss-to-vds-migration.md`'s inventory logic (the lab's real cluster is
  VDS-only). Found and fixed two real bugs, not lab quirks:
  - `Get-VMHostNetworkAdapter -VMKernel` throws outright on ESXi 9.1.1
    (`Requested value 'vnetworking' was not found.`) – a new-in-9.1
    VMkernel service type this PowerCLI version's enum doesn't recognize,
    breaking the cmdlet for every adapter on the host. Replaced with a
    direct `HostSystem.Config` read in `08-vss-to-vds-migration.md`.
  - `Get-VsanClusterConfiguration` has no `DiskFormatVersion` property in
    this PowerCLI version at all. Replaced with `Get-VsanDiskGroup` (which
    does carry it, per host/disk group) in
    `13-vcf-upgrade-sequence.md`'s post-upgrade validation spot-check.
  Both scripts' callouts updated from "Untested" to "Lab-verified
  2026-09-19", with call-outs on what still isn't covered (VSS-backed
  VMkernel `PortGroup` resolution, and populated NIC-teaming uplinks –
  the lab's throwaway switch had no physical uplink to test against).

## v0.9.8 – 2026-09-19
- **Flag untested PowerCLI snippets.** Added an "Untested" callout above the
  scripts in `08-vss-to-vds-migration.md` and `13-vcf-upgrade-sequence.md`
  (v0.9.7) – neither has run against a live vCenter yet. Standing policy
  going forward: any posted code not yet field-verified gets this callout
  until it's confirmed working (field or lab), per author direction.

## v0.9.7 – 2026-09-19
- **Add PowerCLI snippets to the steps that had none.** `08-vss-to-vds-migration.md`'s
  VSS inventory step had no scriptable path at all (there is no vCenter
  export API for standard switches, unlike `Export-VDPortGroup` on a VDS) –
  added a PowerCLI script covering port groups, VLAN, security policy,
  teaming, MTU, and VMkernel adapters, as its own `### Inventory script
  (PowerCLI)` subsection rather than buried under a bullet. Also added a
  build/VMware-Tools/vSAN-on-disk-format PowerCLI spot-check to the
  post-upgrade validation checklists in `13-vcf-upgrade-sequence.md` and
  `14-standalone-vvf-upgrade.md`. Left the rest of `docs/` as-is – most
  remaining steps are genuinely GUI- or vendor-tool-driven (SDDC Manager,
  Avi Controller, Dell RPS) with no Broadcom-documented CLI/API equivalent
  to verify against.

## v0.9.6 – 2026-09-18
- **Fix every internal doc-to-doc link on the live site.** `astro.config.mjs`'s
  link rewriter built hrefs as `${BASE}/docs/<slug>/`, and both deploy
  targets set `SITE_BASE` to a value with **no trailing slash stripped**
  (GitHub Pages: `/`; GitLab Pages: a path prefix) – so on a root deploy
  the result was `//docs/<slug>/`, a **protocol-relative URL** the browser
  resolves as host `docs` (`ERR_NAME_NOT_RESOLVED`) instead of a
  same-origin path. This broke every markdown cross-link and code-span
  auto-link between docs on both live deploys, not just the two new
  track docs that surfaced it. Fixed by stripping trailing slashes from
  `BASE` before building hrefs, mirroring `lib/path.ts`'s existing
  `withBase()`. Verified against both `SITE_BASE=/` (GitHub Pages) and a
  `SITE_BASE=/<project>` prefix (GitLab Pages).

## v0.9.5 – 2026-09-18
- **Split `01-overview.md`'s phase-by-phase content into two track-specific
  docs.** Both the `/vcf/` and `/vvf/` landing pages led with the same
  giant `01-overview.md` "Overview" card, so filtering the rest of the
  grid by track didn't actually stop either reader from hitting the same
  wall of text. New `docs/13-vcf-upgrade-sequence.md` (the full 9-phase
  spine, prerequisites, conditional phases, post-upgrade validation,
  cleanup) and `docs/14-standalone-vvf-upgrade.md` (the 6-step manual
  procedure) now hold that content; `01-overview.md` is a lean shared
  router (confirm a path, pin a build, pick a track). Both new docs are
  placed right after `01-overview` in `web/src/nav.ts`'s `NAV` array with
  `tracks: ['vcf']` / `['vvf']` respectively, so each track's landing page
  now leads with its own dedicated procedure doc instead of the shared
  one. Every cross-reference into the old anchors (`#phase-N-...`,
  `#vvf-confirm-whether-...`, `#conditional-phases-...`, etc.) across
  `docs/02` through `12`, `vxrail-addendum.md`, and `README.md` updated to
  point at the new docs.

## v0.9.4 – 2026-09-18
- **Hold the standalone-vSphere track back off the live site.** It has no
  content of its own yet – `docs/12-vsphere-standard-upgrade.md` is just a
  pointer into the standalone-VVF procedure – so shipping a `/vsphere/`
  landing page felt like an empty track. Excluded
  `12-vsphere-standard-upgrade.md` from the `web` content collection
  (`web/src/content.config.ts`), dropped its `nav.ts` entry and its picker
  card on `index.astro`, and removed the now-dead `web/src/pages/vsphere.astro`
  route and the dangling `/vsphere/` cross-links on the `vcf.astro` /
  `vvf.astro` landing pages. The doc file itself stays in the repo
  (still readable on GitHub/GitLab); each excluded spot has a comment
  pointing at the others so the track is easy to bring back once it has
  real content.

## v0.9.3 – 2026-09-18
- **Split the guide into three tracks: full VCF, standalone VVF, and a new
  standalone-vSphere track.** The site's flat card grid tried to serve
  every reader at once; now `/vcf/`, `/vvf/`, and `/vsphere/` landing
  pages each show only the docs relevant to that situation, via a new
  required `tracks` field on `web/src/nav.ts`'s `NavItem`. `index.astro`
  becomes a track picker, with the previous full grid demoted to a
  collapsed "Browse all docs" fallback. New shared `NavCard.astro`
  component avoids duplicating card markup three times over.
  New: `docs/12-vsphere-standard-upgrade.md` – a thin landing doc for the
  standalone-vSphere track. Broadcom documents the *same* upgrade
  procedure for plain vSphere as for standalone VVF (License Server
  included, per Broadcom's "Upgrading vSphere 8 and Optionally vSAN and
  Aria Operations 8 to 9.1"), so this doc routes into the existing
  standalone-VVF section of `01-overview.md` rather than inventing a
  separate, undocumented spine. `CLAUDE.md` and `README.md` updated to
  frame the repo around three tracks instead of a VCF/VVF split, and the
  file-layout tables brought up to date with `docs/08-11` (merged
  previously but not yet listed there).

## v0.9.2 – 2026-09-18
- **Promote three conditional-phase sections out of `01-overview.md` into
  their own docs.** Per the promotion rule, each had grown past a table
  row plus a short subsection: `docs/09-avi-license-hub-upgrade.md` (Avi
  Load Balancer + License Hub, before SDDC Manager),
  `docs/10-nsx-edge-finalize.md` (NSX Edge cluster upgrade + finalize,
  after the host phase), and `docs/11-log-management-migration.md` (VCF
  Operations for Logs to Log Management 9.1, after NSX finalize).
  `01-overview.md`'s conditional-phase table, TOC, and companion-docs list
  now link out instead of carrying the full detail; `web/src/nav.ts` and
  `README.md` updated to match.

## v0.9.1 – 2026-09-18
- **`docs/01-overview.md`: document the VSS→VDS prerequisite for
  standalone VVF extending to full VCF.** New note in the "VVF: confirm
  whether VCF Management Services is even in scope" section – VVF itself
  has no distributed-switch requirement, but full VCF does, for two
  independent reasons: NSX 4.0+ (shipped in VCF 9) only supports VDS for
  ESXi transport nodes (N-VDS removed), and SDDC Manager / VCF Operations
  Fleet Management's workload-domain automation only creates/manages
  clusters on VDS, with no VSS option. A VSS-based standalone VVF fleet
  heading toward full VCF needs this scoped as its own prerequisite step.

## v0.9.0 – 2026-09-18
- **`docs/06-iwa-ldaps-migration.md`: fix the CLI Leave AD fallback to
  actually reach Active Directory.** The documented command
  (`domainjoin-cli leave <DomainName.com>`, no credentials) only disjoins
  the appliance locally – per the `domainjoin-cli` man page, *"If no
  credentials are specified, the machine will no longer behave as a member
  of domain but its machine account will remain enabled in AD."* Adds
  `<username> <password>` to the documented command and a note that even
  with credentials the tool only disables the AD object, not deletes it.
  Step 7 (cleanup) reworded to state plainly it's required regardless of
  which method (UI or CLI) was used, not just a tidiness step.

## v0.8.9 – 2026-09-18
- **`docs/06-iwa-ldaps-migration.md`: correct the Leave AD error root
  cause, link every Source inline.** Follow-up to v0.8.8 – field-verified
  the actual error text is `Idm client exception: Error trying to leave AD,
  error code [11]`, and field-confirmed the cause is an unsupported
  down-level username format (`DOMAIN\user`), not a missing AD delegated
  permission. Per Broadcom KB 399350 (documented for the join operation,
  now confirmed to apply on leave too): use `user@domain` (UPN format)
  instead. The delegated-rights note from v0.8.8 is kept as a secondary
  check, not the primary cause. Also adds an inline link at every point a
  KB/TechDocs source is cited in the body, not just in the trailing
  Sources list.

## v0.8.8 – 2026-09-18
- **`docs/06-iwa-ldaps-migration.md`: fix step ordering for same-AD-domain
  migrations, document AD-leave rights.** Field-reported: adding the
  AD-over-LDAPS identity source while the IWA source for the same domain
  still exists fails with "connection already exists" (per Broadcom
  KB 316596, vCenter SSO doesn't allow two identity sources against one AD
  domain at once). Reordered steps 2-4: confirm a
  `administrator@vsphere.local` fallback login works, remove IWA, then add
  and verify LDAPS immediately after, instead of add-then-remove. Also adds
  a "Required rights" note to the Leave AD step – field-reported "Unable to
  leave: insufficient rights" traces to the AD-side delegated
  create/delete-computer-object permission on the target OU (KB 322859),
  separate from the vCenter-side SystemConfiguration.Administrators
  requirement.

## v0.8.7 – 2026-09-18
- **`docs/04-field-notes.md`: add per-APIC-train version support for the
  ACI/vSphere 8/9 entry.** Follow-up to v0.8.6 – the earlier entry flagged
  the per-cell certification grid as not extractable from the rendered page
  text; pulled it from the underlying `v-yes`/`v-no` cell data instead.
  vSphere 8.0 is supported on APIC 5.2(8), 5.3(1)-5.3(2), not 6.0(1)-6.0(2)
  (a gap in Cisco's own matrix), then 6.0(3) onward. VCF (vSphere) 9.0 is
  supported starting only at APIC 6.2(2)-6.2(3) - no earlier train, even
  ones that already support vSphere 8.0.

## v0.8.6 – 2026-09-18
- **`docs/04-field-notes.md`: document Cisco ACI (APIC/VMM) vSphere 8/9
  interop constraints.** New entry in "Open items to confirm" – VDS-based
  VMM domain integration is gated by Cisco's own ACI Virtualization
  Compatibility Matrix independent of the VCF interop matrix, quoting the
  matrix verbatim: VDS is required for every vSphere version including 9.0
  (listed there as "VCF (vSphere) 9.0"), and AVE (ACI Virtual Edge) is a
  confirmed hard blocker for both vSphere 8.0 and VCF 9.0, not just
  deprecated. Flags the per-APIC-train certification grid as not yet
  captured – it renders as interactive tooltips, not extractable text.

## v0.8.5 – 2026-09-17
- **`docs/04-field-notes.md`: document KB 455842 (Day-0-only worker nodes
  don't rightsize after a 9.1 → 9.1.1+ patch).** New "VCF Management
  Services Runtime" section – a brownfield patch from 9.1 to 9.1.1+ doesn't
  reconcile worker sizing for a management domain that hasn't had Log
  Management or Real-time Metrics added yet, leaving it on larger pre-patch
  worker VMs. Documents Broadcom's `rightsize-day0-workers.sh` remediation
  script and its worker-rollout/maintenance-window caveat.

## v0.8.4 – 2026-09-16
- **Add "rename the old vCenter appliance" step to `docs/07-vcenter-manual-upgrade.md`.**
  New section before Stage 1: rename the outgoing appliance first so the
  new appliance can be given the correct destination name at deployment
  time (Stage 1 step 5) instead of renaming it after cutover, and so the
  old and new appliances don't briefly share a name once the old one is
  powered off but not yet deleted.

## v0.8.3 – 2026-09-16
- **Fix Stage 2 step order in `docs/07-vcenter-manual-upgrade.md`.**
  Field-verified during a live Stage 2 walkthrough: the pre-upgrade check
  runs *after* reconnecting to the source appliance and source ESX
  host/vCenter, not before. The doc had them in the opposite order.

## v0.8.2 – 2026-09-16
- **Group guides into flow bands, tag VCF/VVF applicability.**
  `web/src/nav.ts`, the README Contents table, and CLAUDE.md's file-layout
  table now group each `docs/NN-*.md` guide by where it slots into the
  upgrade flow (pre-upgrade prep, phase guide, post-upgrade, reference,
  hardware addendum) instead of a flat "Guide" label, matching
  `VCF9-DeploymentPlanning`'s convention. Each guide also carries a
  VCF/VVF applicability tag, since VCF Management Services is optional for
  VVF and some guides (Identity Broker migration, the standalone vCenter
  manual upgrade) are scoped to one licensing model. Also fixes CLAUDE.md's
  file-layout table, which was missing docs 05–07.

## v0.8.1 – 2026-09-15
- **Shrink the landing-page hero.** The full-height hero (large title +
  intro paragraph + CTA button) read as if it were the whole site's
  identity, when it's really just the one guide in the new "VMware Docs"
  hub. Replaced with a one-line compact banner (`.hero--compact`) – eyebrow
  plus a single headline – so the guide-cards grid gets top billing.

## v0.8.0 – 2026-09-15
- **Repo goes public.** Dropped the "internal, private" / "ITQ Consulting
  Services" framing across `README.md`, `CLAUDE.md`, `docs/01-overview.md`,
  and the site (header, footer, landing page, PDF cover) in favor of plain
  **ITQ**. Site-wide brand renamed **VMware Docs** – this repo's content is
  its first section, with room for future non-upgrade, non-VCF-specific
  VMware guides without another rebrand.
- **New public deploy target.** `.github/workflows/pages.yml` builds and
  publishes to **GitHub Pages** under the custom domain in the new
  `web/public/CNAME` (`docs.hollebollevsan.nl`) – the `github` remote is no
  longer just a private backup mirror. Internal GitLab Pages
  (`.gitlab-ci.yml`) is unaffected and continues serving ITQ-internal use.
  `web/astro.config.mjs`'s comment updated to describe both deploy targets.
- Header's repo/feedback links repointed from the internal GitLab project
  to the public GitHub repo (issues, changelog blob link).
- **Explicit no-customer-data-with-Claude rule** added to `CLAUDE.md` and
  `docs/01-overview.md`'s Customer data hygiene section – a plain
  statement, appropriate for a public reader, that real customer names,
  IPs, hostnames, or credentials are never entered into a Claude session
  while working on this repo.

## v0.7.1 – 2026-09-15
- **Fix header/footer bleeding onto every printed page.** `.site-header`
  and `.site-footer` are `position: sticky` for normal browsing, and
  Chrome's print engine repeats sticky/fixed elements on every physical
  page instead of placing them once – the ITQ footer band was overlapping
  the tail of the doc content on page 1 of the "Print / Save as PDF"
  output. Fixed by hiding both elements wholesale in `@media print` rather
  than only their header-nav-links/footer-meta sub-pieces. Verified via a
  real `@media print`-emulated render (not just CSS review): both computed
  to `display: none`, and a Chromium print-to-PDF came out clean.

## v0.7.0 – 2026-09-15
- **Replaced the rasterized per-doc PDF download with native browser
  print.** The `html2pdf.js`/`html2canvas` approach kept hitting layout
  bugs (v0.6.9's page-break fix wasn't enough) because it fundamentally
  rasterizes the page into one image and slices it, rather than laying out
  real text. The **Print / Save as PDF** button on each doc page now just
  calls `window.print()`, reusing the site's existing `@media print` rules
  (`site.css`) – real text, correct pagination, small files, no CDN
  dependency. One extra click (the browser's print dialog) in exchange for
  actually-correct output. Removed the `html2pdf.js` CDN script and all
  the theme-forcing/canvas-slicing JS that came with it.

## v0.6.9 – 2026-09-15
- **Fix ugly page breaks in the per-doc PDF download.** The `html2pdf.js`
  slicer was cutting mid-table, mid-code-block, and mid-list-item since it
  only knew about `mode: ['css', 'legacy']` with no elements to avoid
  splitting. Added a `pagebreak.avoid` list (`pre`, `table`, `tr`,
  `blockquote`, `h1`–`h4`, `li`, `img`) so those elements now move to the
  next page as a whole instead of splitting across the boundary.

## v0.6.8 – 2026-09-15
- **Removed the whole-guide `/guide-pdf/` print page** and its header
  link – superseded by the per-doc **Download PDF** button on each guide
  page (v0.6.7), which is the workflow actually wanted. The local
  `npm run pdf` generator (`web/scripts/generate-pdf.mjs`) still covers
  the whole-guide-as-one-file case.

## v0.6.7 – 2026-09-15
- **Per-doc "Download PDF" button.** Each guide page
  (`web/src/pages/docs/[...slug].astro`) now has a button that generates
  and downloads *that single doc* as an actual PDF file straight to the
  browser's Downloads folder – no print dialog, no server/CI involved.
  Client-side via `html2pdf.js` (CDN, loaded on first click only), forcing
  light theme for the capture regardless of the viewer's current scheme.
  Verified end to end: `01-overview.md` → a correctly paginated 21-page
  PDF. Complements, rather than replaces, the whole-guide
  `/guide-pdf/` print page and the local `npm run pdf` generator.

## v0.6.6 – 2026-09-15
- **Live on-site printable guide.** New `web/src/pages/guide-pdf.astro`
  (`/guide-pdf/`), a single flattened page with every `NAV`-ordered doc in
  sequence and a page-break between each, plus a "Print / Save as PDF"
  button that calls the browser's own print. Entirely client-side – no
  build-time Chromium needed, so unlike `npm run pdf`
  (`web/scripts/generate-pdf.mjs`) this actually runs live on GitLab
  Pages. Linked from the site header (new **PDF** entry next to Search/
  Docs). Documented in `README.md`.

## v0.6.5 – 2026-09-15
- **Field-verified: GUI installer "invalid SSO credentials" gotcha.**
  `docs/07-vcenter-manual-upgrade.md` gets a new Stage 1 troubleshooting
  subsection covering seven failure modes that all produce the identical
  error at "Connect to source appliance" (clock skew, IP-vs-FQDN against
  the Machine SSL cert's SAN, custom SSO domain suffix, account lockout,
  credential-entry artifacts, and reading the real reason from the source
  appliance's own STS log). `docs/04-field-notes.md` gets a short
  cross-linked entry recording the confirmed root cause from a live
  engagement: a customized SSO domain suffix typed incorrectly, with every
  other candidate (reachability, cert thumbprint, root, SSO password,
  clock skew) independently ruled out first.

## v0.6.4 – 2026-09-15
- **`docs/07-vcenter-manual-upgrade.md`: CLI-driven upgrade alternative.**
  New section covering `vcsa-deploy` (the CLI installer bundled on the same
  ISO as the GUI wizard) as the closest supported "point it at the OVA
  file" alternative to Stage 1/Stage 2 of the interactive GUI upgrade:
  JSON template location, the `image` field pointing at
  `vcsa/VMware-vCenter-Server-Appliance-*_OVF10.ova`, the ASCII-only
  caveat, and the `--verify-template-only` / `--precheck-only` / upgrade
  command sequence. Explicitly distinguishes this from manually running
  "Deploy OVF Template" in the vSphere Client, which Broadcom TechDocs
  document only as the fresh-install flow, not a supported upgrade path.

## v0.6.3 – 2026-09-15
- **Customer-handoff PDF export.** `web/scripts/generate-pdf.mjs`
  (`npm run pdf`, new devDependencies `playwright` + `pdf-lib`) builds the
  site, renders a cover page plus every `NAV`-ordered doc through headless
  Chromium, and merges them into `web/dist-pdf/vcf-upgrade-guide.pdf` – a
  single file that can be handed to a customer, since the GitLab Pages site
  itself is internal-only. Local/on-demand only, not wired into
  `.gitlab-ci.yml` (the Pages runner is a bare shell executor with no
  Chromium). Added a `@media print` block to `site.css` (forces light
  scheme, drops header nav/sidebar/TOC/pager/copy-buttons) so the same
  rules also work for a reader's manual browser print-to-PDF. Documented
  in `README.md`.

## v0.6.2 – 2026-09-15
- **`docs/05-operations-modernization.md` clarification.** Explicit note in
  the in-place upgrade walkthrough's "Apply the upgrade" step: install the
  PAK against the running cluster, don't manually bring it online first –
  the Offline → Online transition happens automatically as part of the
  update. Also clarifies the separate manual take-offline/bring-online
  sequence applies only to the re-IP sub-procedure.

## v0.6.1 – 2026-09-15
- **New `docs/07-vcenter-manual-upgrade.md`** (issue #23). Manual GUI
  upgrade walkthrough for a standalone vCenter (no Fleet Management):
  Stage 1 (deploy the new appliance with a temporary network) and Stage 2
  (migrate data, cut over), plus the prerequisites (backup/snapshot, port
  22/443, DRS automation level, DNS/DHCP). Leads with the vCenter-specific
  back-in-time compatibility finding – 8.0 U3j and later has no path to any
  9.1.0.x or 9.0.x build, only to 9.1.1.0 (KB 448135, Upgrade Path tool) –
  and flags an unresolved discrepancy against the GUI installer TechDocs
  page's own "9.0 or later" wording, recommending validation before a
  production run. Cross-linked from `01-overview.md` (the VVF manual-upgrade
  path and the back-in-time callout), the README contents table, and
  `web/src/nav.ts`.

## v0.6.0 – 2026-09-14
- **New `docs/06-iwa-ldaps-migration.md`** (issue #22). Step-by-step
  walkthrough for moving a vCenter off Integrated Windows Authentication
  to AD-over-LDAPS before its Phase 6 upgrade: VM snapshot + VAMI
  file-based backup + a permissions/roles export (PowerCLI
  `Get-VIPermission`/`Get-VIRole`, plus Global Permissions separately) as
  the "role/rights specific backup", then add-and-verify the LDAPS
  identity source alongside the existing IWA one, reconcile permissions,
  remove IWA, leave the AD domain, and clean up the stale AD computer
  object. Includes a rollback note anchored to the pre-change snapshot.
  Cross-linked from `01-overview.md` Phase 6; added to the README contents
  table and `web/src/nav.ts`.

## v0.5.9 – 2026-09-14
- **`docs/05-operations-modernization.md` – add connected/disconnected
  licensing registration steps** (issue #21). Full numbered procedures for
  registering VCF Operations + License Server with the VCF Business
  Services console: connected mode (activation-code flow, 6-month
  recurring license update) and disconnected mode (JWS registration file,
  two-way verification/confirmation file exchange, 6-month recurring
  manual usage-report/license-update task instead of an automatic
  heartbeat). Cross-referenced from the in-place walkthrough's new
  License Server step so it isn't duplicated per path.

## v0.5.8 – 2026-09-14
- **`docs/05-operations-modernization.md` – expand into full numbered
  walkthroughs** (issue #20). Turned the summary bullets for both paths
  into step-by-step procedures: pre-upgrade snapshot/assessment, PAK
  install, and re-IP for the in-place path; OVA deployment + initial setup
  wizard, HA activation (deploy a Data node, then Activate under High
  Availability and select it as Replica – not a separate "deploy a
  Replica node" step), additional Data nodes, License Server deployment,
  Content Management export/import (Configuration before Content), data
  source registration, and fleet attach for the fresh-install path. Added
  a "when VCF Installer is the better fit instead" callout so the
  walkthrough doesn't read as the only route.

## v0.5.7 – 2026-09-14
- **New `docs/05-operations-modernization.md`** (issue #19). Promoted out of
  the Phase 1 discussion in `01-overview.md` into its own guide: Aria
  Operations to VCF Operations in-place upgrade vs. fresh-install-and-
  migrate-content decision, the Aria Operations re-IP procedure, deploying
  VCF Operations standalone without VCF Management Services, VCF
  Installer's HA-mode and converge prerequisites, HA vs. Continuous
  Availability (don't conflate a look-alike node/site count with an
  actual CA deployment), node-removal data-loss behavior, and registering
  vCenter as a VCF Operations data source (Administration > Integrations,
  separate from the fleet/SDDC-Manager attach). Cross-linked from
  `01-overview.md` Phase 1; added to the README contents table and
  `web/src/nav.ts`.

## v0.5.6 – 2026-09-11
- **`docs/01-overview.md`, `docs/04-field-notes.md` – close out two
  remaining open items** (issue #17). **01-overview.md**: documented
  **VCF Operations Orchestrator** (formerly Aria Automation Orchestrator)
  in Phase 4 – upgrades alongside Automation, manual on a 5.2.x source,
  driven by VCF Operations on a 9.0.x source; a component not previously
  documented in this repo. **04-field-notes.md**: logged the "optimized"
  combined vCenter +
  NSX Manager upgrade window (prep vCenter, upgrade NSX, then switchover)
  as an open question – the mechanics relative to the RDU switchover
  weren't confirmed, so the doc explicitly defaults to the sequential
  Phase 5 → Phase 6 order until clarified.

## v0.5.5 – 2026-09-11
- **`docs/01-overview.md` – pre-upgrade precheck detail, small wording
  fix** (issue #17). Expanded the pre-upgrade precheck section with
  detail on per-domain and per-component check behavior (run separately
  so ESXi checks can proceed in parallel on a large environment) and
  per-cluster interactive credential-prompt behaviour for the VVF path.
  Corrected the 9.0.x source path label from "fleet transition" to
  Broadcom's actual term, **fleet-lifecycle transition**.

## v0.5.4 – 2026-09-11
- **`docs/01-overview.md`, `docs/04-field-notes.md` – open-item
  follow-ups** (issue #17). **01-overview.md**: added a **Bundle staging**
  prerequisites row – bundles downloaded/staged/integrity-checked, and free
  disk space confirmed on SDDC Manager (a common, avoidable staging
  failure). **04-field-notes.md**: logged two unconfirmed items as open
  questions rather than guessing at their meaning – **VCFverify (VoV only)**
  (listed as a Dell VxRail pre-check tool, but neither "VoV" nor what it
  checks is confirmed) and **NSX Intel** (likely NSX Intelligence, not
  confirmed, no documented upgrade interaction yet).

## v0.5.3 – 2026-09-11
- **`docs/01-overview.md`, `docs/03-identity-broker-migration.md`,
  `docs/04-field-notes.md` – further updates** (issue #17), covering
  the 9.0.x fleet-transition path, hard blockers, and time estimates.
  **01-overview.md**: added a hard-blocker callout that **Avi Load Balancer
  32.1.1 is the minimum for VCF 9.1** (NSX / vCenter upgrades block below
  it); added a hard-blocker note that the first VCF Instance needs a Cloud
  Proxy or the upgrade cannot complete, including the no-Aria-present case;
  added a per-component **time-estimate table** (SDDC Manager, NSX-T,
  vCenter, ESXi, Aria Suite LCM, post-upgrade checks) gathered from field
  experience and general Broadcom planning guidance; added a lead-in to
  **Post-upgrade validation** covering a re-run of the fleet precheck, a
  vSAN Skyline Health re-check, and evidence packaging for handover,
  mirroring the pre-upgrade gate.
  **03-identity-broker-migration.md**: new section for the **9.0.x
  fleet-transition path** – an existing Identity Broker 9.0.x on an NSX
  overlay network fails the VCF Operations upgrade outright unless first
  moved to the VCF management network (condition, procedure, and
  maintenance-window impact). **04-field-notes.md**: new **VCF Automation**
  section correcting an unconfirmed claim – Broadcom KB 403314 only covers
  migrating Idem-based Avi load-balancer resources, it is not a blanket
  "must be on Aria Automation 8.18.1 Patch 3" upgrade prerequisite.

## v0.5.2 – 2026-09-11
- **`docs/01-overview.md`, `docs/04-field-notes.md`, `docs/vxrail-addendum.md`
  – further precheck-gate follow-ups** (issue #17). **01-overview.md**:
  expanded the single-line rollback
  bullet into a per-component breakdown (VCF Operations snapshot-and-revert;
  SDDC Manager / NSX Manager restore-from-backup; vCenter RDU auto-revert;
  Avi's own procedure; ESX forward-only) under the explicit principle that
  recovery is per-component with no single "undo"; named the **go / no-go
  gate** explicitly in the precheck section and added a short note that
  findings split across ownership tiers (direct fix, customer-executed
  change, hardware vendor, support escalation); added a Cleanup step to
  delete pre-upgrade snapshots after a successful upgrade; added the NSX
  VIBs-ship-in-the-ESX-image note to Phase 7; labeled the two source paths
  **skip-level** (5.2.x) and **fleet transition** (9.0.x) per Broadcom's own
  terminology. **04-field-notes.md**: added an **Open items to confirm**
  section with the unverified "certificates renew automatically on upgrade"
  claim; added SDDC Manager's own UI deprecation (separate from the
  already-noted vCenter installer-UI deprecation) to the deprecations list.
  **vxrail-addendum.md**: noted that hardware-fault / firmware-limit /
  Dell-design-guidance findings route to Dell, not RPS, for investigation.

## v0.5.1 – 2026-09-11
- **`docs/01-overview.md` – fold in Broadcom Technical Consultation gate
  content** (issue #17). Sourced from a customer TC process review.
  **Run the pre-upgrade precheck**: documented Broadcom's supplementary
  precheck gate alongside the SDDC Manager precheck.
  **Prerequisites table**: added **CPU & TPM 2.0** and **NTP** rows;
  extended **vSAN HCL** to cover Broadcom plugin support; added a **vSAN
  health** row for the Skyline Health workflow. **Windows, ordering and
  rollback**: added per-component time estimates gathered from field
  experience and general Broadcom planning guidance; strengthened the
  rollback bullet to require a *written* per-phase backout position, not
  just verbal agreement.
  Deliberately left out as internal Broadcom SRE process rather than
  guidance for this repo's audience: remediation ownership tiers, the
  Issues-on-Site tracker, comms templates, and the Cloud-Builder
  deployment-checks mode (belongs in `VCF9-DeploymentPlanning` instead).
- **`docs/02-disaster-recovery.md` – VLSR/SRM licensing section** (issue
  #18). New **Licensing** section: Advanced Cyber Compliance (a paid VCF
  Advanced Service) vs. a standalone Site Recovery Manager license; per-VM
  capacity counted on both sites of a protection pair; the license rides
  the same VCF License Server as [Phase 3](01-overview.md#phase-3--deploy-vcf-management-services--license-server),
  not the Protection and Recovery appliance directly; and automatic
  conversion of an existing legacy SRM key on activation. Added an open
  question to Field notes: exact point in the convergence procedure to
  assign the ACC/SRM license relative to deploying the 9.1 appliance – no
  authoritative source found yet, confirm against the account's actual
  SPD/entitlement first. Sources added to the reference table.

## v0.5.0 – 2026-09-04
- **`docs/` – reframe version guidance for VCF 9.1.1 GA** (issue #16).
  VCF 9.1.1 went GA on 2026-09-03. `01-overview.md`: **"Pin a target build"**
  no longer says 9.1.1 is unreleased – it is now the current point release,
  and a component qualified against a 9.1.0.0x00 build is not automatically
  qualified against 9.1.1. Corrected the **VCF Operations 8.18.7** worked
  example throughout (the "back in time" note, the "a component can force the
  wait" note): 8.18.7 has no path to any 9.1.0.x build, but the Broadcom
  Upgrade Path tool (checked 2026-09-04) shows **8.18.7 → 9.1.1.0 is
  supported** – "upgrades are only supported from VCF 9.1.1.0 onward" – so it
  is the textbook case of a point release re-qualifying source versions, not
  an example of "no 9.x path at all". Status note flags that the 2026-08-27
  planner run predates 9.1.1. `02-disaster-recovery.md`: note that 9.1.1
  ships its own Protection and Recovery build with its own qualified
  vCenter / ESX set. `vxrail-addendum.md`: status note refreshed. No BOM
  build numbers changed – the docs already defer those to the matrix and the
  reader's target build.

## v0.4.9 – 2026-08-28
- **`docs/01-overview.md` – NSX Edge & NSX Finalize conditional phase**
  (issue #8). Expanded Phase 8 / the table row into an **"NSX Edge & NSX
  Finalize in detail"** subsection: it is the last core step, running after
  the ESX / host phase because the Edge dataplane aligns with the host
  transport-node dataplane – VCF LCM greys out the Configure button until
  every vCenter and ESX in the domain (and dependent domains) is on 9.1.
  Driven from SDDC Manager / VCF Operations (NSX Upgrade Coordinator), run
  prechecks first; Edge clusters upgrade in parallel, edges within a cluster
  serially, each via maintenance mode + reboot with Active/Standby failover;
  brief north-south blip per node, with the missed-GARP ~10-min stale-ARP
  risk (KB 440381); the shared-NSX rule (finalize from the management domain
  only); what "finalize" commits; and the stale / orphaned Host Transport
  Node gotcha that blocks the step (KB 444026). Added to the Contents list.
  Sources: Broadcom "Upgrading vCenter and NSX Manager", NSX upgrade guide,
  KB 444026, KB 440381.

## v0.4.8 – 2026-08-28
- **`docs/01-overview.md` – vSAN File Service conditional phase** (issue #10).
  Expanded the table row into a **"vSAN File Service in detail"** subsection:
  it is the last conditional phase, runs **after the vSAN on-disk format
  upgrade** (prereqs: ESX hosts → vCenter → on-disk format), refreshes the
  per-host **File Service agent VMs (OVF)** on a **rolling** basis with
  container fail-over, is driven from the **vSphere Client** (Configure → vSAN
  → Services → File Service → Check upgrade; Automatic or Manual OVF), keeps
  file shares accessible with brief interruptions, and finishes with a
  Skyline-Health / agent-health check. Added to the Contents list and
  cross-linked from the post-upgrade validation list. Source: Broadcom
  "Upgrade vSAN File Service".

## v0.4.7 – 2026-08-28
- **`docs/01-overview.md` – Log Management conditional phase** (issue #9).
  Expanded the table row into a **"Post-Infrastructure Products – Log
  Management in detail"** subsection: it is now a component of VCF Management
  Services deployed from VCF Operations, not an in-place upgrade; the 9.0.x
  path transfers config automatically, the 8.x / VCF 5.x path is a fresh
  deploy with manual re-pointing; custom dashboards/alerts/queries need the
  Content Pack → Management Pack conversion; log forwarders copy across
  inactive; historical data via transfer utility / archive import / 90-day
  parallel query; the new instance must be on the management network (not a
  custom NSX overlay) with a new FQDN; log-data transfer needs the
  split-proxy Cloud Proxy; decommission the legacy appliances after cut-over.
  Added to the Contents list and cross-linked from Phase 1 and the field
  notes. Sources: Broadcom "Upgrade to Log Management 9.1" + "Deploy Log
  Management".
- **`web/` source – cleared the last em-dashes** (issue #2). U+2014 → spaced
  U+2013 in `astro.config.mjs`, `src/content.config.ts`,
  `src/layouts/BaseLayout.astro` (comments) and the two visible strings in
  `src/pages/index.astro` and `src/pages/docs/[...slug].astro`. The
  no-em-dash rule now holds across the whole repo including `web/`.

## v0.4.6 – 2026-08-28
- **`web/src/nav.ts`:** regrouped `04-field-notes` from "Guide" to
  "Reference" – it is a companion symptom/cause/fix list, not a step-by-step
  guide like `02-disaster-recovery.md` / `03-identity-broker-migration.md`.

## v0.4.5 – 2026-08-28
- **New `docs/04-field-notes.md`** (issue #15) – de-identified known issues
  and gotchas from a prior VCF 5.2.2 → 9.0.2 multi-domain upgrade, grouped by
  phase / component (symptom → cause → fix / KB): entitlement + the
  three-place depot token drift; the "back in time" patch trap; the Fleet
  Manager "stage 17" migration failure chain (443 → TLS 1.3 → cert node IPs →
  inverted `is_admin_node` → manual registration); SDDC Manager 502 /
  `/etc/hosts` (KB 412614); NSX Manager → Policy promotion (KB 385606) and
  the vCenter 9 IWA-removal / AD-unjoin (KB 373004); ESX gotchas (Sub-NUMA
  PSOD, NSX host locks, scripted Tools, HBA failures); Supervisor bridging
  version + K8s gating (KB 92227); Identity Broker key desync (KB 377519),
  NTP skew, ELM drift; the UCP / split-proxy log-transfer requirement;
  Operations for Networks intermediate hop; the upgrade-specific firewall
  port set; and the deprecations to expect. Linked from the overview and
  from `03-identity-broker-migration.md`.
- **Inline sharpenings:** `01-overview.md` – the "back in time" term in the
  source-patch note, the AD-unjoin KB and installer-UI-deprecated note in
  Phase 6, the depot-token re-check after vCenter, and "Universal Cloud Proxy
  / UCP" naming plus the split-proxy pointer in Phase 1.
- Added the doc to `web/src/nav.ts`, `README.md`, and the CLAUDE.md
  file-layout table.

## v0.4.4 – 2026-08-28
- **`docs/01-overview.md` – vSphere Supervisor placement** (issue #11). Added
  a conditional-phases row and a **"vSphere Supervisor in detail"** subsection.
  Per the VCF Upgrade Planner scenario, the Supervisor upgrade lands **after
  vCenter (Phase 6) and before the ESX host phase (Phase 7)** – after NSX
  Local Manager / Global Manager, ahead of the host kernels. It is driven by
  vCenter Workload Management / vLCM (not SDDC Manager), requires the
  Supervisor clusters to be on vLCM images, must match the vCenter version
  (auto-upgrade removed at vCenter 9.0), rolls each host through maintenance
  mode for the Spherelet, and is followed by any vSphere Kubernetes Service
  (VKS / Tanzu) guest-cluster upgrades per the Supervisor-VKS matrix. KB
  440630's core sequence does not list it.

## v0.4.3 – 2026-08-28
- **`docs/01-overview.md` conditional phases – expanded two of the table rows
  into subsections** (issues #7, #5).
  - **NSX Global Manager / Federation in detail:** what Federation is and how
    to detect it, the Global-Manager-before-Local-Manager order, prerequisites
    (compatible versions per site, inter-site connectivity, GM backup), and
    that the whole NSX upgrade is driven from SDDC Manager / VCF Operations in
    a VCF context.
  - **Avi Load Balancer + License Hub in detail:** Avi Controller upgrades
    ahead of the core tier; **License Hub is not the License Server**; License
    Hub gates on **vDefend or Avi**, not SSP alone; License Hub 2.0 is a
    single standalone OVA (no SSP Installer, no 5.1.2 → 2.0 upgrade path);
    the older 5.1.2 three-VM / IP-pool shape kept for environments still on it.
- Closed #3, #4, #12 (superseded by v0.4.2's `02-disaster-recovery.md`,
  `03-identity-broker-migration.md`, and the built-out `vxrail-addendum.md`).

## v0.4.2 – 2026-08-28

Folded a full VxRail 5.2.2 → VCF 9.1 planning cycle into the guides (issue #13).

- **`docs/01-overview.md`.** Generalised the "source patch level matters" note
  into a per-component principle – the *newest* patch after a qualified source
  often has no 9.x path yet (VCF Operations 8.18.7, Operations for Networks
  6.14.3, SDDC Manager 5.2.4.0), so patching to latest as "prep" can strip
  the path; added the two interop-matrix tools. A point release re-qualifies
  both source and target. VCF 9 licensing is subscription-only via the VCF
  Business Services console. Phase 1 now covers the unified Cloud Proxy
  (legacy 8.18 proxies do not upgrade in place), Operations for Logs having no
  in-place path, and vRSLCM being left behind. Phase 2 notes NSX and vCenter
  are driven from SDDC Manager / VCF Operations from that point. New
  **Contents** list, a **"What changes in VCF 9.x"** primer, and a
  **"Windows, ordering and rollback"** section (sequential method, attended /
  unattended window split, safe stopping points, per-phase backout position,
  prechecks as a loop). Added an Operations for Networks row to the
  conditional phases; expanded post-upgrade validation (certificates,
  identity, integrations, DR re-test, backups).
- **New `docs/02-disaster-recovery.md`.** SRM / vSphere Replication →
  VCF Protection and Recovery as its own doc: the combined appliance,
  convergence for VLSR 9.0.2.3 and earlier, the 9.0.2.2 Converge floor
  (KB 408127), the bridge-version reason DR goes first, the Enhanced vSphere
  Replication prerequisites, and the per-site Converge procedure.
- **New `docs/03-identity-broker-migration.md`.** VIDM / Workspace ONE Access
  → VCF Identity Broker as its own doc: no in-place upgrade, the parallel-run
  model, the documented Access Control group-import procedure, what does not
  carry (directory / IdP connection, federation, MFA policies, branding, WS1A
  flows), the "embedded → instance" migration it is *not*, and the open items
  on the release-notes "script". The overview's DR and Identity subsections
  are slimmed to pointers.
- **Built out `docs/vxrail-addendum.md`** from a stub: the Dell-coordinated
  release stream and minimum source; the 9.x architecture change (SDDC Manager
  decoupled from VxRail Manager, the new hardware-lifecycle component, vLCM
  mandatory, single codebase); the VxRail Manager → VxRail Operations Manager
  conversion; unsupported deployment types; the Dell RPS engagement –
  Technical Consultation output, the 11-step order with the Customer / Dell
  RPS responsibility split, the credential list; and which general phases it
  replaces or wraps.
- **`reference/sources.md`:** added the interoperability matrix as a
  first-class tool; the Protection and Recovery "Convergence and Upgrade"
  guide; the identity import procedure; Broadcom KB 408127 / 313905 / 306446;
  the Dell KBs (000478885, 000021470) and the RPS Customer Preparation Guide;
  and notes on what the planner data does not model (SRM versions, VIDM,
  VxRail).
- **`web/`:** the two new docs added to the nav (grouped as "Guide"); the "On
  this page" nav now nests H3 sub-topics under the H2 flow.

## v0.4.1 – 2026-08-27
- **Adopted a no-em-dash prose rule.** Converted every em-dash (U+2014) to a
  spaced en-dash (U+2013) across `CLAUDE.md`, `README.md`, `CHANGELOG.md`,
  `docs/`, `reference/`, `.gitignore`, and `.gitlab-ci.yml`; documented the
  rule in `CLAUDE.md` (new "Prose style" section + pre-commit checklist
  item), with the byte-escape check command. A few em-dashes remain in
  `web/` source (comments + two visible `src/pages/` strings) and are logged
  as a follow-up to clear in a dedicated `web/` change with local preview.

## v0.4.0 – 2026-08-27
- **Drafted `docs/01-overview.md`** – the general (hardware-agnostic) VCF
  upgrade flow, built on the planner-verified 9-phase / 10-step core spine:
  how-to-use, a "Before you start" section (supported source paths, pinning a
  target build with a note that **VCF 9.1.1 is imminent but not yet
  released** – resolve "9.1.1" to a concrete build and re-run the planner
  once GA, prerequisites/guardrails table, pre-upgrade precheck), the nine
  phases with per-phase gotchas and "before moving on" checks, a table of the
  conditional phases that optional components insert (Avi + License Hub, SRM,
  HCX, NSX Global Manager, NSX Edge, Log Management, vSAN File Service),
  post-upgrade validation, and cleanup/decommission. Phase 7 (ESX/host
  cluster) cross-links the VxRail addendum as its replacement. Version
  numbers/sizes flagged as planner-derived (target 9.1.0.0400), pending
  verbatim TechDocs confirmation.

## v0.3.0 – 2026-08-27
- **Added `reference/sources.md`** – pinned index of authoritative source
  material for the general upgrade guidance: Broadcom TechDocs upgrade-guide
  tree, the 9.1 release-notes upgrade-sequence page, KB 440630 (sequence +
  known issues), the VMware VCF Upgrade Planner tool/repo, and supplementary
  (non-authoritative) blog walkthroughs for 5.2.x→9.1 and 9.0.x→9.1.
- **Captured the VCF Upgrade Planner output** for the engagement shape (VCF
  5.2 + VxRail HCI → Create New VCF 9.1 Fleet, target 9.1.0.0400) into
  `reference/sources.md`: the add-on compatibility gate (only VCF **5.2.2**
  has a supported direct path; no "9.1.1" build exists in the tool), the
  9-phase / 10-step core sequence with per-phase IP/size/rollback notes, and
  how optional components (SRM, Avi + License Hub, HCX, NSX Federation, Log
  Management, vSAN File Service) expand it to 15 phases / 17 steps. Phase
  ordering is now planner-verified; per-phase procedure detail still needs
  verbatim TechDocs confirmation before entering `docs/`.

## v0.2.0 – 2026-08-27
- **Renamed the repo `VCFVxRailUpgrade` → `VCFUpgradeGuide`** (both GitLab
  and GitHub remotes) and rescoped it: **general VCF upgrade guidance**
  (pre-upgrade, execution, post-upgrade validation, applicable regardless of
  underlying hardware), with hardware/HCI-specific extra steps layered on
  top as their own addendum – currently `docs/vxrail-addendum.md`. Updated
  site branding, nav, README, and CLAUDE.md accordingly. Added a Related
  repo section pointing at `VCF9-DeploymentPlanning` for foundational VCF9
  knowledge (shutdown/startup runbook, firewall ports, cert-authority setup,
  SSO config, Day-N component removal) rather than duplicating it here.

## v0.1.0 – 2026-08-27
- **Initial scaffold** – repo created for a Dell VxRail 5.2 → VCF 9.1.1
  customer upgrade engagement. Astro site scaffolding adapted from
  `VCF9-DeploymentPlanning`'s conventions (doc-rendering site, GitLab Pages
  CI, changelog/versioning discipline). GitLab set up as the primary remote
  (internal Pages hosting); GitHub is a private backup mirror. No upgrade
  content yet – `docs/overview.md` is a placeholder.
