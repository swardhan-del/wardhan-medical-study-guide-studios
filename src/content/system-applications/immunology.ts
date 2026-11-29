import { defineApplications } from "./types.ts";
export const immunologyApplications = defineApplications("immunology", [
  {
    system: "skeletal", lesson: "innate-adaptive", related: ["synovial-joint-design"],
    title: "Joint inflammation: recruitment and antigen-specific expansion",
    objective: "Distinguish an early innate-cell response from expansion of a specified antigen-reactive clone.",
    context: "A hypothetical joint-tissue culture is exposed to a defined stimulus. Early innate-cell recruitment is measured separately from later expansion of a specified antigen-reactive lymphocyte clone. A perturbation blocks the latter while leaving the supplied early recruitment readout unchanged. The experiment does not classify every joint disease or prove that every inflammatory response is antigen-specific.",
    visual: { kind: "comparison", labels: ["Early recruitment", "Specified clone expansion", "Interpretation"], baseline: ["Present", "Present later", "Two measured processes"], changed: ["Still present", "Reduced", "Selective adaptive readout changed"], change: "Block the defined clone-expansion step", conclusion: "An intact early inflammatory readout does not establish intact antigen-specific expansion, or vice versa." },
    checks: [
      ["Which readout most directly addresses the specified adaptive response?", "Expansion of the defined antigen-reactive clone", "The model identifies a specificity-dependent cellular population.", "Any tissue swelling alone", "Swelling does not identify antigen specificity or clonal expansion.", "The assumption that all recruited cells share one receptor sequence", "Innate recruitment does not imply that shared antigen-receptor sequence."],
      ["What follows when recruitment is unchanged but clone expansion falls?", "The two measured processes can be separated under this perturbation", "The controlled result supports a difference between the readouts.", "There is no inflammation of any kind", "The recruitment readout remains present.", "All joint disease has one identified cause", "A defined culture experiment does not establish all causes of joint disease."]
    ],
    reflection: ["Explain why timing and cell identity should accompany an inflammatory readout.", "An early recruited-cell response and a later antigen-specific expansion address different mechanisms. Report the population, specificity and time window rather than using one undifferentiated inflammation label."]
  },
  {
    system: "muscular", lesson: "complement",
    title: "A muscle-membrane model: opsonization and terminal pore formation",
    objective: "Distinguish C3-fragment deposition from a specified terminal complement lysis pathway.",
    context: "A simplified membrane assay measures C3-fragment deposition and terminal complement-mediated leakage separately. The perturbation blocks a terminal step after the supplied C3-deposition event. In this closed teaching model, terminal pore formation is the defined source of leakage. It is not a claim that every muscle injury or every form of cell death is complement-mediated.",
    visual: { kind: "sequence", labels: ["C3 deposition", "Terminal assembly", "Defined membrane leakage"], baseline: ["Present", "Proceeds", "Present"], changed: ["Still present", "Blocked", "Reduced in the specified assay"], change: "Block the stated terminal assembly step", conclusion: "Blocking terminal lysis need not remove an upstream deposited opsonic fragment." },
    checks: [
      ["Which result can persist after the stated terminal block?", "Upstream C3-fragment deposition", "The block is downstream of the supplied deposition event.", "The same terminal pore assembly that was blocked", "That contradicts the defined perturbation.", "Proof of every possible injury mechanism", "Only the specified complement branch is tested."],
      ["Why measure both deposition and leakage?", "They report different steps of the pathway", "An upstream label is not the same outcome as terminal membrane leakage.", "Because any positive stain proves terminal lysis", "Presence of a fragment does not by itself establish a completed terminal pore.", "Because either measurement identifies a real muscle disease", "This is a controlled model, not a disease diagnosis."]
    ],
    reflection: ["Explain how an upstream marker can remain while a downstream functional outcome changes.", "A perturbation between the two readouts interrupts the downstream event while leaving the earlier event possible. The interpretation must respect the pathway order and the assay's stated limits."]
  },
  {
    system: "nervous", lesson: "antigen-presentation", related: ["brain-and-csf-barriers"],
    title: "CNS compartments: barrier permeability is not T-cell specificity",
    objective: "Separate tracer movement across a barrier from antigen-specific lymphocyte activation.",
    context: "A hypothetical CNS-barrier model measures tracer movement and activation of a specified T-cell clone in separate assays. Opening the tracer pathway does not supply peptide–MHC recognition or the other activation inputs. Conversely, detecting an activated lymphocyte does not identify which barrier route a tracer used. The compartment, molecule and immune-cell readout must be named.",
    visual: { kind: "comparison", labels: ["Barrier tracer", "Specified peptide–MHC", "T-cell activation"], baseline: ["Low passage", "Absent in this condition", "Not induced"], changed: ["Greater passage", "Still absent", "Not established by tracer"], change: "Increase the tracer pathway without adding the specified antigen signal", conclusion: "A permeability result cannot substitute for the missing specificity-dependent immune readout." },
    checks: [
      ["What does increased tracer passage directly demonstrate?", "Changed passage of that tracer under the stated conditions", "The result is bounded by the tracer and compartment assayed.", "Recognition of every neural antigen", "Tracer passage is not an antigen-receptor recognition assay.", "The identity of a clinical autoimmune condition", "The model supplies no diagnostic evidence of that scope."],
      ["Which measurement addresses the specified adaptive immune claim?", "Activation of the defined antigen-reactive T-cell population", "That readout matches the stated specificity-dependent question.", "Only tracer concentration outside the barrier", "That remains a permeability measurement.", "A rule that every barrier change equals adaptive immunity", "The mechanisms and required evidence differ."]
    ],
    reflection: ["Explain why the barrier and immune experiments should not be collapsed into one conclusion.", "They test different mechanisms with different molecules and cells. Match each conclusion to its measured route, specificity and controlled inputs."]
  },
  {
    system: "endocrine", lesson: "antigen-presentation", related: ["hypersensitivity-mechanisms"],
    title: "Endocrine target cells: test peptide–MHC-dependent killing",
    objective: "Interpret a controlled cytotoxic T-cell assay without treating every endocrine injury as the same immune mechanism.",
    context: "In a closed model, a defined CD8 T-cell population recognizes a supplied peptide–MHC-I complex on an endocrine target cell. The assay excludes other killing mechanisms. Removing that recognition input reduces the specified killing readout. This distinguishes antigen-specific target recognition from a general claim that all endocrine-cell damage is antibody-mediated or that loss of a single signal prevents every possible immune injury.",
    visual: { kind: "sequence", labels: ["Target peptide–MHC I", "Defined CD8 recognition", "Assayed target-cell killing"], baseline: ["Present", "Occurs", "Present"], changed: ["Recognition input removed", "Reduced", "Reduced in this closed model"], change: "Remove the specified recognition input", conclusion: "The supplied effect supports the tested recognition-dependent pathway, not a universal explanation of endocrine disease." },
    checks: [
      ["Which pathway is directly tested by the supplied experiment?", "Recognition-dependent cytotoxic T-cell killing", "The defined CD8 population and peptide–MHC input specify the pathway.", "IgE-mediated mast-cell degranulation", "That is a different mechanism and is not the defined assay.", "Every possible non-immune cause of cell loss", "Those causes are outside the closed model."],
      ["Why specify that other killing mechanisms are excluded?", "To bound the causal interpretation of removing this recognition input", "Otherwise a different pathway could contribute to the endpoint.", "To prove such mechanisms never exist in a living organism", "Excluding them from an assay does not deny their existence.", "To make antigen recognition unnecessary", "Recognition is precisely the variable being tested."]
    ],
    reflection: ["Describe a control that helps distinguish recognition failure from nonspecific loss of T-cell viability.", "Include an appropriate independent viability/function control and a recognized target condition. A failed target response alone cannot establish which component of the assay failed."]
  },
  {
    system: "cardiovascular", lesson: "hypersensitivity-mechanisms", related: ["complement"],
    title: "Vascular injury models: deposited complexes versus direct target binding",
    objective: "Distinguish two specified antibody-associated mechanisms rather than classifying from an antibody stain alone.",
    context: "Compare a model where circulating antigen–antibody complexes deposit in a vessel wall with a model where antibody binds a specified antigen already on a cell surface. Complement and recruited effectors may contribute under the stated conditions, but the starting arrangements differ. A positive immunoglobulin stain alone does not establish which arrangement initiated injury.",
    visual: { kind: "comparison", labels: ["Starting antigen", "Antibody arrangement", "Mechanistic question"], baseline: ["Soluble antigen", "Complex formed before deposition", "Deposited-complex pathway"], changed: ["Target-cell surface antigen", "Antibody binds the target", "Direct target-binding pathway"], change: "Compare direct target binding with prior complex deposition", conclusion: "Localization and the arrangement of antigen and antibody help distinguish mechanisms; a generic positive stain is insufficient." },
    checks: [
      ["Which supplied arrangement fits an immune-complex deposition model?", "Antigen–antibody complexes form and then deposit in the wall", "That is the defined complex-mediated sequence.", "Any antibody detection regardless of antigen location", "Antibody presence alone does not establish that sequence.", "A purely mechanical tear with no immune components", "That is not the supplied immune-complex model."],
      ["What additional evidence helps distinguish the two models?", "The location and arrangement of antigen and antibody with appropriate controls", "The distinction depends on where the target and complexes are situated.", "Only the word 'antibody' in the report", "That label is shared by different mechanisms.", "Assuming all antibody-associated injury has identical timing and effectors", "Different arrangements can involve different pathways and contexts."]
    ],
    reflection: ["Explain why mechanism classification needs more than one positive marker.", "A marker can be shared by multiple pathways. Establish its localization, relationship to antigen, relevant effectors and temporal/experimental context before assigning a bounded mechanism."]
  },
  {
    system: "respiratory", lesson: "hypersensitivity-mechanisms",
    title: "An airway mast-cell model: sensitization is not the same event as release",
    objective: "Separate prior IgE loading from a later cross-linking-dependent mediator response.",
    context: "In a simplified airway-cell model, mast cells already carry antigen-specific IgE. A later challenge can cross-link the receptor-bound IgE and trigger the defined mediator-release response. A perturbation prevents that cross-linking-dependent trigger while leaving the supplied IgE amount unchanged. The experiment distinguishes the challenge event from prior sensitization; it does not describe treatment for asthma or predict every airway response.",
    visual: { kind: "sequence", labels: ["IgE already loaded", "Challenge cross-linking", "Mediator readout"], baseline: ["Present", "Occurs", "Release measured"], changed: ["Same loaded amount", "Prevented in this model", "Release reduced"], change: "Prevent the defined challenge cross-linking step", conclusion: "An unchanged IgE amount does not establish an unchanged immediate release response." },
    checks: [
      ["Which event is varied after IgE loading in the supplied model?", "Challenge-dependent cross-linking", "Prior loading is held fixed while the trigger changes.", "The inherited DNA sequence of every airway cell", "No such sequence change is specified.", "All prior sensitization events throughout life", "The perturbation targets the defined challenge step."],
      ["Why measure mediator release separately from IgE amount?", "They describe different stages of the response", "Having receptor-bound IgE and triggering release are not identical measurements.", "IgE abundance alone always gives the release rate", "The experiment demonstrates an additional triggering requirement.", "Because every respiratory symptom is an IgE assay", "Symptoms and this controlled molecular/cellular assay are not interchangeable."]
    ],
    reflection: ["Explain how prior sensitization and a later effector event can be experimentally separated.", "Hold the pre-existing sensitization state fixed and vary the specified challenge input while measuring the effector response. The inference then concerns that input under the assay conditions."]
  },
  {
    system: "digestive", lesson: "antibody-mutation-class-switch", related: ["epithelia"],
    title: "Mucosal antibody: production and luminal delivery",
    objective: "Distinguish local antibody production from delivery into a defined digestive-lumen compartment.",
    context: "A simplified mucosal model has local plasma cells producing an IgA-type antibody and an epithelial transport step that delivers the specified cargo toward the lumen. The perturbation blocks that transport while holding the supplied production rate fixed. Antibody in tissue and antibody at a luminal surface are not the same compartmental measurement. The model does not say that all antibody classes use identical transport routes.",
    visual: { kind: "sequence", labels: ["Local production", "Epithelial transport", "Luminal antibody"], baseline: ["Reference production", "Cargo transferred", "Detected in lumen"], changed: ["Same production", "Transfer blocked", "New delivery reduced"], change: "Block the defined epithelial transfer step", conclusion: "Reduced luminal antibody can occur without reduced production by the local plasma cells." },
    checks: [
      ["Which readout most directly identifies the transport consequence?", "Appearance of new antibody in the defined lumen", "It measures delivery to the stated destination.", "Only counting local plasma cells", "Cell count does not directly establish delivery across epithelium.", "Assuming every antibody class crosses every surface equally", "The model specifies a particular cargo and transfer route."],
      ["Luminal delivery falls but production is unchanged. Which inference fits?", "A compartmental delivery defect remains possible", "The defined transport block separates production from destination.", "Local production must be zero", "That contradicts the controlled production assumption.", "No antibody can exist anywhere in the tissue", "The block concerns transfer into a particular compartment."]
    ],
    reflection: ["Explain why a mucosal-defense measurement should name its sampling compartment.", "Tissue, blood and luminal samples need not contain the same antibody amount or class. Production and transport can change differently, so the sampling compartment constrains the conclusion."]
  },
  {
    system: "urinary", lesson: "innate-adaptive",
    title: "Urothelial sensing: a microbial-pattern response is not a viability assay",
    objective: "Distinguish a defined innate-receptor response from evidence of living organisms.",
    context: "In a fictional urothelial-cell assay, a purified microbial-pattern ligand activates a specified innate-receptor pathway. The preparation contains no living organism. Blocking the defined receptor reduces a cytokine readout. This supports the tested sensing pathway but does not turn a cytokine signal into a culture result or a diagnosis of a urinary infection.",
    visual: { kind: "sequence", labels: ["Purified ligand", "Specified receptor", "Cytokine readout"], baseline: ["Present; no live organisms", "Available", "Response present"], changed: ["Same ligand", "Blocked", "Response reduced"], change: "Block the defined innate receptor", conclusion: "A pattern-triggered immune response and organism viability are different questions." },
    checks: [
      ["What does a cytokine response to the supplied purified ligand demonstrate?", "A response to that defined input under the assay conditions", "No living organism is required by the supplied model.", "Proof that living bacteria are multiplying", "The preparation explicitly contains no living organisms.", "Antigen-specific memory in every lymphocyte", "The model tests a specified innate-receptor pathway."],
      ["What does reduced response after receptor blockade support?", "A role for that receptor pathway in the measured response", "The controlled comparison links the receptor input with the endpoint.", "A complete clinical diagnosis from a single cytokine", "The assay has a much narrower scope.", "That all urinary immune responses use only this receptor", "Only the specified pathway is tested."]
    ],
    reflection: ["Explain why immune activation, organism detection and organism viability need different evidence.", "An immune readout measures a host response, a molecular detection assay identifies its specified target, and a viability assay addresses living organisms under its conditions. One result cannot simply substitute for all three."]
  },
  {
    system: "reproductive", lesson: "innate-adaptive", related: ["placenta"],
    title: "Maternal antibody transfer: detection does not prove fetal synthesis",
    objective: "Distinguish passive antibody acquisition from the recipient's active antibody response.",
    context: "A simplified placental model permits transfer of the specified maternal IgG while keeping maternal and fetal blood as distinct compartments. Detecting that antibody in the fetal compartment does not by itself show synthesis by fetal B cells. The exercise distinguishes molecular transfer from blood mixing and from active immune memory; it does not infer an infant's individual immune status.",
    visual: { kind: "sequence", labels: ["Maternal antibody", "Placental transfer", "Fetal-compartment detection"], baseline: ["Specified IgG present", "Transfer permitted", "IgG detected"], changed: ["Same maternal supply", "Defined transfer blocked", "New transferred signal reduced"], change: "Block the specified transfer step in the model", conclusion: "Antibody can be acquired passively. Detecting it is not itself a measurement of recipient synthesis or memory." },
    checks: [
      ["What does detection of the transferred maternal IgG directly establish?", "Presence of that antibody in the sampled recipient compartment", "Its source in this model is supplied maternal transfer.", "That the fetus necessarily synthesized it", "Passive acquisition is explicitly part of the model.", "That maternal and fetal blood must be one mixed pool", "Molecular transfer does not require that conclusion."],
      ["Which evidence addresses an active recipient response?", "Appropriate evidence of recipient-specific production and responding cells", "Active synthesis is a different claim from detecting a transferred molecule.", "Only a single measurement of transferred IgG", "That does not identify recipient synthesis.", "Assuming passive transfer always creates immune memory", "Passive antibody and active memory are distinct."]
    ],
    reflection: ["Explain how the source of an antibody changes the interpretation of its detection.", "Transferred maternal antibody can be present without being made by the recipient. Evidence about the producing cells, timing and specificity is needed before assigning an active recipient response or memory."]
  }
]);
