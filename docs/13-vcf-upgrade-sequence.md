# Full VCF upgrade sequence

A companion to the [Overview](01-overview.md), expanding the **full VCF**
track: a fleet driven through **VCF Management Services / Fleet
Management** (SDDC Manager, VCF Operations Fleet Management, the License
Server) end to end. If that layer isn't in the picture, see the
[Standalone VVF upgrade](14-standalone-vvf-upgrade.md) doc instead – see
the [Overview](01-overview.md#confirm-which-track-applies) for how to tell
which applies.

> **Status: draft.** The phase *ordering and conditionality* below is
> verified against the [VCF Upgrade Planner](https://vmware.github.io/vcf-upgrade-planner/)
> (run 2026-08-27, target build 9.1.0.0400). **VCF 9.1.1 went GA on
> 2026-09-03** and **VCF 9.1.2 on 2026-11-24** – that run predates both, so
> re-run the planner and the interoperability matrix for your target build
> (5.2.x and 9.0.x upgrade directly to 9.1.2, see the
> [Overview](01-overview.md#confirm-a-supported-upgrade-path)). Per-phase procedure
> detail, IP counts, and version numbers are transcribed from the planner and
> the supplementary guides and **must be re-confirmed verbatim against
> Broadcom TechDocs** (and against your actual target build) before being
> treated as authoritative. Sources: [`reference/sources.md`](../reference/sources.md).

---

## Contents

- [What changes in VCF 9.x](#what-changes-in-vcf-9x)
- [Prerequisites and architectural guardrails](#prerequisites-and-architectural-guardrails)
  · companion doc: [VUM to vLCM images migration](15-vum-to-vlcm-migration.md)
- [Run the pre-upgrade precheck](#run-the-pre-upgrade-precheck)
- [The upgrade sequence](#the-upgrade-sequence) – Phases 1–9: VCF Operations →
  SDDC Manager → Management Services + License Server → VCF Automation → NSX
  Local Manager → vCenter → ESX / host → NSX finalize → effective versions
- [Windows, ordering and rollback](#windows-ordering-and-rollback)
- [Conditional phases (optional components)](#conditional-phases-optional-components)
  – [NSX Federation](#nsx-global-manager--federation-in-detail)
  · [vSphere Supervisor](#vsphere-supervisor-in-detail)
  · [vSAN File Service](#vsan-file-service-in-detail)
  · companion docs: [Disaster Recovery](02-disaster-recovery.md)
  · [Avi + License Hub upgrade](09-avi-license-hub-upgrade.md)
  · [Aria Automation to VCF Automation upgrade](26-aria-automation-to-vcf-automation-upgrade.md)
  · [HCX upgrade](23-hcx-upgrade.md)
  · [NSX Edge & Finalize](10-nsx-edge-finalize.md)
  · [Log Management migration](11-log-management-migration.md)
  · [Identity Broker migration](03-identity-broker-migration.md)
- [Post-upgrade validation](#post-upgrade-validation)
- [Cleanup / decommission](#cleanup--decommission)
- companion doc: [Field notes – known issues and gotchas](04-field-notes.md)
- [Hardware addenda](#hardware-addenda) – [VxRail Addendum](vxrail-addendum.md)

---

## How to use this doc

1. Confirm a supported path and pin a target build – see the
   [Overview](01-overview.md#confirm-a-supported-upgrade-path).
2. Clear every [prerequisite and precheck](#prerequisites-and-architectural-guardrails)
   below.
3. Execute **[The upgrade sequence](#the-upgrade-sequence)** phase by phase.
   Every phase boundary is a **safe stopping point** – pause there to
   validate before continuing.
4. Insert any **[conditional phases](#conditional-phases-optional-components)**
   your fleet needs (Avi, SRM, HCX, NSX Federation, Log Management, …) at the
   points shown.
5. Apply your hardware addendum where it cross-links a phase
   (VxRail: [VxRail Addendum](vxrail-addendum.md)).
6. Finish with **[Post-upgrade validation](#post-upgrade-validation)** and
   **[Cleanup](#cleanup--decommission)**.

Keep **[Field notes](04-field-notes.md)** open alongside – the list of things
that went wrong on real upgrades and how they were cleared.

---

## What changes in VCF 9.x

A 5.2 → 9.1 upgrade is more than a version bump. What is structurally new –
know these before planning the sequence:

- **The fleet construct.** VCF Operations manages a *fleet* of VCF instances.
  For a 5.2.x source the planner labels the upgrade **"Create New VCF 9.1
  Fleet"** – still an in-place upgrade of the existing environment; the
  wording reflects the new construct. A 9.0.x source uses "Expand existing
  VCF Fleet by upgrading the current instance".
- **VCF Management Services + a headless License Server** (Phase 3) – a new
  cluster hosting Fleet Lifecycle and SDDC Lifecycle services. It **replaces**
  the standalone 9.0 Fleet Management Appliance and **consolidates** the
  standalone Identity Broker.
- **Subscription licensing** – no perpetual model, no 25-character keys;
  managed through VCF Operations and the VCF Business Services console.
- **VCF Identity Broker replaces VIDM / Workspace ONE Access** as the fleet
  identity layer – not an in-place upgrade
  ([detail](#identity-vidm--workspace-one-access--vcf-identity-broker)).
- **vLCM images only** – baseline / VUM-managed clusters are not supported in
  vSphere 9; convert them first.
- **Unified Cloud Proxy** – one appliance for VCF Operations, Operations for
  Logs, and the SDDC integration; legacy per-purpose 8.18 Cloud Proxies do not
  upgrade in place.
- **Operations for Logs has no in-place upgrade path** – it is a fresh 9.1
  deployment plus content re-import.
- **Behaviour changes** – vCLS deactivated by default; vCenter syslog on TLS
  port 1514; vCenter root password 15–20 characters.

---

## Prerequisites and architectural guardrails

Clear all of these **before** Phase 1. Re-confirm each against TechDocs for
your target build.

| Area | Requirement |
| --- | --- |
| **Fleet health** | Healthy source fleet; no failed workflows; all SDDC Manager prechecks green |
| **Bundle staging** | All upgrade bundles downloaded, staged, and integrity-checked before the window; confirm **free disk space on SDDC Manager** – a common, avoidable staging failure |
| **CPU & TPM** | No **discontinued** CPU series: the ESX installer blocks them (e.g. Broadwell, Skylake-D/W, Kaby Lake). **Deprecated** series (e.g. Cascade Lake, AMD EPYC 7001/7002) are *"still Supported"* on all of 9.x and only trigger an installer warning, but are discontinued in the next major release, so plan their replacement ([KB 318697](https://knowledge.broadcom.com/external/article/318697)). Intel **Skylake-SP**, discontinued at 9.0 GA, is now supported in deprecated mode on 9.x with limitations ([KB 428874](https://knowledge.broadcom.com/external/article/428874)). Also confirm the server model is still on the BCG; some are marked *"VCF Supported. Confirm w/Vendor"*, which means the OEM provides the hardware support. TPM 2.0 firmware current, or TPM disabled |
| **Backups** | vCenter file-based backup configured; SDDC Manager + VCF Operations image-based backups to an external SFTP target. **With a vSphere Supervisor:** tick *Supervisors Control Plane* in the vCenter backup schedule and confirm a successful run just before the vCenter upgrade ([how](https://vcf-planning.hollebollevsan.nl/docs/10-supervisor-enablement/#supervisor-control-plane-backup-and-restore); why it matters going to 9.1: [field note](04-field-notes.md#a-past-vlcm-database-reset-deletes-supervisor-vms-on-the-91x-upgrade)) |
| **vSphere Lifecycle Manager** | All clusters managed by **vLCM images** – transition any remaining baseline-managed clusters first. Full walkthrough: [VUM to vLCM images migration](15-vum-to-vlcm-migration.md) |
| **DNS** | Strictly **lowercase** forward *and* reverse records for every existing and new name |
| **NTP** | Time sync healthy and consistent across all fleet components before the upgrade window |
| **vCenter root password** | **15–20 characters** (new 9.1 standard) |
| **Management Services IP block** | Free **/28 CIDR minimum** on the management network (or a dedicated network); **12 IPs minimum, 30 recommended**. FQDNs for: Fleet component service, Instance component service, VCF services runtime, Identity Broker, License Server |
| **Internal runtime range** | VCF services runtime uses **198.18.0.0/15** internally – must not overlap the management network. Changeable to 240.0.0.0/15 or 250.0.0.0/15 **only** via the deployment JSON spec |
| **vCenter temp IPs** | A temporary IP per vCenter for the reduced-downtime upgrade |
| **Host profiles** | Every host profile on every vCenter at version **8.0 or later**; older ones fail the vCenter upgrade validation ([KB 439270](https://knowledge.broadcom.com/external/article/439270)). Re-extract from an 8.0 host or delete unused ones – [details](04-field-notes.md#host-profiles-below-80-block-the-vcenter-9-upgrade) |
| **Cisco ACI VMM** *(if a VMM domain points at vCenter)* | Cisco supports ACI VMM on **VCF 9.0 only** (APIC 6.2(2)+); VCF 9.1 support is pending, so a 9.1 target needs Cisco's qualification first. After the upgrade, do host and cluster operations in **vCenter, not SDDC Manager**, or give each its own VDS. AVE must be gone before upgrading ([KB 450715](https://knowledge.broadcom.com/external/article/450715); details: [Cisco ACI VMM integration](04-field-notes.md#cisco-aci-vmm-integration)) |
| **vSAN HCL** | Update the vSAN Hardware Compatibility database; confirm Broadcom vSAN plugins are supported on the target build |
| **vSAN health** | Resolve every red/yellow **Skyline Health** finding (vSAN cluster → Monitor → Skyline Health) before upgrading; only silence alerts that are understood and accepted |
| **Certificates & passwords** | All component certs valid and not near expiry; all managed credentials valid |
| **Syslog** | vCenter syslog moves to **TLS on port 1514** |
| **vCLS** | vSphere Cluster Services is **deactivated by default** in 9.x – expect the behaviour change |
| **Licensing** | VCF 9 is **subscription-only** – no perpetual model, no 25-character keys; managed through VCF Operations and the **VCF Business Services console**. A valid term subscription with the required capacity must be in place **before** the upgrade window. VCF Operations must be licensed within **90 days** of upgrade; the License Server is deployed during Phase 3 (what registration and usage reporting send to Broadcom: [Licensing: what is sent to Broadcom](25-licensing-what-is-sent-to-broadcom.md)). **Upgrades from 8.x start in 90-day evaluation mode**; a fleet whose evaluation expires unlicensed must be reinstalled – [details](25-licensing-what-is-sent-to-broadcom.md#upgrades-from-8x-start-in-evaluation-mode) |

Cross-references in the sister repo,
[VCF9-DeploymentPlanning](https://vcf-planning.hollebollevsan.nl/) (foundational VCF9 detail that also
applies during an upgrade – don't duplicate it here):

- Firewall flows by zone – [Firewall & Ports](https://vcf-planning.hollebollevsan.nl/docs/07-firewall-ports/)
- Certificate-authority setup – [Prerequisites → Certificate authority](https://vcf-planning.hollebollevsan.nl/docs/prerequisites/#certificate-authority)
- Fleet SSO / Identity Broker – [SSO Configuration](https://vcf-planning.hollebollevsan.nl/docs/12-sso-configuration/)
- Ordered fleet shutdown/startup – [Shutdown / Startup](https://vcf-planning.hollebollevsan.nl/docs/13-shutdown-startup/)

## Run the pre-upgrade precheck

Run the **upgrade precheck in SDDC Manager** and resolve every error before
starting. Component-specific prechecks (VCF Automation especially) run again
inside each phase – a green fleet precheck is the entry gate, not the whole
story.

No finding should go into the upgrade window unowned: track each one to
resolution (or an explicit accepted-risk decision) and re-run the precheck
to confirm it clears before proceeding. This is the **go / no-go gate** –
the window opens only when every blocker is resolved (or explicitly
accepted) and the evidence exists to prove it, not on a verbal "looks fine."

Findings typically split across ownership tiers – some resolved directly,
some needing a customer-executed change (firewall rules, networking,
company policy), some requiring hardware-vendor investigation, and a small
remainder needing vendor support escalation. Agree ownership per finding;
don't assume one team can clear everything.

**Also run VDT per vCenter before the window opens**, to catch
vCenter-level issues early. The **VCF Diagnostic Tool for vSphere
(VDT)** – distributed as a normal, publicly available KB attachment –
runs directly on a vCenter appliance and checks DNS, NTP, disk space,
certificates, AD/Lookup Service integration, vCenter services, and VCHA:

```
cd /root/ && unzip vdt-<version_number>.zip && cd vdt-<version_number>
python vdt.py
```

See [VDT and lsdoctor: self-service diagnostic
tools](17-vdt-and-lsdoctor-diagnostics.md) for the full reference,
including what to do next if the Lookup Service / AD check turns up
something (lsdoctor). Two things change on a vCenter that is already on
**9.1.1**: the appliance has no `unzip`, and VDT 2.3.1 does not currently
run there – both covered in that doc.

---

## The upgrade sequence

Core spine for a **fleet with core components only** – **9 phases / 10
steps**. Each phase is a safe stopping point. For each phase, follow the
linked Broadcom TechDocs procedure; this doc gives the *order*, the *gotchas*,
and *what to validate before moving on*.

> Numbers below (node counts, sizes, effective versions) are from the planner
> at target **9.1.0.0400** – re-confirm for your build.

### Phase 1 – VCF Operations upgrade

Upgrade the **VCF Operations instance that manages the fleet** first. VCF
Operations is a **required component** in 9.x and must be on the target build
**before the SDDC Manager upgrade begins**. On a 5.2.x source this is the
transition **from Aria Operations** (via vRSLCM) to VCF Operations 9.1.

> **In-place vs. fresh install, re-IP, HA/CA, and registering vCenters as
> data sources** are covered in detail in
> [Operations modernization](05-operations-modernization.md) – read that
> before committing to a re-IP procedure or a content-migration plan.

- **Unified Cloud Proxy** (also **Universal Cloud Proxy / UCP**). 9.1 collects
  for VCF Operations, Operations for Logs, and the SDDC Manager / VCF
  Management integration from a **single** Cloud Proxy appliance (1 node, 1 IP)
  in the first VCF Instance. **Hard blocker: without a Cloud Proxy on the
  first VCF Instance, the upgrade cannot complete** – this applies even with
  no Aria stack present at all (deploy VCF Operations *and* a Cloud Proxy in
  that case; both are mandatory). **Legacy 8.18 vRealize Operations Cloud
  Proxies do not upgrade in place** into the unified model – deploy the new
  proxy and reconfigure the collection paths from SDDC Manager alongside this
  phase.
  **The upgrade plan does not deploy the UCP for you** – and log-data transfer
  from the old Operations for Logs needs a UCP in *split-proxy* mode
  ([field notes](04-field-notes.md#observability--cloud-proxy-logs-networks)).
- **Operations for Logs has no in-place upgrade to 9.x** – it is a fresh
  deployment regardless of source. Redeploy at 9.1 and re-import content
  packs, forwarding, agents, and RBAC. Plan it as its own step, not part of
  the Operations upgrade (see [conditional phases](#conditional-phases-optional-components)).
- **vRSLCM / Aria Suite Lifecycle is not upgraded in place.** Its lifecycle
  role is absorbed by VCF Operations fleet management and the VCF Management
  Services; its VIDM-management role disappears when VIDM is replaced by
  Identity Broker. Retire it after the Aria → VCF component migration is
  confirmed (see [Cleanup](#cleanup--decommission)).
- **Stored credentials have no menu entry of their own.** They sit behind
  a **Credentials** button on **Administration → Integrations**, which
  is useful when an integration needs its credentials re-entered after
  the upgrade. You can only view a credential you own, so log in as the
  user that created it. Field-observed on 9.x.

  > **Use the local `admin` account to create integrations and
  > credentials.** A credential created under a personal or AD account
  > is owned by that account, and nobody else can view it. When that
  > person leaves, or the account is disabled, the credential is stuck
  > with them. Doing this setup as `admin` keeps every credential in
  > one place that the team can always reach.

**Before moving on:** VCF Operations reachable and healthy; metrics still
flowing through the (unified) Cloud Proxy.

### Phase 2 – SDDC Manager upgrade

Upgrade **SDDC Manager** to the target build using the pre-9.1 SDDC Manager
UI. This is where the 9.1 fleet-management UI and the new upgrade workflow
appear; from here on, **NSX and vCenter are driven from SDDC Manager / VCF
Operations Fleet Management**, not their own upgrade tools. Re-run the fleet
precheck afterwards.

**Before moving on:** SDDC Manager UI healthy; inventory intact; prechecks
still green.

**The NSX back-in-time restriction (see [vCenter manual upgrade –
Before you start](07-vcenter-manual-upgrade.md#before-you-start-confirm-the-source-is-actually-on-a-supported-path),
KB 448135) can block this Plan Component Upgrade step fleet-wide, not just
for a domain running the incompatible NSX build.** See [Field notes: NSX
and vCenter](04-field-notes.md#nsx-and-vcenter) for a case where an
**imported** workload domain's NSX version blocked a
**management-domain-only** upgrade plan, even though that plan didn't
touch the imported domain at all – SDDC Manager validates the target
version against the whole fleet's component inventory before saving any
domain's plan. If blocked, check whether a later target build (e.g.
9.1.1.0 instead of 9.1.0.x) reopens the path before attempting any
workload-domain-level workaround. If the imported domain's NSX version
was auto-selected during import rather than chosen deliberately, see
[Converge and Import: bringing existing infrastructure under
VCF](22-converge-and-import-existing-infrastructure.md#the-shared-trap-auto-selected-nsx-version-can-be-chronologically-incompatible)
for the root cause and how to avoid it on the next import.

### Phase 3 – Deploy VCF Management Services + License Server

Deploy the new **VCF Management Services** cluster and the headless
**License Server**, then transfer licenses onto the new infrastructure. This
layer is new in 9.x – it hosts Fleet Lifecycle and SDDC Lifecycle services
that **replace** the standalone 9.0 Fleet Management Appliance and consolidate
the standalone Identity Broker.

Sizing (planner, target 9.1.0.0400):

| Component | Size | Nodes | vCPU | Memory | Storage |
| --- | --- | --- | --- | --- | --- |
| VCF Management Services nodes | Small | 4 | 12 | 24 GB | 3,000 GB |
| License Server | Small | 1 | 2 | 4 GB | 12 GB |

Extra IPs (up to 18 more, 30 recommended total) can be added later in the
VCF Operations Lifecycle UI as CIDR or individual IPs – they need not be
contiguous.

**Coming from 5.x with AVN?** The Aria components stay on their AVN
segments; that remains supported
([KB 443842](https://knowledge.broadcom.com/external/article/443842/vcf-91-brownfield-upgrade-support-for-vc.html)).
Choose the Management Services network before this phase. See
[AVN after an upgrade from 5.x](27-avn-after-upgrade.md).

**Known issues for 5.2.x → 9.1.2** ([VCF Operations 9.1.2.0 release
notes](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/release-notes/vmware-cloud-foundation-9-1-2-0-release-notes/vcf-operations-9-1-2-0-release-notes.html),
read 2026-11-24; TechDocs only, not seen in the field yet):

- **The input checks for the services runtime can be skipped.** Normally
  dynamic validation checks that the Platform, Fleet and Instance FQDNs
  resolve and don't answer ping, and that the IP pool addresses are free.
  *"If these checks are skipped, any incorrect input that is caught during
  the "Bootstrap VCF Services Platform" task causes the VCF management
  services upgrade to fail."* Check DNS and the IP pool by hand before you
  start this phase. If it already failed, the release notes give a reset:
  on SDDC Manager as root,
  `psql -h localhost -U postgres -d platform -c "delete from vcf_management_component where component_type='VSP'"`,
  then click **Upgrade** again in VCF Operations.
- **The management domain can show 5.2.4.0 afterwards.** After all
  management domain components are at 9.1.2, the Component Versions page
  under **Build → Lifecycle → VCF instances → mgmt** *"appears as
  5.2.4.0."* Workaround: *"None"*. Check the component builds instead.

**Before moving on:** Management Services cluster healthy; License Server
reachable; licenses assigned; vCenter(s) still show valid licensing.

### Phase 4 – VCF Automation upgrade *(if VCF Automation / Aria Automation is present)*

Upgrade **VCF Automation** (8.18.x → 9.1). A new instance is deployed; the
existing FQDN and node IPs are auto-transferred as VIPs, and an existing
external load balancer needs no config change. **VCF Automation must reside
on the management cluster** before VCF can upgrade it. Ensure enough
resources for all Automation components.

**VCF Operations Orchestrator** (formerly Aria Automation Orchestrator, if
present) upgrades alongside Automation to **Orchestrator 9.1** – on a
5.2.x source this is a **manual** step; on a 9.0.x source it is **driven by
VCF Operations**. Confirm which applies for your source build.

**Full procedure:** prerequisites, the import and blue-green upgrade steps,
what happens to tenants and organizations, the external Orchestrator and
the open questions are in [Aria Automation to VCF Automation
upgrade](26-aria-automation-to-vcf-automation-upgrade.md).

**Before moving on:** Automation portal reachable at its original FQDN;
catalog/deployments intact; Orchestrator (if present) on the target build.

### Phase 5 – NSX Local Manager upgrade

Upgrade the **NSX Local Manager(s)**. Check the **VMware Product
Interoperability Matrix** first. *(If NSX Federation is in play, the NSX
Global Manager upgrade comes first – see [conditional phases](#conditional-phases-optional-components).)*

**Before moving on:** NSX management plane healthy; no alarms; overlay intact.

### Phase 6 – vCenter upgrade

Upgrade **vCenter** via **VCF Operations → Fleet Management** – the
installer-UI upgrade path is deprecated. Gotchas:

- **Integrated Windows Authentication is removed in vCenter 9.** Dissolve the
  Active Directory domain join before upgrading – unjoin gracefully per
  KB 373004; move to another IdP configuration. Full walkthrough, including
  a permissions/roles backup before the switch:
  [IWA to AD-over-LDAPS migration](06-iwa-ldaps-migration.md).
- **RDU (reduced-downtime upgrade)** deploys a new appliance on the target
  build alongside the running one and copies data/config while the source
  stays online; the only outage is the **switchover** (~10 minutes per
  Broadcom KB 313288). **If it fails, it auto-reverts** to the source VM in
  its pre-upgrade state – no manual rollback needed. If the manual rollback
  procedure below is still required for a specific failure: shut down the
  target vCenter → run the script to stop the RDU → roll back the 8.0
  vCenter Workspace ONE broker precheck change → reboot vCenter.
- **After a successful RDU switchover, disconnect the source VM's network
  adapter.** If the old appliance is later powered back on while still
  connected, it will delete the new target VM (KB 313288). Do this before
  the source VM leaves the maintenance window, not as an afterthought.
- After the upgrade, re-check the vCenter Lifecycle Manager **depot token** –
  it can silently stop matching SDDC Manager's, and ESXi images vanish from
  the vCenter depot ([field notes](04-field-notes.md#entitlement-and-the-depot-download-token)).

**Before moving on:** vCenter on the target build; ELM (if used) intact; all
hosts connected.

### Phase 7 – ESX / host-cluster upgrade

Upgrade **ESX hosts** cluster by cluster via rolling maintenance mode, plus
any **vSAN witness** hosts. **NSX VIBs ship inside the ESX image** and
upgrade with the host – there is no separate NSX-on-host step between this
phase and [NSX finalize](#phase-8--nsx-finalize).

> **Hardware addendum replaces or wraps this phase.** On **Dell VxRail**,
> host/firmware/driver upgrades are delivered as a Dell-validated VxRail
> bundle and driven by Dell – **do not** use the online VxRail Manager UI /
> vCenter plugin path. See **[VxRail Addendum](vxrail-addendum.md)**.

**Before moving on:** all hosts on the target build; vSAN healthy;
resync complete; no HCL warnings.

### Phase 8 – NSX finalize

Run the **NSX upgrade finalization** step. *(With NSX Edge nodes present,
Edge upgrade + finalize happen together here – see
[NSX Edge & Finalize](10-nsx-edge-finalize.md).)*

**Before moving on:** NSX upgrade marked complete; Edge/transport nodes
healthy.

### Phase 9 – Effective versions (reference)

Not an action – a check. At target **9.1.0.0400** the planner reports these
*effective* builds (a component without a patch for the exact build reflects
its highest available version):

| Component | Effective build @ 9.1.0.0400 |
| --- | --- |
| vCenter Server | 9.1.0.0300 |
| ESX / vSphere | 9.1.0.0200 |
| NSX Local Manager | 9.1.0.0200 |
| SDDC Manager | 9.1.0.0400 |
| VCF Operations | 9.1.0.0400 |
| VCF Automation | 9.1.0.0200 |

Confirm each component landed on its expected build.

---

## Windows, ordering and rollback

- **Method.** The upgrade runs **sequentially** – one component, one domain at
  a time. Management domain first, then each workload domain, repeating the
  same phase order.
- **Windows.** Size the window per domain, not for the whole estate, and split
  it into an **unattended block** (host / firmware remediation – the bulk of
  the elapsed time) and **attended blocks** around it (the VCF Operations
  upgrade, config updates, prechecks, DR re-test). A single VxRail management
  + workload domain pair has run to roughly 80 hours end to end. Ask your
  Broadcom TC contact for their per-component time estimates to build the
  project plan from – use those alongside a real reference point like the
  above.

  **Rough per-component durations**, gathered from field experience and
  general Broadcom planning guidance rather than any single authoritative
  source (single management domain plus workload domains; excludes time to
  resolve blockers found along the way, and will vary by hardware and
  environment size – treat these as a starting point to validate against
  your own TC's numbers, not a commitment):

  | Domain | Component | Est. time | Notes |
  | --- | --- | --- | --- |
  | MGMT | SDDC Manager | ~1.0 hr | First component upgraded |
  | MGMT | NSX-T (Edges / TN / Manager) | ~4.0 hrs | |
  | MGMT | Witness node | ~0.5 hr | If applicable |
  | MGMT | vCenter Server | ~1.0 hr | |
  | MGMT | ESXi (per host) | ~11.0 hrs | Scales with host count |
  | WLD 1+ | NSX-T (shared across WLDs) | ~8.0 hrs | Single upgrade, all WLDs |
  | WLD 1+ | vCenter Server | ~1.0 hr | Per WLD |
  | WLD 1+ | ESXi (per host) | ~8-13 hrs | WLDs can run in parallel |
  | All | Aria Suite LCM | ~1.0 hr | If in scope |
  | All | Post-upgrade checks | TBD | Final step, full environment |
- **Safe stopping points.** Every phase boundary is a safe stop – run the
  "before moving on" checks, then either continue or pause. Do not stop
  mid-phase.
- **Rollback.** Recovery is **per-component – there is no single "undo"**:
  - **VCF Operations** – snapshot each node before starting (cluster
    offline, memory excluded); rollback is a snapshot revert.
  - **SDDC Manager & NSX Manager** – not cleanly reversible; the backout
    position is restore-from-backup (NSX Manager: file-level backup only),
    so pre-upgrade backups must be verified first.
  - **vCenter** – the reduced-downtime upgrade auto-reverts on failure
    (Phase 6); no manual rollback needed in the normal case.
  - **Avi** – Avi's own System / Controller / SE-group rollback, where
    present as a conditional phase. Config changes made after the upgrade
    are lost, and per Broadcom rollback is not possible once the VCF
    upgrade is complete – see [Avi + License Hub upgrade](09-avi-license-hub-upgrade.md#rollback).
  - **ESX / host** – forward-only; rollback is only possible within the
    maintenance window, not after.

  **Write down** the agreed per-phase backout position before the window –
  this is one of the things a Technical Consultation gate expects as
  evidence, not just a verbal agreement.
- **Prechecks are a loop.** The fleet precheck is the entry gate; component
  prechecks re-run inside each phase. Expect to iterate – clear, re-run,
  proceed.

---

## Conditional phases (optional components)

When optional components are present the planner expands the plan (example:
SRM + Avi + HCX + NSX Federation + vSphere Supervisor + VCF Operations for
Logs + vSAN File Service → **15 phases / 17 steps**). The inserts and where
they slot into the core spine:

| Inserted phase | Position | Notes |
| --- | --- | --- |
| **Disaster Recovery Products** | before the core (ahead of SDDC Manager) | Converge SRM / vSphere Replication to **Protection and Recovery** – own doc: [Disaster Recovery](02-disaster-recovery.md) |
| **Upgrade Avi Load Balancer + Deploy License Hub** | after DR Products, before SDDC Manager | Avi 32.1.1+ is a hard blocker for NSX / vCenter 9.1. Later upgrades on 32.1.x go through the CLI, not the UI (KB 456265). Own doc: [Avi + License Hub upgrade](09-avi-license-hub-upgrade.md) |
| **VMware HCX** | after VCF Automation, before the NSX/vCenter/host tier | HCX Manager at every paired site, then the Service Mesh appliances. **All paired appliances** must reach VCF Operations HCX 9.0 or later – per Broadcom, 9.0+ appliances *"are not compatible with earlier versions and pairing breaks"*. Own doc: [HCX upgrade](23-hcx-upgrade.md) |
| **NSX Global Manager upgrade** | before NSX Local Manager | **NSX Federation only.** See [NSX Federation in detail](#nsx-global-manager--federation-in-detail) |
| **vSphere Supervisor** | after vCenter (Phase 6), before the ESX host phase (Phase 7) | Upgrade vSphere Kubernetes Service to 3.6.0 or later first (every VKS cluster on VKr 1.32+ beforehand), then the Supervisor. See [vSphere Supervisor in detail](#vsphere-supervisor-in-detail) |
| **NSX Edge & NSX Finalize** | replaces the plain "NSX finalize", after the host phase | Edge nodes upgraded last, after ESX/host kernels, then finalize. Own doc: [NSX Edge & Finalize](10-nsx-edge-finalize.md) |
| **Post-Infrastructure Products → Log Management** | after NSX finalize (after Operations for Networks, before Identity Broker) | Deploy fresh Log Management as part of VCF Management Services. Own doc: [Log Management migration](11-log-management-migration.md) |
| **Operations for Networks** (vRNI / Aria Operations for Networks) | with the operations tier | Upgrade-path is version-gated – e.g. 6.14.1 reaches 9.1.0.0100 but not 9.1.0.0200 directly, and the newest 6.14.x may have no 9.x path. Collector nodes are version-locked to the platform – redeploy / re-pair |
| **vSAN File Service** | after Log Management, after the vSAN on-disk format upgrade | Rolling File Service agent (OVF) refresh, driven from the vSphere Client. See [vSAN File Service in detail](#vsan-file-service-in-detail) |

Re-run the planner with the real component list for the authoritative
insert points.

Several of the conditional workstreams have their own docs:

- **[Disaster Recovery](02-disaster-recovery.md)** – SRM / vSphere Replication
  convergence to VCF Protection and Recovery (runs *before* the core upgrade).
- **[Avi + License Hub upgrade](09-avi-license-hub-upgrade.md)** – Avi
  Controller/Service Engine upgrade and the separate License Hub appliance
  (runs before SDDC Manager).
- **[Aria Automation to VCF Automation upgrade](26-aria-automation-to-vcf-automation-upgrade.md)** –
  prerequisites, import and blue-green upgrade, tenants and organizations
  (mapped to VM Apps organizations), and the separate upgrade of an
  external Orchestrator (Phase 4).
- **[HCX upgrade](23-hcx-upgrade.md)** – HCX Manager at every paired site,
  then the Service Mesh appliances; version and pairing rules, rollback,
  and VCF Operations-driven HCX lifecycle once on 9.1 (runs after VCF
  Automation, before the NSX tier).
- **[NSX Edge & Finalize](10-nsx-edge-finalize.md)** – Edge cluster upgrade
  and NSX finalize, replacing the plain Phase 8 (runs after the host phase).
- **[Log Management migration](11-log-management-migration.md)** – VCF
  Operations for Logs migration to Log Management 9.1 (runs after NSX
  finalize). From Log Insight / Aria Operations for Logs 8.x, see
  [Log Insight to Log Management](28-log-insight-to-log-management.md)
  for what moves which way, part by part.
- **[Identity Broker migration](03-identity-broker-migration.md)** – VIDM /
  Workspace ONE Access → VCF Identity Broker (runs *after* the core upgrade).

### NSX Global Manager / Federation in detail

**NSX Federation** = one or more **NSX Global Manager** clusters (Active +
Standby) coordinating the NSX Local Manager instances across sites. Detect it
from NSX Manager (**System → Location Manager**), from the presence of Global
Manager appliances, or from the Dell Technical Consultation checklist ("NSX
Federation: Yes / No").

- **Order.** The Global Managers upgrade **before** the Local Managers – the
  upgrade coordinator does the GM cluster (standby node first, then active).
  Only then does the Local Manager phase (core [Phase 5](#phase-5--nsx-local-manager-upgrade))
  run, followed by Edge and finalize.
- **Prerequisites.** Every site's NSX on a version the target supports
  (check the interoperability matrix); inter-site tunnel / RTEP connectivity
  healthy; a fresh Global Manager backup.
- **In a VCF context** the whole NSX upgrade – GM → Local Manager → Edge →
  hosts → finalize – is driven from **SDDC Manager / VCF Operations Fleet
  Management** once SDDC Manager is on 9.1, not from NSX's own tooling.
- **Before moving on:** Location Manager healthy; every location connected;
  Global Managers on the target build.

Broadcom reference: "Upgrading NSX Global Manager Nodes in a Federated
Environment" (techdocs, under *Upgrading Cloud Foundation*).

### vSphere Supervisor in detail

**Position: after vCenter, before the ESX host phase** – between core
[Phase 6](#phase-6--vcenter-upgrade) and [Phase 7](#phase-7--esx--host-cluster-upgrade),
after NSX Local Manager (and the NSX Global Manager, if federated), ahead of
any vSAN witness and the host kernels. KB 440630's core sequence does not
list it – it is an inserted advanced-product step.

- **Driven by vCenter Workload Management / vLCM**, not SDDC Manager or Fleet
  Management. Follow the "Upgrade a Supervisor cluster" procedure.
- **Supervisor clusters must be on vLCM images.** A Supervisor on a
  baseline / VUM cluster is not supported – transition it first. (The general
  vLCM-only rule, called out explicitly for Supervisor.)
- **The Supervisor version must match the vCenter version.** Auto-upgrade was
  removed at vCenter 9.0, so once vCenter is on the target build the
  Supervisor is out of step until it is upgraded.
- **It touches the hosts.** The Supervisor upgrade rolls each ESX host in the
  cluster through maintenance mode to install the Spherelet – budget for that
  on top of the Phase 7 host remediation.
- **The vSphere Kubernetes Service itself comes first.** Broadcom's
  [upgrade order](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/deployment/upgrading-cloud-foundation.html)
  lists *"Upgrade vSphere Kubernetes Service to 3.6.0 or later"* as its
  own step, after vCenter and directly **before** the Supervisor upgrade.
  Prerequisites per the
  [VKS 3.6 release notes](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-service-administration-and-development/9-1/release-notes/vks-release-notes/vmware-tanzu-kubernetes-grid-service-36-release-notes.html):
  - **Supervisor Kubernetes version 1.30 or later** – available with
    vCenter 9.0 and vCenter 8.0 Update 3g and above.
  - **Every VKS cluster on VKr 1.32 or later** – *"VKS 3.6 drops
    compatibility for VKr v1.31. Before upgrading to VKS 3.6, you must
    ensure all your VKS Clusters are running at least on VKr 1.32."*
    Clusters still on VKr 1.31 or older therefore need a cluster upgrade
    **before** this step, not only after the Supervisor.
  - **VKS 3.3 or later already on the Supervisor** for a direct upgrade
    to 3.6; older versions need an intermediate hop (check the upgrade
    path tool in the interoperability matrix).

  The
  [procedure](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-service-administration-and-development/9-1/managing-vsphere-kubernetes-service/installing-and-upgrading-the-tkg-service/upgrade-the-tkg-service-version.html)
  runs per Supervisor in the vSphere Client: first register the new VKS
  version, then **Supervisor Management → Services → vSphere Kubernetes
  Service tile → Actions → Install on Supervisors**, pick the target
  version and Supervisor, confirm service compatibility and click **OK**.
  The tile shows the resulting version and status; `kubectl get kr`
  also works. The 9.1 page also lists regional Harbor, installed on the
  Supervisor or one in the same region, as a prerequisite.
- **vSphere Kubernetes Service (VKS / Tanzu guest) clusters** move to newer
  VKr versions *after* the Supervisor, against the Supervisor ↔ VKS
  compatibility matrix. The VKr 1.32 minimum above is the exception that
  has to be met beforehand.
- **Before moving on:** Supervisor control plane healthy and on the matching
  version; namespaces and workloads intact.

Broadcom reference: "Upgrade a Supervisor cluster" (vSphere Supervisor
installation and configuration → *Updating vSphere Supervisor* → *Managing a
Supervisor cluster using vLCM*); vSphere Supervisor release notes.

### vSAN File Service in detail

**Position: last of the conditional phases** – after Log Management, at the
tail of the host-domain work, alongside the other post-host vSAN tasks in
[Post-upgrade validation](#post-upgrade-validation). Applies only when
**vSAN File Service** is enabled on a cluster.

- **Order: after the vSAN on-disk format upgrade.** Prerequisites are ESX
  hosts upgraded → vCenter upgraded → **vSAN on-disk format upgraded**; the
  File Service agent upgrade runs after all three.
- **What is upgraded.** The per-host **File Service agent VMs** (OVF). In the
  vSphere Client: cluster → **Configure → vSAN → Services → File Service →
  Edit → Check upgrade**, choose **Automatic** (pull the OVF) or **Manual**
  (supply the OVF), then **Upgrade**.
- **Manual mode needs the files downloaded ahead of time – this is a
  do-it-yourself step, not something the wizard fetches or prompts you
  through.** **Automatic** needs the vCenter's depot/internet reachability
  to pull it directly; where that's not available (restricted / air-gapped
  environments, or the automatic pull otherwise fails), **Manual** is the
  only option, and it just presents a file picker – it doesn't tell you
  where to get the files. On the **Broadcom Support Portal**: search
  **Cloud Foundation** → select the target release (**9.1.1**) → the
  **VMware vSAN** product page → **Drivers & Tools** tab → **VMware vSAN
  File Services Appliance** section. **It's not a single OVA – download
  every file in that section**: the `.ovf`, its `.mf` and `.cert`
  signature files, and the **three separate `.vmdk` disks**
  (`cloud-components`, `log`, `system`) – six files in total for the 9.1.1.0
  build. The wizard's file picker needs the `.ovf` pointed at, but it reads
  the `.mf`/`.cert`/`.vmdk` files from the same local folder during
  deployment – grabbing only the `.ovf` fails partway through. Download all
  six into the same folder **before** starting the wizard, not after
  hitting the file picker and realizing more is needed.
- **Rolling.** "The upgrade is performed on a rolling basis" – agents are
  replaced host by host. File server containers **fail over to other agent
  VMs** as each is refreshed.
- **Triggered from the vSphere Client**, not SDDC Manager / VCF Operations and
  not Skyline Health.
- **File shares stay accessible during the upgrade**, with **brief
  interruptions** possible as containers fail over.
- **Before moving on:** every File Service agent on the new version and
  healthy (no degraded / redeploying agents), all file shares served, vSAN
  Skyline Health clean for File Service.

Broadcom reference:
[Upgrade vSAN File Service](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/deployment/upgrading-cloud-foundation/upgrade-the-management-domain-to-vmware-cloud-foundation-5-2/upgrade-vsan-file-service.html).

### Identity: VIDM / Workspace ONE Access → VCF Identity Broker

VCF 9 replaces VMware Identity Manager (VIDM) / Workspace ONE Access with
**VCF Identity Broker (VIDB)**. It is **not an in-place upgrade** – Identity
Broker ships fresh with VCF Management Services (Phase 3), and the transition
is a distinct workstream run **after** the core upgrade: parallel-run,
bring users/groups across, rebuild the directory / IdP connection, federation,
MFA policies and branding by hand, re-point the components, then retire VIDM.

Full procedure, prerequisites, and what does / does not carry:
**[Identity Broker migration](03-identity-broker-migration.md)**.

---

## Post-upgrade validation

Re-run the fleet precheck and compare the results against the pre-upgrade
baseline, re-check **vSAN Skyline Health**, and confirm every check
returns GREEN. Document any residual items or exceptions and package the
evidence for handover, the same way the pre-upgrade findings were tracked
to closure.

- **Component builds** – every component on its expected build (Phase 9 table).
- **VMware Tools** – upgrade guests to **13.1**. Also re-verify the
  **ProductLocker** shared-repository location on every host – it's a
  per-host setting with no guarantee it survives an ESXi upgrade, see
  [VMware Tools ProductLocker](18-vmware-tools-productlocker.md).
- **VM hardware compatibility** – bump VM compatibility where appropriate.
- **vSAN on-disk format** – upgrade the on-disk format version.
- **vSAN File Service** – upgrade if in use; runs *after* the on-disk format
  upgrade – see [vSAN File Service in detail](#vsan-file-service-in-detail).
- **vSphere Distributed Switch** – upgrade vDS versions
  ([TechDocs](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/deployment/upgrading-cloud-foundation/upgrade-the-management-domain-to-vmware-cloud-foundation-5-2/upgrade-vsphere-distributed-switch-versions.html)).
  Broadcom marks this step **optional** – it is only needed *"to take
  advantage of features that are available only in the later versions"*.
  A vDS with no host members can keep a stale "upgrade in progress"
  banner afterwards – see the [field notes](04-field-notes.md#nsx-and-vcenter).
- **VCF configuration upgrades** – the last step in Broadcom's list for
  the management domain, after vSAN File Service. They reconcile the
  actual configuration with the prescribed one and *"might be required
  after you apply software upgrades"*. In **VCF Operations → Build →
  Lifecycle → VCF Instances**, select the instance and the domain, open
  the **Upgrades** tab, **Run Precheck**, then expand **Available
  Configuration Upgrades** and **Apply All**. Broadcom requires a
  **maintenance window**. Domains can run in parallel, but never two
  configuration upgrades on the same domain at once. Pending ones *"do
  not block future BOM upgrades"*
  ([TechDocs](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/deployment/upgrading-cloud-foundation/upgrade-the-management-domain-to-vmware-cloud-foundation-5-2/apply-configuration-updates.html)).
- **Licensing** – all vCenter/NSX/host licenses assigned from the License
  Server; no connectivity errors between vCenter and the License Server.
- **Certificates** – re-issue or replace certificates for every new appliance
  (Management Services, License Server, Identity Broker, unified Cloud Proxy,
  Protection and Recovery); update trust on downstream integrations.
- **Identity** – SSO login works at every portal via Identity Broker;
  federation to the upstream IdP re-validated.
- **Integrations** – re-validate ServiceNow round-trips, log forwarding and
  content packs, custom dashboards and reports, vRO workflows, and any API
  consumers.
- **Disaster Recovery** – re-test a recovery plan against the converged
  Protection and Recovery appliance.
- **Backups** – reconfigure backup targets for the new appliances; re-verify
  image-based / file-based backups run clean; take fresh baselines. From
  9.1.1 the SDDC Manager backup no longer holds the credentials database:
  add a regular credentials export, and check the recovery procedure
  against [VCF Recovery Coordinator](36-vcf-recovery-coordinator.md).
- **Fleet health** – SDDC Manager and VCF Operations report a healthy fleet;
  run a fresh precheck.
- **What is still on the old version** – everything above covers the
  management domain of the first VCF Instance. Per Broadcom's high-level
  order, the management domains of the **remaining VCF instances** in the
  fleet come next. **Workload domains** are optional and *"can be
  performed at any time after the management domain of the respective
  instance is already upgraded"* – plan them as their own Day-N windows
  ([TechDocs](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/lifecycle-management/upgrade-workload-domains-to-vcf-5-2.html)),
  and record which domains are still behind in the handover.

**Spot-check builds, VMware Tools, vSAN on-disk format, and vDS version with
PowerCLI** (a fleet-wide sweep across the checklist's build/Tools/vSAN/vDS
rows – it does not replace the fleet precheck or Skyline Health, both of
which look deeper than these surface-level properties):

> **Lab-verified 2026-09-19** (my holodeck lab, PowerCLI 13.3.0, vCenter/ESXi
> 9.1.1) – run as shown below, with one fix from what first shipped here:
> `Get-VsanClusterConfiguration` does **not** expose a `DiskFormatVersion`
> property on this PowerCLI version at all (confirmed by dumping every
> property on the returned object – it isn't there), so the vSAN check below
> uses `Get-VsanDiskGroup` instead, which does carry it, per host and disk
> group. The build and VMware Tools checks ran clean as originally written.
> One thing to expect, not a bug: VCF appliance VMs (SDDC Manager, VCF
> Operations, NSX Manager, etc.) report `guestToolsUnmanaged` rather than
> `guestToolsCurrent` – that's normal for their bundled open-vm-tools and
> doesn't mean they're behind; the filter below still lists them, so expect
> noise from appliances on every run, not just from genuinely outdated Tools
> on workload VMs.
>
> **The `Get-VDSwitch` line – Lab-verified 2026-09-21** (same holodeck lab,
> PowerCLI 13.5.1, vCenter 9.1.1): ran clean, returning `Name`, `Version`
> (a plain string, e.g. `"9.1.0"` – not automatically flagged against a
> target), `NumUplinkPorts`, and `NumPorts` per switch. Compare `Version`
> by eye against the target vDS version from [Pick a VDS
> version](08-vss-to-vds-migration.md#before-touching-anything).

```powershell
# Component builds - compare against the Phase 9 effective-versions table
Get-VMHost | Select-Object Name, Version, Build | Sort-Object Name
(Get-View ServiceInstance).Content.About |
  Select-Object FullName, Version, Build

# VMware Tools - flag anything not on the target version (13.1 at time of writing)
# Appliance VMs normally show guestToolsUnmanaged (bundled open-vm-tools) - expected, not a gap.
Get-VM | Get-View | Select-Object Name,
  @{N="ToolsVersion";E={$_.Config.Tools.ToolsVersion}},
  @{N="ToolsStatus";E={$_.Guest.ToolsVersionStatus}},
  @{N="ToolsRunningStatus";E={$_.Guest.ToolsRunningStatus}} |
  Where-Object { $_.ToolsStatus -ne "guestToolsCurrent" }

# vDS versions - compare against the target vCenter's max-supported version
Get-VDSwitch | Select-Object Name, Version, NumUplinkPorts, NumPorts

# vSAN on-disk format version - per host, per disk group (Get-VsanClusterConfiguration has no
# DiskFormatVersion property to read this from)
Get-Cluster | Get-VsanDiskGroup |
  Select-Object VMHost, Name, DiskGroupType, DiskFormatVersion, IsMounted
```

Anything reported here as behind target still needs the corresponding
upgrade action (host remediation, guest Tools upgrade, vSAN disk-format
upgrade) – this script only surfaces the gap, it doesn't fix it.

---

## Cleanup / decommission

After the fleet is stable on 9.1:

- **9.0 Fleet Management Appliance** – decommission; it is fully replaced by
  Fleet Lifecycle / SDDC Lifecycle services in VCF Management Services. Do
  not use it for any further upgrades.
- **Standalone Identity Broker VMs** – consolidated into VCF Management
  Services; ready for decommissioning (no downtime if on the management
  network).
- **vRSLCM / standalone Aria appliances** – retire once the Aria → VCF
  Operations / VCF Automation transition is confirmed.
- **Pre-upgrade snapshots** – delete once the upgrade is confirmed
  successful; leaving them attached causes performance degradation.
- General Day-N component removal/reinstall guidance –
  [Remove Components (VCF9-DeploymentPlanning)](https://vcf-planning.hollebollevsan.nl/docs/16-remove-components/).

---

## Hardware addenda

| Hardware | Addendum |
| --- | --- |
| Dell VxRail | [VxRail Addendum](vxrail-addendum.md) – replaces Phase 7, plus VxRail-specific prechecks and post-upgrade validation |
