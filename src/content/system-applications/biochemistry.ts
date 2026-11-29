import { defineApplications } from "./types.ts";
export const biochemistryApplications = defineApplications("biochemistry", [
  {
    system: "integumentary", lesson: "lipid-metabolism", related: ["epithelia"],
    title: "Skin barrier chemistry: protein abundance is not lipid organization",
    objective: "Separate the chemical contributions of an extracellular lipid barrier from a protein-marker measurement.",
    context: "The outer epidermal barrier combines organized cells and extracellular lipids. In a simplified barrier experiment, lipid organization is disrupted while a keratin marker remains unchanged. Water passage is measured under fixed area, temperature and driving conditions. The model distinguishes barrier chemistry from the abundance of one protein; it does not claim that lipid composition alone explains every skin disorder.",
    visual: { kind: "comparison", labels: ["Keratin marker", "Lipid organization", "Water passage"], baseline: ["Reference abundance", "Organized barrier", "Reference passage"], changed: ["Same abundance", "Disrupted", "Increased in the defined model"], change: "Disrupt the extracellular lipid barrier", conclusion: "An unchanged protein marker does not demonstrate preservation of the lipid barrier or its permeability." },
    checks: [
      ["Which observation directly tests the proposed barrier consequence?", "Water passage under controlled driving conditions", "The functional consequence concerns permeability, not marker abundance alone.", "Only total keratin staining", "A protein marker does not by itself assay extracellular lipid organization.", "The assumption that every lipid is freely soluble in water", "Lipids have differing chemical properties; this assumption is inappropriate."],
      ["Why hold temperature and exposed area fixed?", "They can independently affect the measured passage", "A controlled comparison should isolate the intended perturbation.", "They prove every molecular component is unchanged", "Fixing two conditions does not measure all molecular components.", "They make a protein stain a lipid assay", "The measurements remain chemically distinct."]
    ],
    reflection: ["Explain how composition, organization and measured function differ in this example.", "A component can be present without retaining its usual organization. Protein abundance, lipid arrangement and permeability therefore need distinct evidence under defined conditions."]
  },
  {
    system: "skeletal", lesson: "protein-structure", related: ["cartilage-bone"],
    title: "Bone chemistry: organic matrix and mineral are different components",
    objective: "Interpret selective removal of mineral without treating the remaining matrix as mineralized bone.",
    context: "Compare a mineralized bone specimen with a teaching preparation that removes mineral while preserving the organic matrix sufficiently for the stated examination. The remaining collagen-rich matrix and the removed inorganic mineral are chemically different components. The preparation changes what can be concluded from appearance and mechanical behaviour. Do not assume that every decalcification protocol preserves every epitope or leaves all proteins unaltered.",
    visual: { kind: "comparison", labels: ["Organic matrix", "Mineral component", "Interpretation"], baseline: ["Present", "Present", "Composite material"], changed: ["Preserved by the stated preparation", "Removed", "Matrix remains; mineral inference limited"], change: "Apply the defined mineral-removing preparation", conclusion: "Remaining organic structure does not establish preserved mineral content or unchanged mechanical performance." },
    checks: [
      ["Which component is the stated preparation designed to remove?", "The inorganic mineral component", "Decalcification targets mineral; preservation of matrix is an explicit condition here.", "Every peptide bond in collagen", "Complete protein hydrolysis is not the defined operation.", "Only cell nuclei while leaving all mineral", "That reverses the stated preparation."],
      ["Why must the preparation be reported with the image?", "It changes which chemical and structural conclusions are supported", "A prepared image is evidence under a particular protocol.", "It makes all stains equivalent", "Protocols can change stain and antigen behaviour.", "It proves that stiffness is unchanged", "Composition and preparation have changed; unchanged stiffness is not demonstrated."]
    ],
    reflection: ["Explain why visible collagen-rich structure is not proof of an intact mineralized composite.", "The organic scaffold can remain after mineral removal. Mineral content and mechanical properties need appropriate additional measurements rather than inference from remaining matrix alone."]
  },
  {
    system: "muscular", lesson: "adenylate-kinase-charge-conservation",
    title: "Muscle adenylates: redistribute ATP without creating adenine",
    objective: "Track the adenylate-kinase reaction while conserving the pool and energy charge.",
    context: "Use an invented closed pool containing 2 units ATP, 4 ADP and 0 AMP. One forward reaction event, 2 ADP → ATP + AMP, gives 3 ATP, 2 ADP and 1 AMP. The pool contains six adenylates in both states. Energy charge is (ATP + 0.5 ADP)/(ATP + ADP + AMP). This bookkeeping reaction is not net fuel oxidation or proof that a contracting muscle can maintain ATP indefinitely.",
    visual: { kind: "bars", labels: ["ATP", "ADP", "AMP"], baseline: [2,4,0], changed: [3,2,1], units: "relative amount in the closed pool", change: "Apply one forward adenylate-kinase reaction event", conclusion: "Total adenylates stay at six and energy charge stays at 2/3, although ATP rises." },
    checks: [
      ["How many total adenylates remain after the reaction?", "6", "Three ATP plus two ADP plus one AMP still total six.", "7 because ATP was produced", "ATP production here redistributes existing adenylates.", "3 because only ATP counts", "ADP and AMP also belong to the stated pool."],
      ["What happens to energy charge in the supplied closed example?", "It stays at 2/3", "Before: (2+2)/6; after: (3+1)/6.", "It rises to 1 simply because ATP increased", "The denominator and ADP/AMP redistribution must also be included.", "It becomes the ATP/AMP ratio", "That is not the defined energy-charge expression."]
    ],
    reflection: ["Explain why this reaction cannot be described as unlimited creation of usable energy.", "It interconverts existing adenylates without adding adenine or supplying an independent fuel source. Sustained work depends on coupled metabolic processes and changing cellular conditions."]
  },
  {
    system: "nervous", lesson: "ketone-production-and-use",
    title: "Neural fuel use: delivery is not mitochondrial utilization",
    objective: "Separate availability of a ketone substrate from the machinery required to oxidize it.",
    context: "A simplified neural-cell model has access to a ketone substrate and the specified mitochondrial utilization pathway. Compare it with a model lacking that utilization step. Substrate delivery alone is insufficient to demonstrate oxidation. Mature erythrocytes provide a useful contrasting cell type because they lack mitochondria; this does not mean that every neural cell or every physiological state uses an identical fuel mixture.",
    visual: { kind: "sequence", labels: ["Substrate supplied", "Utilization pathway", "Oxidative use"], baseline: ["Ketone available", "Specified machinery present", "Possible in the model"], changed: ["Same delivery", "Utilization step blocked", "Not established by delivery"], change: "Block the defined utilization step", conclusion: "Detecting a substrate in a compartment does not show that it is being oxidized there." },
    checks: [
      ["Which observation would support utilization rather than delivery alone?", "Tracing substrate-derived carbon into the defined metabolic products", "A suitable flux/tracer readout investigates chemical use.", "Only detecting substrate outside the cell", "Extracellular availability does not establish intracellular oxidation.", "Assuming all cells have identical mitochondrial capacity", "Cell types and pathway capabilities differ."],
      ["Why are mature erythrocytes a contrasting example?", "They lack mitochondria", "They cannot use a mitochondrial oxidation pathway in the same way.", "They lack every metabolic reaction", "They retain important non-mitochondrial metabolism.", "They are identical to neurons in fuel use", "That ignores the stated compartmental difference."]
    ],
    reflection: ["Distinguish a concentration measurement from a metabolic-flux measurement.", "Concentration reports the amount present under the sampling conditions. Flux concerns the rate of conversion through a pathway and requires appropriate tracing or rate evidence."]
  },
  {
    system: "endocrine", lesson: "enzyme-kinetics",
    title: "An endocrine-enzyme assay: inhibition is not a hormone concentration",
    objective: "Interpret a defined competitive-inhibition model and keep assay parameters separate from endocrine output.",
    context: "A hypothetical enzyme used in an endocrine-cell assay follows a simple Michaelis–Menten model. Control Vmax is 100 assay units and Km is 2 concentration units. A reversible competitive inhibitor raises apparent Km to 4 while leaving Vmax at 100. These are defined model values, not measurements of a particular hormone-synthesis enzyme or a plasma hormone concentration.",
    visual: { kind: "comparison", labels: ["Vmax", "Apparent Km", "At sufficiently high substrate"], baseline: ["100 assay units", "2 concentration units", "Approaches Vmax"], changed: ["100 assay units", "4 concentration units", "Still approaches the same Vmax"], change: "Add the specified reversible competitive inhibitor", conclusion: "The parameter change concerns this enzyme assay; whole-cell hormone secretion requires separate evidence." },
    checks: [
      ["Which parameter pattern matches the supplied model?", "Higher apparent Km with unchanged Vmax", "That is the competitive-inhibition pattern specified here.", "Lower Vmax with unchanged Km", "That is not the supplied parameter change.", "A doubled plasma hormone concentration", "Km is a substrate-concentration parameter, not a plasma hormone measurement."],
      ["What can sufficiently high substrate do in this ideal competitive model?", "Approach the same limiting Vmax", "The inhibitor's effect is overcome in the high-substrate limit of the stated model.", "Prove all endocrine secretion is restored in a person", "An isolated assay does not establish a whole-body secretion outcome.", "Change the enzyme's DNA sequence", "The perturbation is reversible inhibition, not a specified sequence change."]
    ],
    reflection: ["Explain why an assay mechanism is not automatically a prediction about a person's hormone level.", "The assay controls substrate and inhibitor under a defined kinetic model. Endocrine output also depends on synthesis, regulation, secretion and clearance, which are not all measured by the assay."]
  },
  {
    system: "cardiovascular", lesson: "pentose-phosphate-nadph-ribose", related: ["blood-marrow"],
    title: "Erythrocyte redox chemistry: NADPH is not ATP",
    objective: "Distinguish reducing-power production from ATP production in a defined red-cell model.",
    context: "A mature erythrocyte relies on non-mitochondrial pathways. The oxidative pentose phosphate pathway supplies NADPH that supports reductive systems, while glycolysis supplies ATP. In a simplified experiment the oxidative PPP is reduced while the glycolytic ATP readout is held unchanged initially. That does not show preserved reducing capacity, nor does NADPH stand in for ATP in energy-charge calculations.",
    visual: { kind: "comparison", labels: ["Oxidative PPP", "NADPH readout", "Initial glycolytic ATP"], baseline: ["Reference flux", "Reference reducing power", "Reference ATP"], changed: ["Reduced flux", "Reduced in this model", "Held constant"], change: "Reduce oxidative PPP activity while holding initial ATP fixed", conclusion: "An unchanged ATP measurement does not establish an unchanged NADPH-dependent redox capacity." },
    checks: [
      ["Which product is the direct reducing-power focus of the oxidative PPP here?", "NADPH", "NADPH and ATP have different biochemical roles.", "ATP as the sole product of every PPP step", "The pathway is not being defined as glycolytic ATP production.", "A new mitochondrial respiratory chain in the mature erythrocyte", "The cell type lacks mitochondria."],
      ["ATP is initially unchanged after the perturbation. What remains unproven?", "That NADPH-dependent reducing capacity is unchanged", "The two readouts are not interchangeable.", "That ATP was measured", "The question explicitly supplies that measurement.", "That every biochemical pathway is absent", "The example distinguishes active non-mitochondrial pathways."]
    ],
    reflection: ["Explain why measuring both energy and redox readouts can be necessary.", "A cell can maintain an ATP readout while a reducing-power pathway changes. ATP, NADPH and their downstream functions need appropriately matched measurements rather than one universal metabolic score."]
  },
  {
    system: "lymphatic", lesson: "protein-structure", related: ["antibody-mutation-class-switch"],
    title: "Antibody chemistry: reduce disulfides without rewriting sequence",
    objective: "Separate covalent chain linkage from peptide sequence and binding function.",
    context: "A simplified IgG model contains two 50 kDa heavy chains and two 25 kDa light chains, totaling about 150 kDa. Compare non-reducing and reducing denaturing preparations. Reduction breaks the relevant disulfide linkages; denaturing conditions disrupt non-covalent association. The diagram is a chemical bookkeeping model, not a real gel. Detecting chain sizes does not by itself establish antigen-binding performance.",
    visual: { kind: "comparison", labels: ["Chain composition", "Disulfide linkage", "Denaturing analysis"], baseline: ["2 heavy + 2 light", "Interchain links retained", "Intact-linked model about 150 kDa"], changed: ["Same peptide chains", "Interchain links reduced", "Heavy about 50; light about 25 kDa"], change: "Use reducing rather than non-reducing denaturing conditions", conclusion: "Changing covalent linkage need not change the encoded amino-acid sequence. Functional binding needs a separate assay." },
    checks: [
      ["What is the stated total mass of the four-chain model?", "About 150 kDa", "2 × 50 + 2 × 25 = 150.", "75 kDa", "That counts only one heavy and one light chain.", "300 kDa because every bond adds a second chain", "The model contains four specified chains, not eight."],
      ["Which conclusion does a chain-size pattern alone fail to establish?", "The antibody's antigen-binding performance", "Size/linkage measurements do not directly measure binding function.", "The approximate detected chain sizes", "Those are the purpose of the stated analysis.", "That the model contains heavy and light chains", "Those chain identities are part of the supplied model."]
    ],
    reflection: ["Distinguish peptide-bond cleavage, disulfide reduction and loss of non-covalent association.", "These are different chemical operations. Reducing disulfides does not itself rewrite the peptide sequence, and denaturation can change association or function without requiring peptide-bond cleavage."]
  },
  {
    system: "respiratory", lesson: "ventilation-perfusion",
    title: "Carbon dioxide chemistry: hold bicarbonate fixed before predicting pH",
    objective: "Use a supplied bicarbonate–carbon dioxide model with explicit units and controlled variables.",
    context: "For this educational calculation, pH = 6.1 + log10([HCO3−]/(0.03 × PCO2)), with bicarbonate in mmol/L and PCO2 in mmHg. At bicarbonate 24 and PCO2 40, the ratio is 20 and pH is about 7.40. Double PCO2 to 80 while explicitly holding bicarbonate fixed: the ratio becomes 10 and model pH about 7.10. This isolated change is not a complete model of compensation or a patient diagnosis.",
    visual: { kind: "bars", labels: ["Bicarbonate / dissolved-CO2 ratio"], baseline: [20], changed: [10], units: "dimensionless model ratio", change: "Double PCO2 from 40 to 80 mmHg at fixed bicarbonate", conclusion: "The denominator doubles, the ratio halves and model pH falls by about 0.30. Compensation was not included." },
    checks: [
      ["What is 0.03 × 80 in the supplied denominator?", "2.4 mmol/L", "The conversion coefficient and stated pressure give 2.4 under this model.", "24 mmol/L", "That is the fixed bicarbonate value, not dissolved CO2.", "80 mmol/L", "That ignores the pressure-to-concentration coefficient."],
      ["Why must the fixed-bicarbonate assumption be stated?", "A bicarbonate change would also alter the predicted ratio and pH", "The numerical prediction isolates only one variable.", "Because pH is a direct count of carbon atoms", "pH is logarithmic and is not a carbon-atom count.", "Because it proves there can be no compensation in a living person", "Compensation is excluded from this calculation, not disproved in physiology."]
    ],
    reflection: ["Explain what this calculation predicts and what it deliberately leaves out.", "It predicts the direction and approximate size of a pH change for the supplied equation at fixed bicarbonate. It does not model time-dependent buffering, renal compensation or all clinical causes of an acid–base disturbance."]
  },
  {
    system: "digestive", lesson: "nitrogen-metabolism",
    title: "Amino-group handling: transfer is not immediate ammonia release",
    objective: "Track nitrogen through a defined transamination without confusing it with deamination or the urea cycle.",
    context: "Use the alanine transaminase reaction: alanine + α-ketoglutarate ⇌ pyruvate + glutamate. The amino group is transferred to the keto-acid partner; this reaction does not directly release a free ammonium ion. Subsequent nitrogen handling is a separate set of reactions. The liver/digestive context makes carbon and nitrogen routes worth tracking independently, rather than calling every amino-acid reaction 'urea production'.",
    visual: { kind: "comparison", labels: ["Carbon skeleton", "Amino-group acceptor", "Direct nitrogen product"], baseline: ["Alanine", "α-Ketoglutarate", "Nitrogen on alanine"], changed: ["Pyruvate", "Glutamate formed", "Nitrogen on glutamate"], change: "Follow the forward transamination reaction", conclusion: "Amino-group transfer changes its carrier. It is not the same chemical event as free ammonia release or completion of urea synthesis." },
    checks: [
      ["Where is the transferred amino group in the defined products?", "On glutamate", "α-Ketoglutarate accepts the amino group to form glutamate.", "Necessarily as free ammonium in this same reaction", "That is not the stated transamination reaction.", "In a newly completed urea molecule produced by alanine transaminase", "The urea cycle is not this single transaminase step."],
      ["Which carbon skeleton is produced from alanine?", "Pyruvate", "The supplied reaction explicitly pairs alanine with pyruvate.", "Cholesterol", "That is not the product of this reaction.", "A new nitrogen atom", "The reaction redistributes existing atoms rather than creating an element."]
    ],
    reflection: ["Explain why a nitrogen-flow diagram should identify separate reactions.", "Transamination transfers an amino group, deamination can release nitrogen in a different form, and urea synthesis uses additional steps and substrates. Combining them into one unnamed arrow hides the mechanism and its bookkeeping."]
  },
  {
    system: "urinary", lesson: "nitrogen-metabolism",
    title: "Urea reporting: mass of urea is not mass of its nitrogen",
    objective: "Convert a supplied urea concentration using molecular composition without confusing reporting conventions.",
    context: "Urea is CO(NH2)2. Using rounded teaching atomic masses, one mole of urea has mass 60 g and contains 28 g of nitrogen. A synthetic solution containing 6 mmol/L urea therefore contains 0.360 g/L urea and 0.168 g/L nitrogen from urea. These are alternative chemical descriptions of the same supplied material, not clinical reference intervals or a kidney-function diagnosis.",
    visual: { kind: "bars", labels: ["Urea mass", "Nitrogen within urea"], baseline: [0.360,0.168], changed: [0.720,0.336], units: "g/L in a synthetic solution", change: "Double urea from 6 to 12 mmol/L", conclusion: "Both masses double, but nitrogen mass remains 28/60 of urea mass under the rounded composition model." },
    checks: [
      ["How much nitrogen mass is present at 6 mmol/L urea using the supplied masses?", "168 mg/L", "0.006 mol/L × 28 g/mol = 0.168 g/L.", "360 mg/L", "That is the mass of the whole urea molecule, including carbon, oxygen and hydrogen.", "84 mg/L", "That counts one nitrogen per urea rather than two."],
      ["A report gives 30 mg/dL urea. What is the corresponding urea-nitrogen mass under this model?", "14 mg/dL", "30 × 28/60 = 14.", "30 mg/dL because the labels are interchangeable", "The same concentration has different mass reporting conventions.", "60 mg/dL because urea contains two nitrogen atoms", "Two nitrogen atoms contribute 28 of the 60 mass units; doubling the whole mass is incorrect."]
    ],
    reflection: ["Explain why units and the named measured quantity must travel together.", "A concentration value without its chemical quantity and units can be misinterpreted. Urea mass, urea amount and nitrogen mass are related by composition but are not numerically identical."]
  },
  {
    system: "reproductive", lesson: "serine-one-carbon-donor-carrier-cofactor",
    title: "Germ-cell biosynthesis: donor, carrier and cofactor are different roles",
    objective: "Track a one-carbon transfer while distinguishing the donor substrate from its carrier and enzyme cofactor.",
    context: "A model of proliferating germ-cell biosynthesis uses the serine hydroxymethyltransferase reaction. Serine supplies a one-carbon unit to tetrahydrofolate while glycine is formed; pyridoxal phosphate has a cofactor role. The model focuses on carbon transfer and does not make a fertility, supplementation or treatment claim. Naming a molecule in the reaction does not make it the donor of every atom or group.",
    visual: { kind: "sequence", labels: ["Donor substrate", "Carrier product", "Other carbon product"], baseline: ["Serine: 3 carbons", "THF accepts a one-carbon unit", "Glycine: 2 carbons"], changed: ["12 serines processed", "12 one-carbon units transferred", "12 glycines formed"], change: "Track twelve reaction events under the stated stoichiometry", conclusion: "The donor is serine; THF carries the transferred unit. The cofactor role is not a substitute for either role." },
    checks: [
      ["Which molecule supplies the transferred one-carbon unit in the supplied reaction?", "Serine", "Serine is the donor substrate in this reaction.", "Pyridoxal phosphate because every cofactor is a carbon donor", "Its cofactor role is distinct from the stated donor role.", "Tetrahydrofolate as the original source of the serine carbon", "THF accepts and carries the unit here."],
      ["How many one-carbon units are transferred in twelve stated reaction events?", "12", "Each event transfers one unit under the supplied stoichiometry.", "24 because glycine contains two carbons", "Glycine's retained carbon count is not the transferred unit count.", "36 because serine has three carbons", "Only one of those carbons is transferred in each stated event."]
    ],
    reflection: ["Explain why identifying roles prevents an incorrect carbon balance.", "Distinguish the molecule donating carbon, the carrier receiving it and the cofactor assisting catalysis. Counting the retained glycine carbons separately from transferred one-carbon units preserves the reaction's carbon bookkeeping."]
  }
]);
