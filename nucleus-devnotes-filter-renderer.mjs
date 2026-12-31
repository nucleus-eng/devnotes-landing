export default function ASTRenderer({ React }) {
  const { createElement: h, useState, useEffect } = React;

  const ACCENT = '#006837';
  const NEUTRAL = '#595959';
  const HIDDEN_COLLECTIONS = new Set(['staging']);
  // Tags with a hidden page: their notes are listed, but the filter row doesn't offer them.
  const HIDDEN_TAGS = new Set(['ai-scientist']);

  // Pages that keep their address but aren't listed in the left bar. The theme lists every page
  // it serves, so their entries are hidden here.
  const NOT_IN_LEFT_BAR = [
    '/devstudio',
    '/collections-devcell-node-chicago',
    '/collections-devcell-node-london',
    '/collections-ai-scientist',
    '/collections-core',
    '/collections-contrib',
    '/graph',
  ];
  const LEFT_BAR_CSS = `${NOT_IN_LEFT_BAR.map((href) => `[data-sidebar="menu-item"]:has(a[href="${href}"])`).join(', ')} { display: none; }`;

  // Devnotes under Node: Chicago and Node: London that were filed as living plans for work
  // to come, meant to be updated as results arrived, but never were; the real results for
  // this round of work were instead captured separately at DevStudio. Identified by hand
  // (hand-drawn thumbnail, or named directly), since nothing in the public metadata marks
  // a devnote as a plan rather than a result.
  const PLANNING_DEVNOTES = new Set([
    '019b1405-099d-751a-91e2-ca0e74fe28ea', // Photopatterned Hydrogels with DevCells
    '019b140b-4888-74fd-b8c9-c2b79a64601e', // Validation of colorimetric reporter sensors in Nucleus Cytosol
    '019b1403-263a-7083-b08e-bc84bdc31b95', // Colorimetric Sensing Module Development Plan
    '019b1405-fc5c-7460-9f92-eb8d37409eb1', // Environmentally Responsive Materials via Integration of DevCells
    '019b1404-556d-79d2-80db-c0b78eb8e5e8', // Matrix Design for Stable Liposomes and Efficient Cell-Free Protein Synthesis
    '019b1403-d5f0-7493-8798-43e474b9e49f', // In Vitro Reporter Validation
    '019b1403-d9f6-7e25-9f77-21bbc4bd2998', // Module Development Plan: DevCell-based pH sensor
    '019b1410-b907-7bd1-b1c2-2325489a3c36', // Diffusion Kinetics
    '019c0e3e-8523-76e9-92a0-7b9ede31b9ca', // Bioprinting Synthetic Cells Within a Hydrogel Matrix
    '019b1403-bfd4-7694-820f-9e9f0e732e13', // LacZ/XylE colour change module
    '019b1403-e941-7d0d-a147-1fe086617dad', // Hydrogel-Embedded GUV Developer Cells
    '019b13f8-9a25-7553-a88d-fa4f19790d13', // Quorum Sensing Polymersome
  ]);

  // Maps a work's `key` to its source folder in nucleus-eng/nucleus-devnote-archive-1,
  // built by matching each devnote's curvenote.yml `project.id` against the public works API.
  // Not every devnote's source has been archived there, so lookups can come up empty.
  const GITHUB_REPO_BASE = 'https://github.com/nucleus-eng/nucleus-devnote-archive-1/tree/main/devnotes';
  const GITHUB_SOURCE = {
    '019d20e4-4787-7f35-9c77-f2f53f43d107': 'chicago-theophylline-lacz',
    '019d643c-63e8-74f3-a5f6-ae8d29175383': 'chicago-double-emulsion',
    '019d6e3a-c618-77bc-853c-fe4694511f53': '2026-bhasin-platemaps',
    '019db237-0d03-7ae1-8c40-e57e2ce1bea1': 'chicago-teto-catecholase',
    '019db3ce-4971-7fd6-83c0-c1a15e780bbe': '2026-newman-kinetics-intro',
    '019dcbd4-f87a-7e0d-97d7-6e58ef3403df': 'fwm-aria-d1',
    '019dcea0-91e3-78da-be6d-6450c2ff8308': 'lipid-prep',
    '019e896a-6e0d-76d5-99ef-2df38c5ebd7f': '2026-hsu-secyeg',
    '019ed70b-0af7-7dd0-aefe-688ebf933399': '2026-yadav-cytosol-lifetime',
    '019f05c8-f7ea-74d8-ab37-a6e418627268': '2026-hsu-clpxp-cytosol',
    '019f6db2-e060-710d-8984-6bcd5747d775': 'fwm-aria-d2',
    '019f9b60-cc79-7008-9c25-4a46b53b8604': 'fwm-batch-bo',
    '01a1ec9e-afcf-7e82-ab9e-90ef1b5ac550': 'devstudio-validation-base-cell',
    '118a7ada-92d1-448f-adc2-f19c2da16b16': '2026-oza-synthetic-cells-lab-manual',
    '51030dec-7ab4-475a-8312-9c73c9d24301': 'fwm-igor-ppk-r1',
    '591140bb-e66b-415b-ae5c-03302aa68bbe': 'fwm-igor-ppk-r2',
    '62abfe00-110e-41e1-8121-4572a093eb17': 'london-quorum-sensing-polymersome',
    '9e302e31-3dbb-494a-b8e3-5fc6d91ea941': '2026-falcon-liposome-encapsulation',
    'CN_London_planning_DevNote': 'london-lacz-xyle-module',
    'II9a7f1e82-58ea-42a8-896c-7312b3538ef6': 'london-hydrogel-guv-devcells',
    'JMcDDiffusionKinetics-01': 'london-diffusion-kinetics',
    'MN_LucksLab': 'chicago-colorimetric-validation',
    'NCF-planningDevNote-01': 'chicago-colorimetric-sensing-plan',
    'PlanningDevNoteMaryKelly': 'chicago-matrix-design',
    'b6272c31-dae6-4c60-bf48-a86466349d86': 'devcells-kickoff-workshop',
    'bac-working-group': 'bac-working-group',
    'bd8b42b4-8a91-40c8-a636-3778d1c9a072': 'london-colourimetric-device',
    'cn-05272026-terminators': 'DNA-toolkit-T7-terminators',
    'cshl-week2-the-riboregulator': '2026-cshl-week2-the-riboregulator',
    'dd21c8ff-f44c-415c-83ee-8fc9ab9badc7': 'chicago-biochromatic-materials',
    'fwm-aria-exec-summary': 'fwm-aria-exec-summary',
    'fwm-igor-pap-cytosol': 'fwm-igor-pap-cytosol',
    'mjl-devnote-kickoff-workshop': 'chicago-invitro-reporter',
    'mphr-sensing-module': 'MphR-Sensing-Module',
    'mrb_kamatlab': 'chicago-env-responsive-materials',
    'nguyen-ppk2-purexpress': '2026-nguyen-ppk2-purexpress',
    'nm191611111': 'london-bioprinting-hydrogel',
    'nucleus-devnote-core-01_contrib_cx43_cell': 'cx43',
    'nucleus-devnote-core-02_emitter_cell': '02_emitter_cell',
    'nucleus-devnote-core-03_mthfs': '03_mthfs',
    'nucleus-devnote-core-04_ppk': '04_ppk',
    'nucleus-devnote-core-05_devcell_01': 'devnote-developer_cell',
    'nucleus-devnote-core-06_clpxp_module_01': 'module-Clpxp',
    'nucleus-devnote-core-07_bnext-onepot-pure-replication': 'devnote-nucleus_onepot',
    'nucleus-devnote-core-08_ppk-module-in-pure-cell': '08_ppk_cell',
    'nucleus-devnote-core-09_pure-workshop': '05_pure_workshop',
    'nucleus-devnote-core-2026-garenne-ph-sensor': '2026-garenne-pH-sensor',
    'nucleus-devnote-core-2026-newman-cytosol-landscape': '2026-newman-cytosol-landscape',
    'nucleus-devnote-core-Base_Cell': '11-Base_Cell',
    'nucleus-devnote-core-NucelusPURE_deGFP': '10-nucleus_cytosol_v05',
    'nucleus-devnote-core-clpxp_module_cells-01': 'module-Clpxp-Cells',
    'nucleus-devnote-core-clpxp_module_cytosol-01': 'module-Clpxp-Cytosol',
    'nucleus-devnote-core-cx43_01': '09-cx43_cell',
    'nucleus-devnote-core-devstudio': 'devstudio',
    'nucleus-devnote-core-dna-toolkit-promoter': 'DNA-toolkit-T7-promoters',
    'ojaswitapant': 'chicago-photopatterned-hydrogels',
    'onepot-sy': 'onepot-sy',
    'sjcliulab': 'chicago-ph-sensor-plan',
    'sjcliulab01': 'chicago-toehold-switch',
    'yujuico-peterson-ppk2-classes': '2026-yujuico-peterson-ppk2-classes',
  };

  const chipBaseStyle = {
    display: 'inline-block',
    borderRadius: '999px',
    padding: '0.35rem 0.9rem',
    fontSize: '0.85rem',
    fontWeight: 600,
    cursor: 'pointer',
    border: '1px solid color-mix(in oklab, currentColor 25%, transparent)',
    background: 'none',
    color: 'inherit',
  };

  const activeChipStyle = {
    ...chipBaseStyle,
    background: ACCENT,
    border: `1px solid ${ACCENT}`,
    color: '#ffffff',
  };

  // The open menu is drawn by the browser: fixed colors keep it readable in dark mode.
  const MENU_OPTION_STYLE = { color: '#111827', background: '#ffffff' };

  // Maps a work's `id` to the nucleus-docs pages that cite it, built by grepping
  // nucleus-eng/nucleus-docs for https://devnotes.nucleus.engineering/articles/<id-or-slug>
  // links and matching those against the public works API (by id or slug).
  // Only 46 of 75 devnotes are currently referenced from docs; the rest have none yet.
  const DOCS_INTEGRATION = {
    "01945265-b728-7938-aab0-1ce134f4dffa": [{title: "Encapsulation: Phase Transfer", url: "https://docs.nucleus.engineering/docs/processes/assemble-base-cell/main/"}, {title: "Responder: aTc →  GFP", url: "https://docs.nucleus.engineering/docs/implementations/responder-atc-ivhsl/main/"}, {title: "Detector: tetR-aTc", url: "https://docs.nucleus.engineering/docs/modules/detector-tetr-atc/spec/"}, {title: "Emitter: IV-HSL", url: "https://docs.nucleus.engineering/docs/modules/emitter-ivhsl/spec/"}, {title: "Base Cell", url: "https://docs.nucleus.engineering/docs/modules/base-cell/spec/"}, {title: "Base Membrane: POPC/Chol", url: "https://docs.nucleus.engineering/docs/modules/membrane-popc-chol/spec/"}],
    "01981160-aaa4-7f80-b3e4-d8179077b8fe": [{title: "Energy: PPK", url: "https://docs.nucleus.engineering/docs/modules/energy-ppk/spec/"}],
    "01981a1b-59a0-7dc7-9cb1-9abda4f5fd34": [{title: "Control: ClpXP", url: "https://docs.nucleus.engineering/docs/modules/control-clpxp/spec/"}],
    "01981a5d-64c2-72f2-8055-5634d2824ede": [{title: "Encapsulation: Phase Transfer", url: "https://docs.nucleus.engineering/docs/processes/assemble-base-cell/main/"}, {title: "Base Membrane: POPC/Chol", url: "https://docs.nucleus.engineering/docs/modules/membrane-popc-chol/spec/"}, {title: "Control: ClpXP", url: "https://docs.nucleus.engineering/docs/modules/control-clpxp/spec/"}],
    "01981aae-9d06-7e65-a9cb-75d1e33aca0a": [{title: "Membrane Pore: Cx43", url: "https://docs.nucleus.engineering/docs/modules/membrane-pore-cx43/spec/"}],
    "0198595d-3ccc-7d1f-8307-db4046a43569": [{title: "Make OnePot Protein Mix", url: "https://docs.nucleus.engineering/docs/processes/make-1pot/main/"}],
    "019926c4-3341-76fc-8f36-eb96fd77c170": [{title: "What’s new in v0.5.0", url: "https://docs.nucleus.engineering/about/release-notes/v050/"}, {title: "Encapsulation: Phase Transfer", url: "https://docs.nucleus.engineering/docs/processes/assemble-base-cell/main/"}, {title: "Energy: PPK", url: "https://docs.nucleus.engineering/docs/modules/energy-ppk/spec/"}, {title: "Reporter: deGFP", url: "https://docs.nucleus.engineering/docs/modules/reporter-degfp/spec/"}],
    "019a7496-0498-7d89-bebb-58cdc15caf54": [{title: "Membrane Pore: Cx43", url: "https://docs.nucleus.engineering/docs/modules/membrane-pore-cx43/spec/"}],
    "019a7511-0b68-702b-8909-0fe96ef8d5d2": [{title: "Base Cytosol", url: "https://docs.nucleus.engineering/docs/modules/base-cytosol/spec/"}, {title: "Reporter: deGFP", url: "https://docs.nucleus.engineering/docs/modules/reporter-degfp/spec/"}],
    "019b13f9-1ec6-757c-b5ed-68cdd8e91fb0": [{title: "Build a Base Cell", url: "https://docs.nucleus.engineering/docs/processes/build-base-cell/main/"}, {title: "Encapsulation: Phase Transfer", url: "https://docs.nucleus.engineering/docs/processes/assemble-base-cell/main/"}, {title: "Base Cell", url: "https://docs.nucleus.engineering/docs/modules/base-cell/spec/"}, {title: "Base Cytosol", url: "https://docs.nucleus.engineering/docs/modules/base-cytosol/spec/"}, {title: "Reporter: deGFP", url: "https://docs.nucleus.engineering/docs/modules/reporter-degfp/spec/"}],
    "019b286c-a610-70b5-af71-648d569e650b": [{title: "Base Cytosol", url: "https://docs.nucleus.engineering/docs/modules/base-cytosol/spec/"}],
    "019b3969-570f-7d88-b998-48ca97f0306c": [{title: "Reporter: deGFP", url: "https://docs.nucleus.engineering/docs/modules/reporter-degfp/spec/"}, {title: "Control: ClpXP", url: "https://docs.nucleus.engineering/docs/modules/control-clpxp/spec/"}],
    "019b613d-4a47-7d62-a262-77a667467a57": [{title: "Encapsulation: Phase Transfer", url: "https://docs.nucleus.engineering/docs/processes/assemble-base-cell/main/"}, {title: "Base Membrane: POPC/Chol", url: "https://docs.nucleus.engineering/docs/modules/membrane-popc-chol/spec/"}, {title: "Control: ClpXP", url: "https://docs.nucleus.engineering/docs/modules/control-clpxp/spec/"}],
    "019bdd1d-8bf9-77e1-abaf-44b5b0f7a9d5": [{title: "Detector: pH-Sensing", url: "https://docs.nucleus.engineering/docs/modules/detector-ph/spec/"}],
    "019c3f08-25a7-752c-8821-cd4634bde800": [{title: "Base Cell", url: "https://docs.nucleus.engineering/docs/modules/base-cell/spec/"}],
    "019d1d1d-2e2d-7839-b0e3-d5cee50231ee": [{title: "What's new in Nucleus v0.6", url: "https://docs.nucleus.engineering/about/release-notes/v060/"}, {title: "Make OnePot Protein Mix", url: "https://docs.nucleus.engineering/docs/processes/make-1pot/main/"}],
    "019d64b1-f6b1-7d50-ba0d-7419f01c0141": [{title: "What's new in Nucleus v0.6", url: "https://docs.nucleus.engineering/about/release-notes/v060/"}, {title: "Base Cell", url: "https://docs.nucleus.engineering/docs/modules/base-cell/spec/"}, {title: "Base Membrane: POPC/Chol", url: "https://docs.nucleus.engineering/docs/modules/membrane-popc-chol/spec/"}],
    "019d8b18-db94-72b9-8a4d-90c069f363c8": [{title: "What's new in Nucleus v0.6", url: "https://docs.nucleus.engineering/about/release-notes/v060/"}, {title: "Making a Nucleus Compatible Platemap", url: "https://docs.nucleus.engineering/guides/platemap_tutorial/"}, {title: "Analyzing Plate Reader Data", url: "https://docs.nucleus.engineering/guides/kinetics-tutorial/main/"}],
    "019db3ce-f142-792e-b237-3933098752db": [{title: "What's new in Nucleus v0.6", url: "https://docs.nucleus.engineering/about/release-notes/v060/"}, {title: "Analyzing Plate Reader Data", url: "https://docs.nucleus.engineering/guides/kinetics-tutorial/main/"}],
    "019de275-d95d-7773-8622-59c333b056a9": [{title: "Encapsulation: Phase Transfer", url: "https://docs.nucleus.engineering/docs/processes/assemble-base-cell/main/"}, {title: "Base Membrane: POPC/Chol", url: "https://docs.nucleus.engineering/docs/modules/membrane-popc-chol/spec/"}],
    "019e0429-3749-72ce-a062-7d2a7cf18c20": [{title: "What's new in Nucleus v0.6", url: "https://docs.nucleus.engineering/about/release-notes/v060/"}],
    "019e0431-5045-7f14-a4f9-d3795e22bcdd": [{title: "What's new in Nucleus v0.6", url: "https://docs.nucleus.engineering/about/release-notes/v060/"}, {title: "Reporter: LacZ Enzyme", url: "https://docs.nucleus.engineering/docs/modules/reporter-lacz-enzyme/spec/"}],
    "019e6a31-8786-7e53-8146-ba7d1bc3d209": [{title: "What's new in Nucleus v0.6", url: "https://docs.nucleus.engineering/about/release-notes/v060/"}],
    "019eae62-056c-7285-a994-aeb800ecdaa5": [{title: "What's new in Nucleus v0.6", url: "https://docs.nucleus.engineering/about/release-notes/v060/"}, {title: "Encapsulation: Phase Transfer", url: "https://docs.nucleus.engineering/docs/processes/assemble-base-cell/main/"}, {title: "Base Membrane: POPC/Chol", url: "https://docs.nucleus.engineering/docs/modules/membrane-popc-chol/spec/"}],
    "019ef6d5-3a27-787f-9ebd-fe80645b1068": [{title: "What's new in Nucleus v0.6", url: "https://docs.nucleus.engineering/about/release-notes/v060/"}, {title: "Base Cytosol", url: "https://docs.nucleus.engineering/docs/modules/base-cytosol/spec/"}, {title: "Reporter: deGFP", url: "https://docs.nucleus.engineering/docs/modules/reporter-degfp/spec/"}],
    "019f05cb-6be8-7189-8c0d-f8f51d170541": [{title: "What's new in Nucleus v0.6", url: "https://docs.nucleus.engineering/about/release-notes/v060/"}, {title: "Base Cytosol", url: "https://docs.nucleus.engineering/docs/modules/base-cytosol/spec/"}, {title: "Reporter: deGFP", url: "https://docs.nucleus.engineering/docs/modules/reporter-degfp/spec/"}, {title: "Control: ClpXP", url: "https://docs.nucleus.engineering/docs/modules/control-clpxp/spec/"}],
    "019f7d1d-98b9-7fa0-a691-ea286ab8a96f": [{title: "Encapsulation: Phase Transfer", url: "https://docs.nucleus.engineering/docs/processes/assemble-base-cell/main/"}, {title: "Base Cytosol", url: "https://docs.nucleus.engineering/docs/modules/base-cytosol/spec/"}],
    "019f7d5b-f635-7e77-b7fc-c2e7d8d09f8a": [{title: "Base Cell", url: "https://docs.nucleus.engineering/docs/modules/base-cell/spec/"}],
    "019fcfc9-7f0b-7bb3-b9e6-50e16d71b49f": [{title: "What's new in Nucleus v0.6", url: "https://docs.nucleus.engineering/about/release-notes/v060/"}],
    "01a0588e-dcf0-7ff3-b7d6-852cdac2734a": [{title: "Base Cytosol", url: "https://docs.nucleus.engineering/docs/modules/base-cytosol/spec/"}],
    "01a08c2d-2898-7f60-8f62-6bee069fddca": [{title: "Base Cytosol", url: "https://docs.nucleus.engineering/docs/modules/base-cytosol/spec/"}, {title: "Reporter: deGFP", url: "https://docs.nucleus.engineering/docs/modules/reporter-degfp/spec/"}],
    "01a0ea82-2101-7fed-82f9-1d8ef9258009": [{title: "Embedding: Thermal Setting", url: "https://docs.nucleus.engineering/docs/processes/embed-thermal-setting/main/"}, {title: "Anneal pH Trigger Duplex", url: "https://docs.nucleus.engineering/docs/processes/anneal-ph-trigger-duplex/main/"}, {title: "Encapsulation: Freeze-Thaw", url: "https://docs.nucleus.engineering/docs/processes/encapsulate-freeze-thaw/main/"}, {title: "Color Change: Neutralization", url: "https://docs.nucleus.engineering/docs/processes/color-change-neutralization/main/"}, {title: "Protocol: Inverted Emulsion", url: "https://docs.nucleus.engineering/docs/processes/assemble-base-cell/protocol-guv/"}, {title: "Colorimetric pH Sensor", url: "https://docs.nucleus.engineering/docs/implementations/colorimetric-ph-sensor/main/"}, {title: "Substrate SUV: CPRG", url: "https://docs.nucleus.engineering/docs/modules/substrate-cprg-suv/spec/"}, {title: "Gel: LGA", url: "https://docs.nucleus.engineering/docs/modules/gel-lga/spec/"}, {title: "Reporter: LacZ Enzyme", url: "https://docs.nucleus.engineering/docs/modules/reporter-lacz-enzyme/spec/"}, {title: "Substrate LUV: CPRG", url: "https://docs.nucleus.engineering/docs/modules/substrate-cprg-luv/spec/"}, {title: "Lysis: PLA1", url: "https://docs.nucleus.engineering/docs/modules/lysis-pla1/spec/"}, {title: "pH Cascade", url: "https://docs.nucleus.engineering/docs/modules/ph-cascade/spec/"}, {title: "Reporter: Color Change", url: "https://docs.nucleus.engineering/docs/modules/reporter-color-change/spec/"}, {title: "Detector: pH-Sensing", url: "https://docs.nucleus.engineering/docs/modules/detector-ph/spec/"}, {title: "pH Sensing Cell", url: "https://docs.nucleus.engineering/docs/modules/ph-sensing-cell/spec/"}],
    "01a108c6-4719-7833-92af-daf6f91ed06a": [{title: "Base Cytosol", url: "https://docs.nucleus.engineering/docs/modules/base-cytosol/spec/"}, {title: "Detector: 3OC6-HSL (EsaR)", url: "https://docs.nucleus.engineering/docs/modules/detector-esar/spec/"}],
    "01a10dfe-c1df-7c2d-ba5a-035280a349f7": [{title: "Embedding: Photocrosslinking", url: "https://docs.nucleus.engineering/docs/processes/embed-photocrosslinking/main/"}, {title: "Embedding: Thermal Setting", url: "https://docs.nucleus.engineering/docs/processes/embed-thermal-setting/main/"}, {title: "Encapsulation: Freeze-Thaw", url: "https://docs.nucleus.engineering/docs/processes/encapsulate-freeze-thaw/main/"}, {title: "Gel: LGA", url: "https://docs.nucleus.engineering/docs/modules/gel-lga/spec/"}, {title: "Reporter: LacZ Enzyme", url: "https://docs.nucleus.engineering/docs/modules/reporter-lacz-enzyme/spec/"}, {title: "Gel: PEG-nb", url: "https://docs.nucleus.engineering/docs/modules/gel-peg-nb/spec/"}, {title: "Gel: ULGA", url: "https://docs.nucleus.engineering/docs/modules/gel-ulga/spec/"}, {title: "Substrate LUV: CPRG", url: "https://docs.nucleus.engineering/docs/modules/substrate-cprg-luv/spec/"}, {title: "Reporter: Color Change", url: "https://docs.nucleus.engineering/docs/modules/reporter-color-change/spec/"}, {title: "Base Cell", url: "https://docs.nucleus.engineering/docs/modules/base-cell/spec/"}],
    "01a1121a-7513-7ec7-8378-0326c6b3630b": [{title: "Embedding: Thermal Setting", url: "https://docs.nucleus.engineering/docs/processes/embed-thermal-setting/main/"}, {title: "Gel: ULGA", url: "https://docs.nucleus.engineering/docs/modules/gel-ulga/spec/"}],
    "01a12ce3-b57e-7986-8786-d64ff5b6e936": [{title: "Responder: aTc →  GFP", url: "https://docs.nucleus.engineering/docs/implementations/responder-atc-ivhsl/main/"}, {title: "Detector: tetR-aTc", url: "https://docs.nucleus.engineering/docs/modules/detector-tetr-atc/spec/"}],
    "01a12d42-ca2e-70e7-b78b-66fcf11c400a": [{title: "Reporter: LacZ Enzyme", url: "https://docs.nucleus.engineering/docs/modules/reporter-lacz-enzyme/spec/"}, {title: "Lysis: PLA1", url: "https://docs.nucleus.engineering/docs/modules/lysis-pla1/spec/"}, {title: "Reporter: Color Change", url: "https://docs.nucleus.engineering/docs/modules/reporter-color-change/spec/"}],
    "01a12d61-686f-7790-8068-f3638be6d7d2": [{title: "Assemble Base Cytosol", url: "https://docs.nucleus.engineering/docs/processes/assemble-base-cytosol/main/"}, {title: "Responder: aTc →  GFP", url: "https://docs.nucleus.engineering/docs/implementations/responder-atc-ivhsl/main/"}, {title: "Detector: tetR-aTc", url: "https://docs.nucleus.engineering/docs/modules/detector-tetr-atc/spec/"}],
    "01a12e24-46dc-761d-b020-f1f77cce78ba": [{title: "Reporter: LacZ Enzyme", url: "https://docs.nucleus.engineering/docs/modules/reporter-lacz-enzyme/spec/"}, {title: "Lysis: PLA1", url: "https://docs.nucleus.engineering/docs/modules/lysis-pla1/spec/"}, {title: "Reporter: Color Change", url: "https://docs.nucleus.engineering/docs/modules/reporter-color-change/spec/"}],
    "01a12e6c-b511-7d30-aa95-002d386f751e": [{title: "Nucleus", url: "https://docs.nucleus.engineering/intro/"}, {title: "Encapsulation: Freeze-Thaw", url: "https://docs.nucleus.engineering/docs/processes/encapsulate-freeze-thaw/main/"}, {title: "Assemble Base Cytosol", url: "https://docs.nucleus.engineering/docs/processes/assemble-base-cytosol/main/"}, {title: "Reporter: LacZ Enzyme", url: "https://docs.nucleus.engineering/docs/modules/reporter-lacz-enzyme/spec/"}, {title: "Substrate LUV: CPRG", url: "https://docs.nucleus.engineering/docs/modules/substrate-cprg-luv/spec/"}, {title: "Lysis: PLA1", url: "https://docs.nucleus.engineering/docs/modules/lysis-pla1/spec/"}, {title: "Detector: tetR-aTc", url: "https://docs.nucleus.engineering/docs/modules/detector-tetr-atc/spec/"}, {title: "Reporter: Color Change", url: "https://docs.nucleus.engineering/docs/modules/reporter-color-change/spec/"}],
    "01a1304b-1c56-7352-a082-ba84a2684f82": [{title: "Nucleus", url: "https://docs.nucleus.engineering/intro/"}, {title: "Embedding: Photocrosslinking", url: "https://docs.nucleus.engineering/docs/processes/embed-photocrosslinking/main/"}, {title: "Assemble Base Cytosol", url: "https://docs.nucleus.engineering/docs/processes/assemble-base-cytosol/main/"}, {title: "Reporter: LacZ Enzyme", url: "https://docs.nucleus.engineering/docs/modules/reporter-lacz-enzyme/spec/"}, {title: "Gel: PEG-nb", url: "https://docs.nucleus.engineering/docs/modules/gel-peg-nb/spec/"}, {title: "Lysis: PLA1", url: "https://docs.nucleus.engineering/docs/modules/lysis-pla1/spec/"}, {title: "Detector: tetR-aTc", url: "https://docs.nucleus.engineering/docs/modules/detector-tetr-atc/spec/"}, {title: "Reporter: Color Change", url: "https://docs.nucleus.engineering/docs/modules/reporter-color-change/spec/"}, {title: "Base Cytosol", url: "https://docs.nucleus.engineering/docs/modules/base-cytosol/spec/"}],
    "01a16026-42c1-71ad-842a-463d52fae7d8": [{title: "Nucleus", url: "https://docs.nucleus.engineering/intro/"}, {title: "Reporter: LacZ Enzyme", url: "https://docs.nucleus.engineering/docs/modules/reporter-lacz-enzyme/spec/"}, {title: "Lysis: PLA1", url: "https://docs.nucleus.engineering/docs/modules/lysis-pla1/spec/"}, {title: "Base Cytosol", url: "https://docs.nucleus.engineering/docs/modules/base-cytosol/spec/"}],
    "01a164e7-be0b-7829-add4-3fb78769e041": [{title: "Grow and Induce Expression Strains", url: "https://docs.nucleus.engineering/docs/processes/make-protein/grow-bacteria/main/"}, {title: "Purify Proteins by Ni²⁺ Gravity Column", url: "https://docs.nucleus.engineering/docs/processes/make-protein/purify-proteins-grav-column/main/"}],
    "01a166a7-127b-7b5f-acc9-1a6d8b99ec8c": [{title: "Nucleus", url: "https://docs.nucleus.engineering/intro/"}, {title: "Energy: PPK", url: "https://docs.nucleus.engineering/docs/modules/energy-ppk/spec/"}],
    "01a166a8-645c-7748-aed7-b3e7ec381fc7": [{title: "Nucleus", url: "https://docs.nucleus.engineering/intro/"}, {title: "Energy: PPK", url: "https://docs.nucleus.engineering/docs/modules/energy-ppk/spec/"}],
    "01a1ec9e-d370-7be8-966e-f21f237bf564": [{title: "Base Cell", url: "https://docs.nucleus.engineering/docs/modules/base-cell/spec/"}],
  };

  const licensePillBase = {
    display: 'inline-block',
    color: '#ffffff',
    borderRadius: '999px',
    padding: '0.15rem 0.6rem',
    fontSize: '0.7rem',
    fontWeight: 700,
    whiteSpace: 'nowrap',
  };

  // Styles any license id Curvenote returns: CERN-OHL-P gets the house green, and anything
  // else, CC-BY included, stays neutral.
  function licenseBadgeStyle(licenseId) {
    if (/^CERN-OHL/i.test(licenseId)) {
      return { ...licensePillBase, backgroundColor: ACCENT };
    }
    return { ...licensePillBase, backgroundColor: NEUTRAL };
  }

  function formatDate(dateStr) {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return dateStr;
    // Dates come as "2026-11-24", which is midnight UTC: read them in UTC, or anyone west of
    // it sees the day before.
    return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' });
  }

  function DevnoteCard({ work, licenseId }) {
    const thumbnail = work.links?.thumbnail;
    const href = work.links?.html;
    const kindTitle = work.kind?.content?.title;
    const collectionTitle = work.collection?.content?.title;
    const sourceFolder = GITHUB_SOURCE[work.key];
    const sourceUrl = sourceFolder && `${GITHUB_REPO_BASE}/${sourceFolder}`;
    const docsRefs = DOCS_INTEGRATION[work.id];
    const docsPrimary = docsRefs && (docsRefs.find((d) => d.title !== 'Nucleus') || docsRefs[0]);
    const docsMoreCount = docsRefs ? docsRefs.length - 1 : 0;
    const isPlanning = PLANNING_DEVNOTES.has(work.id);

    return h(
      'a',
      {
        href,
        className: 'not-prose',
        style: {
          display: 'flex',
          flexDirection: 'column',
          position: 'relative',
          border: '1px solid color-mix(in oklab, currentColor 18%, transparent)',
          borderRadius: '0.5rem',
          overflow: 'hidden',
          textDecoration: 'none',
          color: 'inherit',
          height: '100%',
        },
      },
      docsRefs &&
        h(
          'div',
          {
            style: {
              position: 'absolute',
              top: '0.6rem',
              right: '0.6rem',
              zIndex: 2,
              display: 'flex',
              alignItems: 'center',
              gap: '0.3rem',
              backgroundColor: ACCENT,
              color: '#ffffff',
              fontSize: '0.7rem',
              fontWeight: 700,
              padding: '0.25rem 0.6rem',
              borderRadius: '999px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.35)',
            },
          },
          '✓ In Docs',
        ),
      isPlanning &&
        h(
          'div',
          {
            style: {
              position: 'absolute',
              top: '0.6rem',
              left: '0.6rem',
              zIndex: 2,
              backgroundColor: 'rgba(89, 89, 89, 0.85)',
              color: '#ffffff',
              fontSize: '0.7rem',
              fontWeight: 700,
              padding: '0.25rem 0.6rem',
              borderRadius: '999px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.35)',
            },
          },
          'Plan',
        ),
      thumbnail &&
        h('img', {
          src: thumbnail,
          alt: '',
          // The whole figure, on white so transparent ones stay readable in dark mode.
          style: {
            width: '100%',
            aspectRatio: '16 / 9',
            objectFit: 'contain',
            boxSizing: 'border-box',
            padding: '6px',
            background: '#fff',
          },
        }),
      h(
        'div',
        { style: { padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.4rem', flex: 1 } },
        h(
          'div',
          { style: { display: 'flex', gap: '0.5rem', fontSize: '0.75rem', fontWeight: 700, opacity: 0.6, textTransform: 'uppercase' } },
          kindTitle && h('span', {}, kindTitle),
          collectionTitle && h('span', {}, '· ' + collectionTitle),
        ),
        h('div', { style: { fontWeight: 700, fontSize: '1.05rem', lineHeight: 1.3 } }, work.title),
        work.description &&
          h('p', { style: { fontSize: '0.9rem', opacity: 0.8, margin: 0 } }, work.description),
        h(
          'div',
          {
            style: {
              marginTop: 'auto',
              paddingTop: '0.5rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.4rem',
              fontSize: '0.8rem',
              opacity: 0.8,
            },
          },
          h('span', { style: { opacity: 0.75 } }, formatDate(work.date_published || work.date)),
          h(
            'span',
            { style: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.4rem' } },
            work.doi && h('span', { style: { fontSize: '0.7rem', opacity: 0.6 } }, `doi:${work.doi}`),
            // The note's own metadata is the only source for its license: no badge until it's read.
            licenseId && h('span', { style: licenseBadgeStyle(licenseId) }, licenseId),
          ),
        ),
        sourceUrl &&
          h(
            'span',
            {
              style: { fontSize: '0.75rem', opacity: 0.65, textDecoration: 'underline', cursor: 'pointer' },
              onClick: (e) => {
                e.preventDefault();
                e.stopPropagation();
                window.open(sourceUrl, '_blank', 'noopener,noreferrer');
              },
            },
            'View source on GitHub ↗',
          ),
        docsPrimary &&
          h(
            'span',
            {
              style: { fontSize: '0.75rem', opacity: 0.65, textDecoration: 'underline', cursor: 'pointer' },
              onClick: (e) => {
                e.preventDefault();
                e.stopPropagation();
                window.open(docsPrimary.url, '_blank', 'noopener,noreferrer');
              },
            },
            `In docs: ${docsPrimary.title}${docsMoreCount > 0 ? ` (+${docsMoreCount} more)` : ''} ↗`,
          ),
      ),
    );
  }

  // A collection keeps its first slug when it is renamed, so match either.
  const inCollection = (work, name) => work.collection?.name === name || work.collection?.slug === name;
  const hasTag = (work, name) => (work.submission_tags || []).some((t) => t.name === name);

  /** The tags on these works, each with its number of works, by title. */
  function countTags(works) {
    const counts = new Map();
    works.forEach((w) =>
      (w.submission_tags || []).forEach(({ name, label }) => {
        const entry = counts.get(name) || { name, title: label, count: 0 };
        entry.count += 1;
        counts.set(name, entry);
      }),
    );
    return [...counts.values()].sort((a, b) => a.title.localeCompare(b.title));
  }

  // Read from each note's own date and license, so there is nothing to tag by hand.
  const yearOf = (w) => (w.date_published || w.date || '').slice(0, 4);

  /** A menu of the values these works have, each with its number of works. */
  function FilterMenu({ label, values, selected, onSelect }) {
    const counts = new Map();
    values.filter(Boolean).forEach((v) => counts.set(v, (counts.get(v) || 0) + 1));
    if (selected && !counts.has(selected)) counts.set(selected, 0);
    if (counts.size < 2 && !selected) return null;
    return h(
      'select',
      {
        'aria-label': `Filter by ${label.toLowerCase()}`,
        value: selected ?? '',
        onChange: (e) => onSelect(e.target.value || null),
        style: selected ? activeChipStyle : chipBaseStyle,
      },
      h('option', { value: '', style: MENU_OPTION_STYLE }, `${label}: any`),
      [...counts.keys()]
        .sort((a, b) => b.localeCompare(a))
        .map((v) => h('option', { key: v, value: v, style: MENU_OPTION_STYLE }, `${v} (${counts.get(v)})`)),
    );
  }

  /** One row of filter chips. Pressing the chosen one again clears it. */
  function FilterChips({ label, all, options, selected, onSelect, children }) {
    return h(
      'div',
      {
        role: 'group',
        'aria-label': `Filter by ${label.toLowerCase()}`,
        style: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' },
      },
      options.length > 0 &&
        h('span', { style: { fontSize: '0.85rem', opacity: 0.7, marginRight: '0.25rem' } }, label),
      (options.length ? [{ name: null, title: 'All', count: all }, ...options] : []).map((o) =>
        h(
          'button',
          {
            key: o.name ?? '',
            'aria-pressed': selected === o.name,
            style: selected === o.name ? activeChipStyle : chipBaseStyle,
            onClick: () => onSelect(selected === o.name ? null : o.name),
          },
          `${o.title} (${o.count})`,
        ),
      ),
      children,
    );
  }

  /** What the license on each card covers. It restates the License page in the Nucleus Docs. */
  function LicenseNotice() {
    return h(
      'p',
      { style: { margin: '0 0 1.5rem', maxWidth: '46rem', fontSize: '0.9rem', lineHeight: 1.55, opacity: 0.8 } },
      h('strong', {}, 'Each DevNote is marked with its license.'),
      ' CC-BY covers sharing and adapting the description, and grants no patent rights. CERN-OHL-P also covers making and using the design. Neither covers patents held by others. ',
      h(
        'a',
        { href: 'https://docs.nucleus.engineering/about/license/', style: { textDecoration: 'underline' } },
        'How licensing works',
      ),
    );
  }

  function NucleusDevnotesFilter({ node }) {
    const [works, setWorks] = useState(null);
    const [error, setError] = useState(null);
    const [tag, setTag] = useState(null);
    const [year, setYear] = useState(null);
    const [license, setLicense] = useState(null);
    const [licenses, setLicenses] = useState({});

    useEffect(() => {
      const url = `https://scms.curvenote.com/v1/sites/${node.venue}/works?limit=${node.limit}`;
      fetch(url)
        .then((res) => {
          if (!res.ok) throw new Error(`Request failed: ${res.status}`);
          return res.json();
        })
        .then((data) => {
          const items = (data.items || []).filter(
            (w) =>
              !HIDDEN_COLLECTIONS.has(w.collection?.slug) &&
              (!node.collection || inCollection(w, node.collection)) &&
              (!node.tag || hasTag(w, node.tag)),
          );
          setWorks(items);
          // Each work's license lives on its own published config.json, not the works-list
          // response, so fetch it per devnote rather than assume every work is CC-BY.
          Promise.all(
            items.map((w) =>
              w.links?.config
                ? fetch(w.links.config)
                    .then((r) => (r.ok ? r.json() : null))
                    .then((cfg) => [w.id, cfg?.projects?.[0]?.license?.content?.id])
                    .catch(() => [w.id, undefined])
                : Promise.resolve([w.id, undefined]),
            ),
          ).then((pairs) => {
            setLicenses(Object.fromEntries(pairs.filter(([, id]) => id)));
          });
        })
        .catch((err) => setError(err.message || String(err)));
    }, [node.venue, node.limit, node.collection, node.tag]);

    if (error) {
      return h('p', { style: { opacity: 0.7 } }, `Could not load DevNotes (${error}).`);
    }
    if (!works) {
      return h('p', { style: { opacity: 0.7 } }, 'Loading DevNotes…');
    }

    if (!works.length) {
      return h('p', { style: { opacity: 0.7 } }, 'No DevNotes here yet.');
    }

    // Each filter counts what the other two leave.
    const matching = (skip) =>
      works.filter(
        (w) =>
          (skip === 'tag' || !tag || hasTag(w, tag)) &&
          (skip === 'year' || !year || yearOf(w) === year) &&
          (skip === 'license' || !license || licenses[w.id] === license),
      );
    const filtered = matching();
    const forTags = matching('tag');
    // A tag on every note here wouldn't filter anything. A chosen tag keeps its chip even when
    // the other filters leave it empty.
    const tags = countTags(works)
      .filter((t) => t.name !== node.tag && !HIDDEN_TAGS.has(t.name) && t.count < works.length)
      .map((t) => ({ ...t, count: forTags.filter((w) => hasTag(w, t.name)).length }))
      .filter((t) => t.count > 0 || t.name === tag);

    // A page with filters is a listing: line it up with the page title. Without them it is the
    // front page's grid, which spans the screen.
    return h(
      'div',
      node.showFilters
        ? { className: 'not-prose', style: { gridColumn: 'body-start / page-end' } }
        : { className: 'not-prose col-screen-inset' },
      node.showFilters && h(LicenseNotice),
      node.showFilters &&
        h(
          FilterChips,
          { label: 'Tags', all: forTags.length, options: tags, selected: tag, onSelect: setTag },
          h(FilterMenu, {
            label: 'License',
            values: matching('license').map((w) => licenses[w.id]),
            selected: license,
            onSelect: setLicense,
          }),
          h(FilterMenu, { label: 'Year', values: matching('year').map(yearOf), selected: year, onSelect: setYear }),
        ),
      h(
        'div',
        {
          style: {
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: node.showFilters ? 'flex-start' : 'center',
            gap: '1.5rem',
          },
        },
        !filtered.length && h('p', { style: { opacity: 0.7 } }, 'No DevNotes match these filters.'),
        filtered.map((w) =>
          h(
            'div',
            { key: w.id, style: { flex: '1 1 260px', maxWidth: '360px' } },
            h(DevnoteCard, { work: w, licenseId: licenses[w.id] }),
          ),
        ),
      ),
    );
  }

  // ─── The numbers strip ───────────────────────────────────────────────────────────────

  // Authors that are a workshop, a group, a company or an agent, not a person. Keep in
  // step with GROUP in widgets/devnotes-network/src/graph.ts, so both pages count the
  // same people.
  const GROUP_AUTHOR =
    /workshop|participants|working group|module|meeting|^igor$|^b\.next$|find ?what ?matters|^stemloop$/i;

  // Affiliations whose first part (after any lab or department) isn't the institution's name.
  const INSTITUTION_NAMES = {
    'cellular engineering group': 'National Institute of Standards and Technology',
    'cshl synthetic biology summer course': 'Cold Spring Harbor Laboratory',
    'nucleus labs': 'b.next',
  };

  const fold = (s) => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

  /** "Samuel W. Schaffter" and "Samuel Schaffter" are one person: first and last name. */
  function personKey(name) {
    const words = fold(name).replace(/[.,]/g, ' ').split(/\s+/).filter(Boolean);
    return words.length > 1 ? `${words[0]} ${words[words.length - 1]}` : words[0];
  }

  /** "Kamat Lab, Northwestern University, Evanston, IL" → Northwestern University. */
  function institutionName(affiliation) {
    if (!affiliation || /generated-uid/.test(affiliation)) return null;
    const parts = affiliation.split(',').map((p) => p.trim()).filter(Boolean);
    const named = parts.filter((p) => !/\blab$/i.test(p) && !/\b(department|dept)\b/i.test(p));
    const first = named[0] || parts[0];
    return first ? INSTITUTION_NAMES[fold(first)] || first : null;
  }

  // Authors only: people named in a note's text, such as in its acknowledgements, aren't counted.
  function countPeople(works) {
    const names = works.flatMap((w) => (w.authors || []).map((a) => a.name?.trim()));
    return new Set(names.filter((n) => n && !GROUP_AUTHOR.test(n)).map(personKey)).size;
  }

  /** "Kamat Lab, Northwestern University, Evanston, IL" → Kamat Lab. */
  function labName(affiliation) {
    return affiliation?.split(',').map((p) => p.trim()).find((p) => /\blab$/i.test(p));
  }

  // Each lab counts once. An institution counts only when none of its labs is named, as with
  // a company or a research institute, so no one is counted twice.
  function countGroups(configs) {
    const labs = new Set();
    const withLabs = new Set();
    const institutions = new Set();
    for (const config of configs) {
      const project = config.projects?.[0];
      const names = new Map((project?.affiliations || []).map((a) => [a.id, a.name]));
      for (const id of (project?.authors || []).flatMap((a) => a.affiliations || [])) {
        const affiliation = names.get(id) || id;
        const institution = institutionName(affiliation);
        if (!institution) continue;
        const lab = labName(affiliation);
        institutions.add(fold(institution));
        if (lab) {
          labs.add(fold(`${lab}, ${institution}`));
          withLabs.add(fold(institution));
        }
      }
    }
    return labs.size + [...institutions].filter((i) => !withLabs.has(i)).length;
  }

  const NUMBERS_CSS = `
    .nucleus-numbers-title { margin: 0 0 1.25rem; font-size: 1.75rem; font-weight: 700; line-height: 1.2; text-align: center; }
    .nucleus-numbers { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 1.5rem;
      margin: 0; padding: 1.75rem 0;
      border-block: 1px solid color-mix(in oklab, ${ACCENT} 35%, transparent); }
    .nucleus-numbers > div { display: flex; flex-direction: column-reverse; justify-content: flex-end; align-items: center;
      gap: 0.4rem; text-align: center; }
    .nucleus-numbers dd { margin: 0; font-size: 2.75rem; font-weight: 700; line-height: 1; color: ${ACCENT}; }
    .nucleus-numbers dt { max-width: 19rem; font-size: 1rem; font-weight: 400; line-height: 1.4; text-wrap: balance; }
    .dark .nucleus-numbers dd { color: #5fbf8f; }
    .dark .nucleus-numbers { border-color: color-mix(in oklab, #5fbf8f 40%, transparent); }
    @media (max-width: 767px) {
      .nucleus-numbers { grid-template-columns: repeat(2, minmax(0, 1fr)); margin-inline: 1rem; }
      .nucleus-numbers-title { margin-inline: 1rem; font-size: 1.5rem; }
      .nucleus-numbers dd { font-size: 2.25rem; }
    }
  `;

  function NucleusDevnotesNumbers({ node }) {
    const [works, setWorks] = useState(null);
    const [groups, setGroups] = useState(null);
    const [failed, setFailed] = useState(false);

    useEffect(() => {
      let current = true;
      const getJson = (url) =>
        fetch(url).then((res) => {
          if (!res.ok) throw new Error(`Request failed: ${res.status}`);
          return res.json();
        });
      getJson(`https://scms.curvenote.com/v1/sites/${node.venue}/works?limit=${node.limit}`)
        .then((data) => {
          const items = (data.items || []).filter((w) => !HIDDEN_COLLECTIONS.has(w.collection?.slug));
          if (!current) return;
          setWorks(items);
          // Affiliations are only in each note's own config. If one can't be read, the
          // count stays a dash rather than showing a number that is too low.
          Promise.all(items.map((w) => getJson(w.links?.config)))
            .then((configs) => current && setGroups(countGroups(configs)))
            .catch(() => {});
        })
        .catch(() => current && setFailed(true));
      return () => {
        current = false;
      };
    }, [node.venue, node.limit]);

    if (failed) return null;

    const numbers = [
      [works?.length, 'DevNotes on building and testing synthetic cells'],
      [works && countPeople(works), 'contributors from across the synthetic cell community'],
      [groups, 'labs, companies, and research institutes contributing'],
      [works?.filter((w) => DOCS_INTEGRATION[w.id]).length, 'DevNotes cited in the Nucleus Docs, with designs licensed to make and use'],
    ];
    return h(
      'div',
      { className: 'not-prose col-screen-inset' },
      h('style', {}, NUMBERS_CSS),
      h('h2', { className: 'nucleus-numbers-title' }, 'Building synthetic cells together'),
      h(
        'dl',
        { className: 'nucleus-numbers' },
        ...numbers.map(([value, label], i) =>
          h('div', { key: i }, h('dt', {}, label), h('dd', {}, value ?? '–')),
        ),
      ),
    );
  }

  return {
    // One node type for both views, as each renderer file is registered for one type.
    nucleusDevnotesFilter: ({ node }) =>
      node.view === 'numbers'
        ? h(NucleusDevnotesNumbers, { node })
        : h(React.Fragment, {}, h('style', {}, LEFT_BAR_CSS), h(NucleusDevnotesFilter, { node })),
  };
}
