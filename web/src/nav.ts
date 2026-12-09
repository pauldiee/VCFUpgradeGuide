// Ordered navigation manifest for the upgrade-planning docs. The docs
// themselves carry no frontmatter (they double as GitLab/GitHub-rendered
// .md), so labels, icons and the flow order live here. `slug` matches the
// glob collection id (filename without extension).
//
// `step` doubles as a per-page eyebrow label: general flow steps use
// "Overview" / "Planning" / "Pre-upgrade prep" / "Phase guide" /
// "Post-upgrade" / "Day 2" / "Troubleshooting";
// hardware-specific addenda use "Addendum". A guide scoped to only one
// licensing model gets a " · VCF only" / " · VVF only" suffix (see
// docs/01-overview.md's "Confirm which track applies" for what that split
// means) — guides applicable to both stay unsuffixed, with the
// applicability stated in the blurb instead.
//
// `band` is the coarser grouping used by the mega-menu's "Guides" panel (see
// REFERENCE_BANDS). The overview doc has no band – it's the entry point/spine,
// rendered as its own plain nav link rather than inside the dropdown.
//
// `tracks` is which of the three landing pages (/vcf/, /vvf/, /vsphere/)
// this item's card shows up on. It's a separate, required field rather than
// parsed out of `step`/`blurb` so every item forces an explicit call – see
// docs/01-overview.md's "Confirm which track applies" for what the vcf/vvf
// split means, and docs/12-vsphere-standard-upgrade.md for why plain
// vSphere reuses the VVF procedure rather than getting its own. The
// full-VCF and standalone-VVF spines (docs/13, docs/14) sit right after
// 01-overview in this array on purpose, so each track's landing page leads
// with its own dedicated procedure doc, not just the shared Overview.
export type Track = 'vcf' | 'vvf' | 'vsphere' | 'migrate';

// The side-by-side migration set (docs/29 onwards) is its own route, not an
// upgrade track: it has its own landing page (/migrate/), its own dropdown in
// the top navigation and its own sidebar group. Its items carry this band,
// which is deliberately NOT in REFERENCE_BANDS, so they stay out of the
// Guides mega-menu (keeps that grid at six bands). Order = NAV order = phase
// order. Pages that are planned but not written yet are listed in
// MIGRATION_PLANNED for the landing page only.
export const MIGRATION_BAND = 'Side-by-side migration';
export const MIGRATION_PLANNED: { label: string; blurb: string; icon: string }[] = [
];

export interface NavItem {
  slug: string;
  step: string;
  label: string;
  icon: string; // Font Awesome Classic Solid name
  blurb: string;
  band?: string;
  tracks: Track[];
}

// Render order for the mega-menu's guide bands.
// Six bands on purpose: the mega-menu's .ref-grid is three columns wide, so
// six fills two even rows. Think twice before adding a seventh.
export const REFERENCE_BANDS = [
  'Planning & licensing',
  'Pre-upgrade prep',
  'Phase guides',
  'Post-upgrade & Day 2',
  'Troubleshooting & tools',
  'Hardware addenda',
] as const;

