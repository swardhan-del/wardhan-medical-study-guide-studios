import { defineApplications } from "./types.ts";
export const cellApplications = defineApplications("cell-biology", [
  {
    system: "integumentary", lesson: "protein-trafficking", related: ["cell-junctions"],
    title: "Epidermal junctions: delivery is not assembly",
    objective: "Distinguish making a junction protein, delivering it and assembling a functional epithelial boundary.",
    context: "Consider a simplified culture of skin keratinocytes. A labelled transmembrane junction protein is made normally and reaches the Golgi, but a sorting perturbation prevents its delivery to the cell surface. A separate tracer assay measures passage between cells. These are different readouts: total protein abundance does not establish the protein's location, and location alone does not establish a sealed barrier. Other junction components are held fixed in this teaching model.",
    visual: { kind: "sequence", labels: ["ER synthesis", "Golgi sorting", "Surface junction"], baseline: ["Protein present", "Cargo exits", "Cargo detected"], changed: ["Protein present", "Cargo retained", "Cargo reduced"], change: "Block surface-directed sorting", conclusion: "The first demonstrated defect is delivery after the Golgi. Measure junction assembly and tracer passage separately." },
    checks: [
      ["The labelled protein accumulates in the Golgi while total abundance stays constant. Which conclusion is supported?", "Delivery to the surface is impaired", "Compartment-specific accumulation distinguishes delivery from synthesis.", "The protein is not translated", "The labelled protein has already been made and detected in the Golgi.", "The epithelial barrier is certainly intact", "Abundance and Golgi location do not measure barrier function."],
      ["Surface delivery is restored. What additional observation directly tests the boundary in this model?", "Reduced passage of the defined paracellular tracer", "Tracer passage tests the boundary rather than merely protein abundance.", "A brighter whole-cell protein stain alone", "Whole-cell brightness does not locate the protein or test permeability.", "An unchanged DNA sequence alone", "Sequence is not a readout of trafficking, assembly or tracer movement."]
    ],
    reflection: ["Explain why synthesis, delivery and barrier function need separate evidence.", "Protein can be synthesized yet remain in an intracellular compartment. Surface localization then supports delivery, but junction assembly and the permeability of the specified tracer require their own structural and functional measurements."]
  },
  {
    system: "skeletal", lesson: "protein-trafficking", related: ["cartilage-bone"],
    title: "Osteoblast cargo: trace the secretory route",
    objective: "Locate an interruption in the export of a secreted bone-matrix protein.",
    context: "An osteoblast model produces a secreted matrix protein carrying an ER-entry signal. Follow the cargo through the ER, Golgi and extracellular space. The experiment selectively blocks ER-to-Golgi transport after synthesis. It does not change transcription or establish anything about the mineral content of a whole bone. Matrix secretion and subsequent mineral organization are distinct processes.",
    visual: { kind: "sequence", labels: ["ER lumen", "Golgi", "Extracellular matrix"], baseline: ["New cargo", "Cargo processed", "Cargo deposited"], changed: ["Cargo accumulates", "Less new cargo", "Less new deposition"], change: "Block ER-to-Golgi export", conclusion: "The earliest affected transfer precedes Golgi processing. Reduced new deposition does not mean that old matrix instantly disappears." },
    checks: [
      ["After the block, where should newly synthesized secretory cargo first accumulate?", "In the ER", "The blocked export step is immediately downstream of the ER compartment.", "Only in the extracellular matrix", "The new cargo cannot reach extracellular space through the blocked route.", "In the nucleus because secretion uses DNA pores", "Nuclear export is not the secretory protein route described."],
      ["Existing mineralized matrix remains visible. Does this refute the secretion block?", "No; old matrix and new cargo deposition are different readouts", "A pulse of newly labelled cargo separates new export from pre-existing material.", "Yes; all old matrix must disappear immediately", "The experiment does not specify immediate degradation of existing matrix.", "Yes; mineral staining directly measures ER export", "Mineral staining and compartmental protein transport measure different processes."]
    ],
    reflection: ["Predict one pulse-labelling observation that distinguishes reduced synthesis from blocked export.", "A synthesis defect reduces new labelled cargo overall. An export block can leave substantial labelled cargo inside the ER while reducing its later appearance in the Golgi and extracellular space."]
  },
  {
    system: "muscular", lesson: "translation",
    title: "Muscle protein synthesis: charging versus decoding",
    objective: "Separate amino-acid attachment to tRNA from reading a codon during protein synthesis.",
    context: "A growing muscle-cell culture is used to study newly made proteins, not moment-to-moment contraction. In this model a perturbation reduces charging of one tRNA species while mRNA abundance is held constant. The ribosome needs an appropriately charged tRNA to add the amino acid. Having a codon in mRNA does not supply the chemical building block or the aminoacylation step.",
    visual: { kind: "sequence", labels: ["mRNA template", "Charged tRNA", "New polypeptide"], baseline: ["Template present", "Amino acid attached", "Elongation continues"], changed: ["Template present", "Charging reduced", "Elongation limited"], change: "Reduce the specified tRNA charging reaction", conclusion: "The readout concerns new peptide synthesis. It does not establish the force produced by already assembled contractile proteins." },
    checks: [
      ["mRNA is unchanged but the required charged tRNA is scarce. Which step is directly limited?", "Supplying the amino acid for elongation", "A charged tRNA brings the amino acid used in peptide synthesis.", "Producing a new DNA template for every peptide bond", "Translation uses mRNA; DNA is not remade for each bond.", "Removing all existing muscle filaments immediately", "The model concerns synthesis of new protein, not instantaneous loss of existing filaments."],
      ["Which measurement is most specific to the stated experiment?", "Incorporation of a label into newly synthesized polypeptides", "This measures new peptide production under the perturbation.", "mRNA abundance alone", "Template abundance does not establish the availability of charged tRNA or elongation rate.", "Muscle-cell length alone", "Cell length is not a specific assay of aminoacylation or new peptide synthesis."]
    ],
    reflection: ["Explain why a reduction in new protein synthesis is not itself a measured contraction defect.", "New polypeptide production and force generation by assembled contractile machinery are separate outcomes. A force measurement with appropriate timing and controls would be required to establish a contraction effect."]
  },
  {
    system: "nervous", lesson: "protein-trafficking",
    title: "Axonal cargo: location reveals a transport interruption",
    objective: "Use proximal and distal cargo measurements to distinguish production from directed transport.",
    context: "A simplified neuron model packages a fluorescent secretory cargo in the cell body and transports vesicles toward a distal axonal region. A transport perturbation is applied after packaging; total new cargo production is held constant. Compare proximal accumulation with distal delivery. This experiment tracks cargo location, not the conduction velocity of an action potential.",
    visual: { kind: "sequence", labels: ["Cell-body packaging", "Axonal transport", "Distal delivery"], baseline: ["Cargo packaged", "Vesicles progress", "New cargo arrives"], changed: ["Cargo packaged", "Proximal accumulation", "New arrival reduced"], change: "Interrupt directed vesicle transport", conclusion: "A spatial redistribution can reveal a transport defect even when total cargo abundance is unchanged." },
    checks: [
      ["New cargo is abundant proximally but scarce distally. Which explanation best fits the controlled model?", "Impaired directed transport", "Production is held constant while delivery changes across locations.", "The cargo must never have been synthesized", "Its proximal presence contradicts a complete absence of synthesis.", "Action-potential conduction velocity has been measured", "Cargo distribution is not an electrical timing measurement."],
      ["What would distinguish a production defect from the stated transport defect?", "Measure total new cargo as well as its spatial distribution", "A production defect changes total new cargo; a transport defect can chiefly redistribute it.", "Count only distal fluorescence", "A low distal signal alone cannot distinguish poor production from failed delivery.", "Assume every low distal signal means axon loss", "The controlled model changes transport and supplies no evidence of axon loss."]
    ],
    reflection: ["State the earliest supported defect and one conclusion that the experiment cannot establish.", "The spatial data support interrupted cargo transport after packaging. They do not by themselves establish loss of the neuron, impaired electrical conduction or the exact molecular motor affected."]
  },
  {
    system: "endocrine", lesson: "protein-trafficking", related: ["endocrine-feedback"],
    title: "Endocrine secretion: peptide and steroid are different cargo problems",
    objective: "Distinguish the secretory-vesicle route of peptide hormones from steroid synthesis and release.",
    context: "Compare two simplified endocrine-cell models. One makes a peptide hormone through the ER and Golgi; the other synthesizes a steroid from lipid precursors. Selectively blocking peptide-granule exocytosis prevents normal release through that route, but it does not establish the same release defect for a steroid. Hormone class, intracellular route and measured extracellular product must be specified rather than treating all hormones as identical vesicle cargo.",
    visual: { kind: "comparison", labels: ["Hormone class", "Main route in this comparison", "Exocytosis block"], baseline: ["Peptide", "ER → Golgi → granule", "Release reduced"], changed: ["Steroid", "Lipid synthesis and membrane passage", "Same defect not established"], change: "Compare a steroid-producing cell", conclusion: "A perturbation specific to granule fusion does not demonstrate a universal block of all endocrine products." },
    checks: [
      ["Which hormone class directly fits the ER–Golgi–secretory-granule route in this comparison?", "A peptide hormone", "Peptide cargo enters the protein secretory pathway.", "Every steroid because every hormone is a protein", "Steroids are not proteins and do not follow that peptide synthesis route.", "Only an ion such as calcium", "An ion is not peptide cargo synthesized through the ER and Golgi."],
      ["A granule-fusion block reduces peptide release. What can be concluded about steroid release?", "It needs a separate measurement", "The perturbation and observed result concern a different release route.", "It must fall by exactly the same percentage", "No shared quantitative effect is specified or demonstrated.", "The steroid-producing cell has changed its DNA sequence", "The experiment supplies no evidence of a sequence change."]
    ],
    reflection: ["Explain why naming the hormone class changes the interpretation of a secretion experiment.", "Chemical class helps identify the synthesis and release route. A peptide exocytosis result cannot simply be transferred to a steroid-producing cell without measuring the relevant process there."]
  },
  {
    system: "cardiovascular", lesson: "cell-signaling",
    title: "Cardiac-cell signalling: bypass the receptor",
    objective: "Use a downstream rescue to localize a defect in a defined G-protein signalling model.",
    context: "In a simplified cardiac-cell experiment, a receptor couples to a G protein and adenylyl cyclase, increasing cAMP. Receptor stimulation fails after a perturbation, but directly activating the downstream cyclase restores the cAMP readout. The result constrains the location of the interruption; it does not identify a particular gene or predict an intact heart's output. cAMP is the measured endpoint in this model.",
    visual: { kind: "sequence", labels: ["Receptor input", "Cyclase activation", "cAMP readout"], baseline: ["Stimulation", "Coupling intact", "Increases"], changed: ["Stimulation ineffective", "Direct activation bypasses input", "Increase restored"], change: "Bypass the receptor with downstream activation", conclusion: "The downstream machinery can still produce the measured response; the failed input lies upstream of or at that bypass point." },
    checks: [
      ["Direct cyclase activation restores cAMP. Which inference is supported?", "Downstream cAMP production remains possible", "The rescue demonstrates the measured downstream capability under the bypass.", "The whole heart's stroke volume is normal", "Stroke volume is not measured in the isolated signalling experiment.", "The precise receptor mutation has been identified", "A functional rescue localizes a pathway problem but does not sequence a gene."],
      ["Why include a direct downstream activation condition?", "To separate failed input coupling from failure of the downstream readout", "The bypass tests whether the downstream response can still be generated.", "To prove every cellular pathway is unaffected", "A single pathway readout cannot establish the state of every pathway.", "To replace all control measurements", "Controls are still needed to interpret the rescue."]
    ],
    reflection: ["Draw the pathway and mark what is localized by the rescue, without naming an unmeasured molecular lesion.", "Place receptor and coupling upstream of cyclase and cAMP. Rescue by direct cyclase activation shows that the measured downstream response is available, but does not distinguish every possible receptor/coupling lesion."]
  },
  {
    system: "lymphatic", lesson: "lysosomal-m6p-tag-receptor-recycling", related: ["antigen-presentation"],
    title: "Antigen-processing cells: cargo delivery and peptide display",
    objective: "Distinguish delivery of a lysosomal enzyme from the later outcome of antigen presentation.",
    context: "An antigen-processing cell is modelled with a lysosomal enzyme-sorting receptor that normally recycles. The receptor delivers existing cargo and then becomes trapped away from the Golgi. Later rounds of enzyme delivery decline. Peptide display on MHC is a separate downstream readout affected by more than one process; the trafficking result alone does not prove that antigen recognition by a T cell has failed.",
    visual: { kind: "sequence", labels: ["Golgi cargo loading", "Endosomal release", "Receptor return"], baseline: ["Receptor available", "Cargo separates", "Receptor recycled"], changed: ["Available receptor falls", "Existing cargo can separate", "Return blocked"], change: "Block receptor recycling after cargo release", conclusion: "The first delivery can occur while later rounds become limited. Enzyme delivery and peptide display require separate assays." },
    checks: [
      ["What is the immediate consequence of trapping receptors after cargo release?", "Fewer receptors return for later loading rounds", "Recycling maintains the pool used at the Golgi.", "Every enzyme already delivered is pulled back out", "Release of existing cargo and receptor return are distinct steps.", "MHC receptors become identical to enzyme-sorting receptors", "These are different molecular functions and are not made interchangeable by the model."],
      ["Which conclusion requires an additional assay?", "Whether antigen-specific T-cell activation changes", "A trafficking observation alone does not measure the complete presentation/activation outcome.", "Whether the model blocks receptor return", "That is the defined perturbation.", "Whether existing cargo can be released before the block", "That event is explicitly supplied by the model."]
    ],
    reflection: ["Explain how the first round and later rounds can differ without contradicting the same trafficking mechanism.", "Initially loaded receptors can deliver their cargo. If they do not return, subsequent loading opportunities decline. A later functional presentation outcome must then be measured rather than inferred from one cargo event."]
  },
  {
    system: "respiratory", lesson: "rna-processing",
    title: "Airway-cell RNA: splice evidence is not a ciliary function test",
    objective: "Interpret exon joining separately from protein production and ciliary movement.",
    context: "A hypothetical ciliated airway-cell model expresses a transcript with three exons and two introns. Compare normally processed RNA with an RNA that retains an intron. A sequencing assay establishes which RNA segments remain, while protein abundance and ciliary motion require different measurements. The example does not assign a real disease diagnosis or claim that every retained intron has the same consequence.",
    visual: { kind: "comparison", labels: ["RNA pattern", "Sequence observation", "Functional conclusion"], baseline: ["Exons 1–2–3 joined", "Intron absent", "Motion not measured"], changed: ["Exon 1–intron–exons 2–3", "Intron retained", "Motion still not measured"], change: "Retain the first intron in the model transcript", conclusion: "RNA sequence identifies the processing difference. It does not by itself measure the final cell behaviour." },
    checks: [
      ["Which observation directly demonstrates intron retention?", "The intron sequence remains in the assayed RNA", "That is a sequence-level processing observation.", "A cell beats its cilia more slowly", "Motion alone does not identify which RNA segments remain.", "A protein stain is bright", "Protein abundance does not directly report RNA exon–intron structure."],
      ["What is needed to establish altered ciliary movement?", "A measurement of movement under controlled conditions", "The functional claim needs a matching functional readout.", "Only the transcript's gene name", "A gene name does not measure processing or cell motion.", "A rule that every retained intron causes the same effect", "Consequences depend on transcript context and cannot be assumed universally."]
    ],
    reflection: ["List the evidence needed at RNA, protein and cell-function levels.", "Sequence RNA to identify the processing state, assay the specified protein to investigate its abundance or form, and measure ciliary movement to establish the cellular phenotype. One level does not automatically prove the next."]
  },
  {
    system: "digestive", lesson: "er-protein-quality-control", related: ["liver-pancreas"],
    title: "Pancreatic secretion: folding control before export",
    objective: "Separate selective retention of misfolded cargo from a universal block of secretion.",
    context: "In an acinar-cell model, two secretory proteins enter the ER. One fails a defined folding check while the other folds normally. The model retains the misfolded protein and permits correctly folded cargo to progress. This is quality control of new cargo, not a claim that all digestive enzymes are secreted as inactive precursors or that every unfolded protein has one identical fate.",
    visual: { kind: "sequence", labels: ["ER entry", "Folding check", "Export decision"], baseline: ["Both proteins enter", "Both fold", "Both can progress"], changed: ["Both proteins enter", "One remains misfolded", "Selective retention"], change: "Make one cargo fail the folding check", conclusion: "Selective cargo retention differs from shutting the entire secretory route." },
    checks: [
      ["One cargo is retained while the other exits. What best fits the model?", "A cargo-specific quality-control decision", "Different folding states permit different fates within the same cell.", "All ER-to-Golgi traffic is necessarily stopped", "Normal export of the other cargo contradicts a universal traffic block.", "The retained cargo never entered the ER", "ER entry of both cargoes is explicitly supplied."],
      ["Which comparison most directly tests whether export failure is cargo-specific?", "Track a second correctly folded secretory cargo", "Its export separates selective retention from a general pathway failure.", "Measure only total cell size", "Cell size does not identify the affected trafficking decision.", "Assume every digestive enzyme has the same activation state", "Activation state and folding/export are distinct questions."]
    ],
    reflection: ["Contrast ER retention, degradation and secretion without treating them as synonyms.", "Retention delays or prevents exit from the ER; degradation removes cargo through defined pathways; secretion delivers cargo outside the cell. Evidence for one fate does not automatically demonstrate the others."]
  },
  {
    system: "urinary", lesson: "protein-trafficking", related: ["renal-histology"],
    title: "Tubular-cell polarity: the destination matters",
    objective: "Distinguish total transporter abundance from apical versus basolateral localization.",
    context: "A polarized renal epithelial-cell model separates a tubular-facing surface from a tissue-facing surface. A transporter is made at the same total abundance in both conditions, but a sorting perturbation redirects it from its normal surface. Vectorial transport depends on the arrangement of membrane components as well as their presence. This model does not assign a real patient's clearance or diagnosis.",
    visual: { kind: "comparison", labels: ["Total transporter", "Apical signal", "Basolateral signal"], baseline: ["Unchanged reference", "Predominant", "Low"], changed: ["Same total", "Reduced", "Increased"], change: "Redirect the transporter to the opposite surface", conclusion: "Equal whole-cell abundance can hide a substantial polarity defect." },
    checks: [
      ["Whole-cell abundance is unchanged. Which measurement can still reveal a defect?", "Separate apical and basolateral localization", "Subcellular distribution is not determined by the total signal.", "Repeat only the same whole-cell stain", "The same total measurement cannot resolve the two membrane domains.", "Assume the transport direction must be unchanged", "Direction depends on localization and the other components of the model."],
      ["Why is membrane-domain identity important in an epithelium?", "The two domains face different compartments", "Apical and basolateral surfaces participate in a spatially organized transport route.", "Both surfaces necessarily contact the same lumen", "The model explicitly separates the tubular and tissue-facing compartments.", "Polarity changes the DNA base sequence", "The experiment changes localization, not the stated DNA sequence."]
    ],
    reflection: ["Explain a controlled way to test whether localization, rather than amount, changes vectorial transport.", "Compare domain-specific localization and transport across the polarized layer while controlling total transporter abundance, gradients and barrier integrity. The total abundance alone is insufficient."]
  },
  {
    system: "reproductive", lesson: "dna-replication", related: ["meiosis"],
    title: "Germ-cell DNA: replication changes C before division changes n",
    objective: "Keep chromosome-set number separate from DNA content in a specified meiotic model.",
    context: "Follow a diploid germ cell before replication, after S phase and after the first meiotic division. Here n counts chromosome sets and C denotes DNA content relative to one unreplicated haploid set. Replication doubles DNA content without immediately doubling the number of chromosome sets. The teaching model assumes normal replication and segregation and does not predict fertility from one DNA-content measurement.",
    visual: { kind: "comparison", labels: ["Before S phase", "After S phase", "After meiosis I"], baseline: ["2n, 2C", "2n, 4C", "n, 2C"], changed: ["2n, 2C", "Replication has not occurred", "Do not assign the normal later state"], change: "Withhold the assumed S-phase completion", conclusion: "A stage label alone is not evidence that replication and division have occurred normally." },
    checks: [
      ["A normal diploid cell completes S phase before meiosis. Which state follows?", "2n, 4C", "DNA content doubles while chromosome-set number remains diploid.", "4n, 4C simply because DNA doubled", "Replication creates sister chromatids, not an automatic doubling of chromosome sets.", "n, C before any division", "That state is not produced merely by completing S phase."],
      ["After normal meiosis I, why can a cell be n but still have 2C DNA?", "Homologues separated while sister chromatids remain together", "Set number and replicated DNA content describe different features.", "All sister chromatids must already have separated", "Their separation occurs at the second meiotic division in the stated model.", "The cell has returned to an unreplicated diploid state", "The normal post-meiosis-I cell is haploid, not diploid."]
    ],
    reflection: ["Explain why DNA content alone cannot identify every meiotic state.", "Set number, replication state and segregation stage must be distinguished. Different stages or abnormal states can share a DNA-content value, so stage-specific structural evidence is also needed."]
  }
]);
