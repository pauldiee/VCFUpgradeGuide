# VCFUpgradeGuide

**ITQ.** Source for **[docs.hollebollevsan.nl](https://docs.hollebollevsan.nl)**
– ITQ's VMware Docs site. Its first (and so far only) section is VCF 9 /
VVF 9 upgrade guidance, written to apply regardless of underlying
hardware. Future sections need not be upgrade-specific or VCF-specific,
just VMware.

The site's start page asks **which track you're on** and each track's
landing page shows only the docs that apply to it:

- **Full VCF** (`/vcf/`) – SDDC Manager / VCF Management Services / Fleet
  Management drives the upgrade. Leads with the 9-phase upgrade sequence.
- **Standalone VVF** (`/vvf/`) – VMware vSphere Foundation without VCF
  Management Services; vCenter/ESXi upgraded via standard vSphere
  lifecycle mechanisms. Leads with the 6-step manual procedure.
- **Standalone vSphere** – no VCF or VVF entitlement at all. Broadcom
  documents the same procedure as standalone VVF for this case, so
  [`docs/12-vsphere-standard-upgrade.md`](docs/12-vsphere-standard-upgrade.md)
  points into that rather than inventing a separate one. **Not on the live
  site yet** (no picker card, landing page or nav entry) since there's
  nothing distinct to show for it.

Around those two sequences the site groups its guides into six bands:

- **Planning & licensing** – VVF vs. VCF features, Converge vs. Import,
  VCF Operations sizing, what licensing sends to Broadcom.
- **Pre-upgrade prep** – DR convergence, IWA to LDAPS, VSS to VDS, VUM to
  vLCM images, vCenter proxy / depot access.
- **Phase guides** – the two track sequences, then Operations
  modernization, manual vCenter upgrade, Avi + License Hub, HCX, NSX Edge
  and finalize, Log Management.
- **Post-upgrade & Day 2** – VCF Identity Broker migration, patching an
  existing 9.1 fleet, VMware Tools ProductLocker.
- **Troubleshooting & tools** – field notes from real upgrades, VDT /
  lsdoctor, the VCF Inspector Fling.
- **Hardware addenda** – extra steps layered on top of the general flow
  rather than baked into it; currently **Dell VxRail** (full VCF only).

## Related repo

**[VCF9-DeploymentPlanning](https://github.com/pauldiee/VCF9-DeploymentPlanning)**
(public) is the from-scratch deployment-planning field guide this repo's
site scaffolding was seeded from. It also holds foundational VCF9 knowledge
that's directly useful during an upgrade – check there rather than
duplicating it here:

- [Shutdown / Startup](https://vcf-planning.hollebollevsan.nl/docs/13-shutdown-startup/) – the ordered fleet shutdown/startup runbook
- [Firewall & Ports](https://vcf-planning.hollebollevsan.nl/docs/07-firewall-ports/) – firewall flows by zone
- [Prerequisites](https://vcf-planning.hollebollevsan.nl/docs/prerequisites/) – environment prerequisites, incl. [certificate authority setup](https://vcf-planning.hollebollevsan.nl/docs/prerequisites/#certificate-authority)
- [SSO Configuration](https://vcf-planning.hollebollevsan.nl/docs/12-sso-configuration/) – fleet SSO / Identity Broker
- [Remove Components](https://vcf-planning.hollebollevsan.nl/docs/16-remove-components/) – cleanly removing/reinstalling optional Day-N components

## Contents

### The spine

`01-overview.md` is a shared, short router – confirming a supported path
and target build applies to every track, so it stays common ground. The
actual phase-by-phase procedure is track-specific and lives in its own
doc, so that landing on either track's page leads straight into real
content instead of a one-size-fits-all wall of text:

| Path              | Purpose                                                | Applies to |
| ----------------- | ------------------------------------------------------- | ---------- |
| `docs/01-overview.md` | Shared prerequisites, target-build guidance, and a pointer to the two sequences below (work in progress) | VCF, VVF, or standalone vSphere |
| `docs/13-vcf-upgrade-sequence.md` | The 9-phase spine, prerequisites, conditional phases, post-upgrade validation, cleanup | **VCF only** |
| `docs/14-standalone-vvf-upgrade.md` | The 6-step manual procedure, no VCF Management Services | **VVF only** |
| `docs/12-vsphere-standard-upgrade.md` | Standalone vSphere track landing doc – points at `docs/14`'s procedure rather than duplicating it. In the repo only, not on the live site yet | **Standalone vSphere only** |

### Guides, grouped by where they slot into the flow

The `docs/NN-` file numbers are stable identifiers (linked from across the
repo), not a reading order. The site sidebar mirrors these bands; the
site's `/vcf/` and `/vvf/` landing pages filter by track instead.
**Applies to** follows the three-track split described above – most
guides work for more than one track, some are scoped to one.

**Planning & licensing** – decisions and sizing to settle before (or
alongside) an upgrade:

| Path              | Purpose                                                | Applies to |
| ----------------- | ------------------------------------------------------- | ---------- |
| `docs/19-vvf-vs-vcf-feature-comparison.md` | Side-by-side VVF vs VCF tables from Broadcom's 9.1.1 comparison whitepaper – VCF Operations, Log Management, compute, storage, networking, VKS, add-ons, and upgrade paths from older SKUs | VCF or VVF (licensing decision) |
| `docs/22-converge-and-import-existing-infrastructure.md` | Converge (VCF Installer, brownfield vSphere into a new VCF/VVF instance) vs. Import (VCF Operations, an existing vCenter into a new workload domain on an already-running fleet) – prerequisites, version bars, and the shared NSX auto-selection back-in-time trap | VCF or VVF (Import is **VCF only**) |
| `docs/29-side-by-side-migration.md` | Side-by-side migration: build a new 9.x environment, carry the vCenter configuration and networks over, migrate the VMs with or without HCX. Five questions to choose the route, seven phases with a check each, the toolkits, and a phase diagram | VCF or VVF |
| `docs/30-carry-over-vcenter-configuration.md` | Phase 2 of the side-by-side migration in depth: roles, tag categories and tags (assignments re-applied per wave), custom attributes, storage policies, folders and permissions, resource pools and DRS groups and rules, templates and content libraries, with commands and a check per step | VCF or VVF |
| `docs/31-carry-over-networks-and-firewall.md` | Phase 3 of the side-by-side migration in depth: network mapping table, VDS port groups, NSX segments and profiles, the NSX distributed firewall (Jeroen Buren's toolkit), and the services on the NSX gateways (NAT, load balancer, DHCP, DNS forwarder, VPN, gateway firewall), with commands, undo and a check per step | VCF or VVF |
| `docs/34-prove-the-path.md` | Phase 4 of the side-by-side migration in depth: what "proven" means, choosing test VMs, network tests per route with a command per flow (vCenter 443, DNS, certificates, NFC 902, vMotion at full MTU; HCX data plane diagnostics, Transport Analytics, IX-ESX flows), the test VM there and back per route incl. after a power cycle, the checks after each move, measuring durations for the waves, an evidence sheet, and a phase diagram | VCF or VVF |
| `docs/32-migrating-without-hcx.md` | Phase 5 of the side-by-side migration without HCX: Advanced Cross vCenter vMotion (Import, Export, PowerCLI Move-VM), sizing waves on the simultaneous-migration limits, a runbook per wave, a wave script driven by a CSV, what to handle outside vCenter (replication, backup, monitoring, automation), encrypted VMs, VDS versions, EVC, troubleshooting common errors, moving a VM back | VCF or VVF |
| `docs/33-migrating-with-hcx.md` | Phase 5 of the side-by-side migration with HCX: a migration type per VM (Bulk, RAV, vMotion, Cold), what HCX carries over (tags, custom attributes, NSX tags, folder, MAC), a runbook per wave with Mobility Groups, sync and switchover windows, HCX 9.1 migration waves, special cases per type, moving a VM back, common migration errors with KB; building HCX stays in VCF9-DeploymentPlanning docs/38 | VCF or VVF |
| `docs/35-cutover-and-clean-up.md` | Phase 6 of the side-by-side migration: the order (per network, per environment, the source), what else still uses a network, moving the gateway with HCX (MON, unextend with Connect cloud network, Block reuse of subnet CIDR, Force Unextend, KB 448117) or without HCX, the checks after each network, repointing what still points at the source, removing HCX in Broadcom's order (KB 317510, 314195, 314206), retiring the source after a quiet period, and a phase diagram | VCF or VVF |
| `docs/24-vcf-operations-sizing-and-scaling.md` | VCF Operations 9.1 node sizes and object / metric limits (Configuration Maximums), checking whether the current size still fits, scale up and scale out procedures | VCF or VVF |
| `docs/25-licensing-what-is-sent-to-broadcom.md` | What VCF 9 licensing sends to Broadcom: registration and usage file contents field by field, how to inspect them, connected vs. disconnected, the 180-day rule, and what stops when licenses lapse | VCF or VVF |
| `docs/27-avn-after-upgrade.md` | Application Virtual Networks after a VCF 5.x to 9.1 upgrade: keep or migrate, what Broadcom says (KB 443842), the matching 9.1 network model, where each component lands | **VCF only**, 5.x source with AVN |

**Pre-upgrade prep** – done before the core sequence, or before a specific
phase:

| Path              | Purpose                                                | Applies to |
| ----------------- | ------------------------------------------------------- | ---------- |
| `docs/02-disaster-recovery.md` | SRM / vSphere Replication to VCF Protection and Recovery, before core Phase 3 | VCF, VVF, or standalone vSphere |
| `docs/06-iwa-ldaps-migration.md` | IWA to AD-over-LDAPS migration, before Phase 6, with a permissions/roles backup | VCF, VVF, or standalone vSphere |
| `docs/08-vss-to-vds-migration.md` | VSS to VDS migration, before extending a standalone VVF fleet to full VCF | **VVF only** (extending to full VCF) |
| `docs/15-vum-to-vlcm-migration.md` | VUM to vLCM images migration, before the ESX host phase | VCF or VVF |
| `docs/16-vcenter-proxy-configuration.md` | vCenter appliance outbound proxy config, both the 7.0.x/8.0.x and 9.x methods; the 9.x local proxy service and its failure modes, excluding the License Server, Lifecycle Manager download sources, and the compatibility-data (VCG) known issue | VCF, VVF, or standalone vSphere |

**Phase guides** – detail for a specific core-sequence phase (on the site,
the two track sequences above also sit in this band):

| Path              | Purpose                                                | Applies to |
| ----------------- | ------------------------------------------------------- | ---------- |
| `docs/05-operations-modernization.md` | Aria Operations to VCF Operations (Phase 1): in-place vs. fresh install, re-IP, HA setup, vCenter integrations | VCF or VVF |
| `docs/07-vcenter-manual-upgrade.md` | Manual GUI upgrade of a standalone vCenter (Phase 6 alternate path, no Fleet Management), plus the vCenter-specific back-in-time compatibility check | VVF or standalone vSphere (no VCF Management Services) |
| `docs/09-avi-license-hub-upgrade.md` | Avi Load Balancer + License Hub upgrade, before SDDC Manager | VCF or VVF, if Avi is in use |
| `docs/23-hcx-upgrade.md` | VMware HCX upgrade: HCX Manager at every paired site, then the Service Mesh appliances, after VCF Automation; version and pairing rules, rollback, VCF Operations-driven lifecycle once on 9.1 | **VCF only**, if HCX is in use |
| `docs/26-aria-automation-to-vcf-automation-upgrade.md` | Aria Automation 8.18.x to VCF Automation 9.1.1 (Phase 4): prerequisites and blockers, import and blue-green upgrade, tenants mapped to VM Apps organizations, upgrading an external Orchestrator after Automation, known issues, open questions for Broadcom Support | **VCF only**, if Aria Automation is in use |
| `docs/10-nsx-edge-finalize.md` | NSX Edge cluster upgrade and NSX finalize (replaces the plain Phase 8), after the host phase | VCF or VVF, if NSX is in use |
| `docs/11-log-management-migration.md` | VCF Operations for Logs migration to Log Management 9.1, after NSX finalize | VCF or VVF |
| `docs/28-log-insight-to-log-management.md` | Log Insight (Aria Operations for Logs 8.x) to Log Management 9.1, part by part: configuration import, content pack to management pack conversion, replacing agents with the 9.1 agent and re-pointing sources, log data tools, and what isn't documented; with a route diagram | VCF or VVF |

**Post-upgrade & Day 2:**

| Path              | Purpose                                                | Applies to |
| ----------------- | ------------------------------------------------------- | ---------- |
| `docs/03-identity-broker-migration.md` | VIDM / Workspace ONE Access to VCF Identity Broker, after core (or before Phase 1 for the 9.0.x source case) | **VCF only** (needs VCF Management Services) |
| `docs/20-patching-an-existing-vcf9-fleet.md` | Patching a fleet already on VCF 9.1 to a later maintenance release (e.g. 9.1.0.x to 9.1.1) – Express Patches, depot prep, mandatory component order, UI walkthrough, gotchas | VCF or VVF |
| `docs/18-vmware-tools-productlocker.md` | Shared VMware Tools repository (ProductLocker) – setting it, and why it needs re-verifying after upgrades | VCF, VVF, or standalone vSphere |

**Troubleshooting & tools:**

| Path              | Purpose                                                | Applies to |
| ----------------- | ------------------------------------------------------- | ---------- |
| `docs/04-field-notes.md` | Known issues and gotchas from real VCF 5.2 to 9.x upgrades, grouped by phase | VCF, VVF, or standalone vSphere |
| `docs/17-vdt-and-lsdoctor-diagnostics.md` | Self-service diagnostic tools – VDT for a general appliance health sweep, `lsdoctor` for VC Lookup Service / SSO / vmdir issues | VCF, VVF, or standalone vSphere |
| `docs/21-vcf-inspector-fling.md` | VCF Inspector – a standalone VMware Fling for fleet-level pre-upgrade validation, deployment monitoring with stuck-task detection, and health diagnostics | **VCF only** (needs a VCF control-plane node) |
| `docs/36-vcf-recovery-coordinator.md` | VCF Recovery Coordinator – the PowerShell UI for 9.1 instance backup and restore and fleet DR: module per release, prerequisites, required backups (credentials export from 9.1.1), lab walkthrough with screenshots up to a loaded management domain plan, gotchas | **VCF only** (reads an SDDC Manager backup) |

**Hardware addenda:**

| Path              | Purpose                                                | Applies to |
| ----------------- | ------------------------------------------------------- | ---------- |
| `docs/vxrail-addendum.md` | Dell VxRail-specific extra steps (work in progress) | **VCF only** (SDDC Manager ↔ VxRail Manager) |

### Other

| Path              | Purpose                                                |
| ----------------- | ------------------------------------------------------- |
| `reference/`      | Pinned reference material                                |
| `tools/`          | PowerShell scripts described in the docs, see below; the site serves them under `/scripts/` |
| `web/`            | ITQ-branded Astro site rendering `docs/` in place        |

### PowerShell tools (`tools/`)

| Script | Version | Purpose |
| --- | --- | --- |
| `tools/Update-NSXSegmentPaths.ps1` | 1.1.1 | Offline: points the segment paths in an NSX DFW export (NSXMigrationToolkit CSV files) to the target segment IDs from a mapping file (`segment_map.csv`, `,` or `;`), for HCX-extended networks; `-DryRun`; described in `docs/31` 4.8 |

## Web version

Published at **docs.hollebollevsan.nl** via GitHub Pages
(`.github/workflows/pages.yml`); also mirrored to an internal GitLab Pages
instance (`.gitlab-ci.yml`) for ITQ-internal use. To run it locally:

```
cd web
npm install
npm run dev
```

Each doc page has a **Print / Save as PDF** button – it calls the
browser's own print dialog against that doc, using the site's print
styling, so choosing "Save as PDF" there gives a proper, correctly-paginated
PDF of just that doc.

For a locally-generated file covering the whole guide instead (e.g. to
email one without sending a link), build a combined PDF:

```
cd web
npm run pdf
```

Writes `web/dist-pdf/vcf-upgrade-guide.pdf` (not committed – generated
on demand).

## Author

Paul van Dieen

## License

Copyright (c) 2026 Paul van Dieen.

- The guide text (`docs/`, `reference/` and the pages of the site) is
  licensed under [CC BY 4.0](LICENSE): share and adapt it, with credit.
- The code (`tools/` and the site source in `web/`) is licensed under
  [MIT](LICENSE-CODE).

**Additional permission for ITQ.** On top of CC BY 4.0, ITQ may show this
guide on its internal documentation site: read the pages from the GitLab
project (`main`), convert them for that site and publish them there for ITQ
staff, without the attribution and change-notice conditions of the licence
(GitLab issue #173). The guide keeps Paul van Dieen as its owner there.

## Changelog

See [CHANGELOG.md](CHANGELOG.md).