// TODO: replace with the actual general upgrade-flow doc set as it's written.
export const NAV: NavItem[] = [
  {
    slug: '01-overview',
    step: 'Overview',
    label: 'Overview',
    icon: 'clipboard-check',
    blurb: 'Shared prerequisites and target-build guidance, plus a pointer to the full-VCF and standalone-VVF sequences below.',
    tracks: ['vcf', 'vvf', 'vsphere'],
  },
  {
    slug: '13-vcf-upgrade-sequence',
    step: 'Overview · VCF',
    band: 'Phase guides',
    label: 'Full VCF upgrade sequence',
    icon: 'diagram-project',
    blurb: 'The 9-phase spine, prerequisites, conditional phases, post-upgrade validation, and cleanup for a fleet driven through VCF Management Services.',
    tracks: ['vcf'],
  },
  {
    slug: '14-standalone-vvf-upgrade',
    step: 'Overview · VVF',
    band: 'Phase guides',
    label: 'Standalone VVF upgrade',
    icon: 'layer-group',
    blurb: 'The 6-step manual procedure for VMware vSphere Foundation with no VCF Management Services layer.',
    tracks: ['vvf'],
  },
  {
    slug: '19-vvf-vs-vcf-feature-comparison',
    step: 'Planning',
    band: 'Planning & licensing',
    label: 'VVF vs VCF feature comparison',
    icon: 'scale-balanced',
    blurb: 'Side-by-side VVF vs VCF tables from Broadcom\'s 9.1.1 comparison whitepaper: VCF Operations, Log Management, compute, storage, networking, VKS, add-ons, and upgrade paths from older SKUs. Applies to the VCF/VVF licensing decision.',
    tracks: ['vcf', 'vvf'],
  },
  {
    slug: '22-converge-and-import-existing-infrastructure',
    step: 'Planning',
    band: 'Planning & licensing',
    label: 'Converge and Import existing infrastructure',
    icon: 'right-to-bracket',
    blurb: 'Converge (VCF Installer, brownfield vSphere into a new VCF or VVF instance) vs. Import (VCF Operations, an existing vCenter into a new workload domain on an already-running fleet) – prerequisites, version bars, and the NSX auto-selection back-in-time trap both share. Import is VCF only.',
    tracks: ['vcf', 'vvf'],
  },
  {
    slug: '29-side-by-side-migration',
    step: 'Side-by-side migration',
    band: MIGRATION_BAND,
    label: 'Overview: build new, then migrate',
    icon: 'truck-moving',
    blurb: 'Build a new VCF or VVF 9 environment next to the old one, carry roles, tags, storage policies, folders and networks over, then migrate the VMs with or without HCX. Five questions to pick the route, seven phases each closed by a check.',
    tracks: ['migrate'],
  },
  {
    slug: '30-carry-over-vcenter-configuration',
    step: 'Side-by-side migration',
    band: MIGRATION_BAND,
    label: 'Phase 2: vCenter configuration',
    icon: 'tags',
    blurb: 'Phase 2 of a side-by-side migration, step by step: roles, tag categories and tags, custom attributes, storage policies, folders and permissions, resource pools and DRS rules, templates and content libraries, with the commands and a check after each step.',
    tracks: ['migrate'],
  },
  {
    slug: '31-carry-over-networks-and-firewall',
    step: 'Side-by-side migration',
    band: MIGRATION_BAND,
    label: 'Phase 3: networks and firewall',
    icon: 'network-wired',
    blurb: 'Phase 3 of a side-by-side migration, step by step: the network mapping table, VDS port groups, NSX segments and profiles, the NSX distributed firewall with Jeroen Buren\'s toolkit, and the services on the NSX gateways (NAT, load balancer, DHCP, DNS, VPN, gateway firewall), each with commands, undo and a check.',
    tracks: ['migrate'],
  },
  {
    slug: '34-prove-the-path',
    step: 'Side-by-side migration',
    band: MIGRATION_BAND,
    label: 'Phase 4: prove the path',
    icon: 'vial-circle-check',
    blurb: 'The gate before the first wave: every network flow tested from both ends with a command per flow, HCX diagnostics and Transport Analytics, a test VM there and back per route, the checks after each move, measured durations, and a signed evidence sheet.',
    tracks: ['migrate'],
  },
  {
    slug: '32-migrating-without-hcx',
    step: 'Side-by-side migration',
    band: MIGRATION_BAND,
    label: 'Phase 5: migrating without HCX',
    icon: 'right-to-bracket',
    blurb: 'Advanced Cross vCenter vMotion in waves: which way to start a migration, sizing a wave, a five-step runbook per wave, encrypted VMs, VDS versions, EVC, and moving a VM back.',
    tracks: ['migrate'],
  },
  {
    slug: '33-migrating-with-hcx',
    step: 'Side-by-side migration',
    band: MIGRATION_BAND,
    label: 'Phase 5: migrating with HCX',
    icon: 'arrow-right-arrow-left',
    blurb: 'HCX Mobility Groups in waves: a migration type per VM, what HCX carries over, sync and switchover windows, special cases, moving a VM back, and common migration errors. Building HCX stays in the deployment-planning guide.',
    tracks: ['migrate'],
  },
  {
    slug: '35-cutover-and-clean-up',
    step: 'Side-by-side migration',
    band: MIGRATION_BAND,
    label: 'Phase 6: cutover and clean-up',
    icon: 'flag-checkered',
    blurb: 'Per network: what else still uses it, moving the gateway (HCX unextend with Connect cloud network, or the network team without HCX) and the checks after. Then repointing what still points at the source, removing HCX in the order Broadcom documents, and retiring the source after a quiet period.',
    tracks: ['migrate'],
  },
  {
    slug: '24-vcf-operations-sizing-and-scaling',
    step: 'Planning',
    band: 'Planning & licensing',
    label: 'VCF Operations sizing and scaling',
    icon: 'maximize',
    blurb: 'VCF Operations 9.1 node sizes and object / metric limits from Configuration Maximums, how to check whether the current size still fits, and how to scale up (bigger nodes) or scale out (more nodes, cloud proxies). VCF or VVF.',
    tracks: ['vcf', 'vvf'],
  },
  {
    slug: '25-licensing-what-is-sent-to-broadcom',
    step: 'Planning',
    band: 'Planning & licensing',
    label: 'Licensing: what is sent to Broadcom',
    icon: 'file-shield',
    blurb: 'What the VCF 9 registration and license usage files contain field by field, how to inspect them yourself, connected vs. disconnected mode, and what happens when usage is not reported within 180 days. VCF or VVF.',
    tracks: ['vcf', 'vvf'],
  },
  {
    slug: '27-avn-after-upgrade',
    step: 'Planning · VCF only',
    band: 'Planning & licensing',
    label: 'AVN after an upgrade from 5.x',
    icon: 'network-wired',
    blurb: 'Keep or migrate the Application Virtual Networks after a VCF 5.x to 9.1 upgrade: what Broadcom says, the matching 9.1 network model, and where each component lands. VCF only.',
    tracks: ['vcf'],
  },
  {
    slug: '02-disaster-recovery',
    step: 'Pre-upgrade prep',
    band: 'Pre-upgrade prep',
    label: 'Disaster Recovery',
    icon: 'shield-halved',
    blurb: 'SRM / vSphere Replication convergence to VCF Protection and Recovery, before the core upgrade. Applies to VCF, VVF, or pre-9 vSphere.',
    tracks: ['vcf', 'vvf', 'vsphere'],
  },
  {
    slug: '06-iwa-ldaps-migration',
    step: 'Pre-upgrade prep',
    band: 'Pre-upgrade prep',
    label: 'IWA to LDAPS migration',
    icon: 'user-lock',
    blurb: 'Move a vCenter off Integrated Windows Authentication to AD-over-LDAPS before Phase 6, with a permissions/roles backup. vCenter-level, applies to VCF and VVF alike.',
    tracks: ['vcf', 'vvf', 'vsphere'],
  },
  {
    slug: '08-vss-to-vds-migration',
    step: 'Pre-upgrade prep · VVF only',
    band: 'Pre-upgrade prep',
    label: 'VSS to VDS migration',
    icon: 'network-wired',
    blurb: 'Migrate a cluster off the Virtual Standard Switch to a vSphere Distributed Switch before extending a standalone VVF fleet to full VCF – NSX and SDDC Manager / Fleet Management both require VDS. Standalone VVF extending to full VCF only.',
    tracks: ['vvf'],
  },
  {
    slug: '15-vum-to-vlcm-migration',
    step: 'Pre-upgrade prep',
    band: 'Pre-upgrade prep',
    label: 'VUM to vLCM images migration',
    icon: 'layer-group',
    blurb: 'Transition any remaining vLCM-baseline-managed clusters and standalone hosts to vLCM images before the ESX host phase – the PowerShell script for VCF, the vSphere Client for standalone VVF. Applies to VCF and VVF.',
    tracks: ['vcf', 'vvf'],
  },
  {
    slug: '16-vcenter-proxy-configuration',
    step: 'Pre-upgrade prep',
    band: 'Pre-upgrade prep',
    label: 'vCenter proxy configuration',
    icon: 'network-wired',
    blurb: 'Configuring the vCenter appliance\'s own outbound proxy – the 7.0.x/8.0.x file method and the different, JSON-based 9.x method. Applies to VCF, VVF, or standalone vSphere.',
    tracks: ['vcf', 'vvf', 'vsphere'],
  },
  {
    slug: '05-operations-modernization',
    step: 'Phase guide',
    band: 'Phase guides',
    label: 'Operations modernization',
    icon: 'chart-line',
    blurb: 'Aria Operations to VCF Operations: in-place upgrade vs. fresh install, re-IP, HA setup, and vCenter integrations. Phase 1. Applies to fleet-managed VCF and standalone VVF alike.',
    tracks: ['vcf', 'vvf'],
  },
  {
    slug: '07-vcenter-manual-upgrade',
    step: 'Phase guide · VVF only',
    band: 'Phase guides',
    label: 'vCenter manual GUI upgrade',
    icon: 'server',
    blurb: 'Manual GUI upgrade of a standalone vCenter (no Fleet Management), plus the vCenter-specific back-in-time compatibility check. Phase 6 alternate path. Standalone VVF (no VCF Management Services) only.',
    tracks: ['vvf', 'vsphere'],
  },
  {
    slug: '09-avi-license-hub-upgrade',
    step: 'Phase guide',
    band: 'Phase guides',
    label: 'Avi + License Hub upgrade',
    icon: 'scale-balanced',
    blurb: 'Avi Load Balancer Controller/Service Engine upgrade and the separate License Hub appliance, before SDDC Manager. Applies whenever Avi is in use, VCF or VVF.',
    tracks: ['vcf', 'vvf'],
  },
  {
    slug: '23-hcx-upgrade',
    step: 'Phase guide · VCF only',
    band: 'Phase guides',
    label: 'HCX upgrade',
    icon: 'right-left',
    blurb: 'HCX Manager at every paired site, then the Service Mesh appliances, after VCF Automation and before the NSX tier. Pairing breaks across the 9.0 line; once on 9.1, VCF Operations drives HCX Manager lifecycle. Not in the VVF upgrade order, so VCF only.',
    tracks: ['vcf'],
  },
  {
    slug: '26-aria-automation-to-vcf-automation-upgrade',
    step: 'Phase guide · VCF only',
    band: 'Phase guides',
    label: 'Automation upgrade',
    icon: 'arrows-rotate',
    blurb: 'Aria Automation 8.18.x to VCF Automation 9.1.1 (Phase 4): prerequisites, import and blue-green upgrade, tenants mapped to VM Apps organizations, and the separate upgrade of an external Orchestrator. Not in the VVF upgrade order, so VCF only.',
    tracks: ['vcf'],
  },
  {
    slug: '10-nsx-edge-finalize',
    step: 'Phase guide',
    band: 'Phase guides',
    label: 'NSX Edge & Finalize',
    icon: 'diagram-project',
    blurb: 'NSX Edge cluster upgrade and NSX finalize, replacing the plain Phase 8 – runs after the ESX / host-cluster phase. Applies whenever NSX Edge nodes are present.',
    tracks: ['vcf', 'vvf'],
  },
  {
    slug: '11-log-management-migration',
    step: 'Phase guide',
    band: 'Phase guides',
    label: 'Log Management migration',
    icon: 'file-lines',
    blurb: 'VCF Operations for Logs migration to Log Management 9.1, after NSX finalize. Path depends on the running source version.',
    tracks: ['vcf', 'vvf'],
  },
  {
    slug: '28-log-insight-to-log-management',
    step: 'Phase guide',
    band: 'Phase guides',
    label: 'Log Insight to Log Management',
    icon: 'route',
    blurb: 'Log Insight / Aria Operations for Logs 8.x to Log Management 9.1, part by part: what the import brings, converting alerts and dashboards to management packs, replacing agents with the 9.1 agent, old log data, and what you rebuild yourself.',
    tracks: ['vcf', 'vvf'],
  },
  {
    slug: '03-identity-broker-migration',
    step: 'Post-upgrade · VCF only',
    band: 'Post-upgrade & Day 2',
    label: 'Identity Broker migration',
    icon: 'key',
    blurb: 'VIDM / Workspace ONE Access to VCF Identity Broker, after the core upgrade (or before Phase 1 for the 9.0.x source case). Requires VCF Management Services, so VCF only – not applicable to standalone VVF.',
    tracks: ['vcf'],
  },
  {
    slug: '20-patching-an-existing-vcf9-fleet',
    step: 'Day 2',
    band: 'Post-upgrade & Day 2',
    label: 'Patching an existing VCF 9.1 fleet',
    icon: 'download',
    blurb: 'Applying a maintenance/patch release to a fleet already on VCF 9.1 (e.g. 9.1.0.x to 9.1.1) – Express Patches vs. maintenance releases, depot prep, the mandatory component patching order, UI walkthrough, and known gotchas. Applies to VCF or VVF.',
    tracks: ['vcf', 'vvf'],
  },
  {
    slug: '18-vmware-tools-productlocker',
    step: 'Day 2',
    band: 'Post-upgrade & Day 2',
    label: 'VMware Tools ProductLocker',
    icon: 'folder-tree',
    blurb: 'Shared VMware Tools repository setup, both PowerCLI methods, and why the location needs re-verifying after every ESXi upgrade. Applies to VCF, VVF, or standalone vSphere.',
    tracks: ['vcf', 'vvf', 'vsphere'],
  },
  {
    slug: '04-field-notes',
    step: 'Troubleshooting',
    band: 'Troubleshooting & tools',
    label: 'Field notes',
    icon: 'triangle-exclamation',
    blurb: 'Known issues and gotchas from real VCF 5.2 to 9.x upgrades, grouped by phase.',
    tracks: ['vcf', 'vvf', 'vsphere'],
  },
  {
    slug: '17-vdt-and-lsdoctor-diagnostics',
    step: 'Troubleshooting',
    band: 'Troubleshooting & tools',
    label: 'VDT and lsdoctor diagnostics',
    icon: 'user-lock',
    blurb: 'Self-service diagnostic tools – VDT for a general appliance health sweep, lsdoctor for deeper VC Lookup Service / SSO / vmdir issues. Applies to VCF, VVF, or standalone vSphere.',
    tracks: ['vcf', 'vvf', 'vsphere'],
  },
  {
    slug: '21-vcf-inspector-fling',
    step: 'Troubleshooting · VCF only',
    band: 'Troubleshooting & tools',
    label: 'VCF Inspector Fling',
    icon: 'magnifying-glass',
    blurb: 'A standalone VMware Fling for fleet-level pre-upgrade validation, deployment monitoring with stuck-task detection, and health diagnostics. Requires VCF Management Services, so VCF only.',
    tracks: ['vcf'],
  },
  {
    slug: '36-vcf-recovery-coordinator',
    step: 'Tools · VCF only',
    band: 'Troubleshooting & tools',
    label: 'VCF Recovery Coordinator',
    icon: 'shield-halved',
    blurb: 'The PowerShell UI for VCF 9.1 instance backup and restore and fleet disaster recovery: which module per release, prerequisites, the backups it needs (credentials export from 9.1.1), and a lab walkthrough up to a loaded management domain recovery plan. VCF only.',
    tracks: ['vcf'],
  },
  {
    slug: 'vxrail-addendum',
    step: 'Addendum',
    band: 'Hardware addenda',
    label: 'VxRail Addendum',
    icon: 'server',
    blurb: 'Dell VxRail-specific extra steps layered on top of the general upgrade flow.',
    tracks: ['vcf'],
  },
  // 12-vsphere-standard-upgrade is intentionally left out of NAV for now –
  // see the exclusion comment in web/src/content.config.ts. Re-add it here
  // (with tracks: ['vsphere']) when the track gets content of its own.
];

export function navBySlug(slug: string): NavItem | undefined {
  return NAV.find((n) => n.slug === slug);
}

/** Flow items, in order (everything without a `band` – currently just the overview). */
export function navFlowItems(): NavItem[] {
  return NAV.filter((n) => !n.band);
}

/** Guides grouped by band, in REFERENCE_BANDS order. */
export function navReferenceBands(): { band: string; items: NavItem[] }[] {
  return REFERENCE_BANDS.map((band) => ({
    band,
    items: NAV.filter((n) => n.band === band),
  })).filter((group) => group.items.length > 0);
}

/** The side-by-side migration set, in phase order. */
export function navMigrationItems(): NavItem[] {
  return NAV.filter((n) => n.band === MIGRATION_BAND);
}

/** Items applicable to a given track (VCF / VVF / standalone vSphere), in NAV order. */
export function navByTrack(track: Track): NavItem[] {
  return NAV.filter((n) => n.tracks.includes(track));
}
