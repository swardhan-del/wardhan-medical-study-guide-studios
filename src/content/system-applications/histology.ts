import { defineApplications } from "./types.ts";
export const histologyOneApplications = defineApplications("histology-i", [
  {
    system: "endocrine", lesson: "thyroid-parathyroid-pattern-reasoning", related: ["pituitary-glandular-neural-orientation", "adrenal-layers-signals-reasoning"],
    title: "Endocrine tissue: a circular space is not automatically a duct",
    objective: "Compare follicular storage with ductal transport using tissue organization and a specified route.",
    context: "Use a schematic comparison of a thyroid follicle and a glandular duct. A thyroid follicle has an epithelial boundary and a colloid-containing lumen; an exocrine duct conducts material along a duct system. The shared presence of a lumen does not make their functions identical. Endocrine products ultimately reach a vascular environment, and a section profile alone must be interpreted with its organ context and preparation.",
    visual: { kind: "comparison", labels: ["Circular profile", "Relevant connection", "Interpretation"], baseline: ["Thyroid follicle with colloid", "Follicular storage and vascular-facing release", "Not an exocrine conducting duct"], changed: ["Exocrine duct profile", "Conducting route toward a surface/lumen", "Ductal transport"], change: "Compare an exocrine duct rather than a thyroid follicle", conclusion: "Geometry is a clue; the tissue context and route distinguish these structures." },
    checks: [
      ["Why does a round lumen alone not identify an exocrine duct?", "A thyroid follicle can also appear as an epithelial ring around a lumen", "Profile shape is shared by structures with different organization and roles.", "Endocrine tissue can never contain an epithelial boundary", "Thyroid follicles are epithelial structures.", "Every circular space has the same destination", "The connected route and organ context differ."],
      ["Which evidence best strengthens the thyroid-follicle interpretation?", "The stated colloid-containing follicular organization in its organ context", "It combines content, boundary and context rather than relying on shape alone.", "Ignoring surrounding tissue and preparation", "Those details help distinguish plausible structures.", "Calling every pale area a blood vessel", "A pale area is not sufficient to identify a vessel."]
    ],
    reflection: ["Explain why structure, contents and connections should be considered together.", "An epithelial ring and a lumen are not unique to one organ or function. Combine organization, luminal material, surrounding tissue and the defined route before naming the structure."]
  }
]);
export const histologyTwoApplications = defineApplications("histology-ii", [
  {
    system: "integumentary", lesson: "neurulation", related: ["epithelia"],
    title: "Skin development: a current marker is not a lineage history",
    objective: "Distinguish present cell phenotype from evidence of a developmental origin.",
    context: "A fictional skin-development experiment compares a stain for a protein expressed today with an inherited pulse label introduced into a defined earlier progenitor population. The current stain may identify a present phenotype; only a suitably controlled lineage experiment addresses the descendants of the labelled starting cells. The example supplies no claim about a real marker's specificity or a patient specimen.",
    visual: { kind: "comparison", labels: ["Label introduced", "What is observed later", "Supported question"], baseline: ["Current protein stain", "Present expression pattern", "Current phenotype"], changed: ["Permanent progenitor pulse label", "Labelled descendants with controls", "Lineage history under the design"], change: "Use a defined inherited pulse label instead of a current-expression stain", conclusion: "A current marker and a lineage label are not interchangeable evidence." },
    checks: [
      ["What does a current protein stain directly address?", "Expression of the detected target under the staining conditions", "It is a present-state molecular observation.", "The complete ancestry of every stained cell automatically", "Present expression is not itself a permanent lineage record.", "The specificity of an earlier pulse label without controls", "That requires its own validation."],
      ["Which control is important for the lineage claim?", "Verification of which cells received the original pulse label", "The starting labelled population constrains the descendant inference.", "Assuming the promoter never changes expression", "That is precisely the kind of assumption needing validation.", "Discarding the timing of labelling", "Timing is essential to a developmental lineage experiment."]
    ],
    reflection: ["Explain why two cells sharing a current marker need not have an established common labelled progenitor.", "The same phenotype can occur in more than one lineage or state. A lineage conclusion needs the defined starting label, inheritance behaviour, timing and controls rather than current marker similarity alone."]
  },
  {
    system: "skeletal", lesson: "cartilage-bone",
    title: "Growth-plate sections: spatial zones are not a time-lapse movie",
    objective: "Interpret an ordered tissue pattern without inferring unmeasured cell trajectories or rates.",
    context: "A schematic growth plate shows proliferative and hypertrophic cartilage regions beside the ossification front. A fixed section records spatial organization at one sampled time. Changing section orientation can change apparent zone thickness. Ordered zones support a structural interpretation, but a single section does not directly measure the movement, division history or transition rate of each cell.",
    visual: { kind: "sequence", labels: ["Proliferative region", "Hypertrophic region", "Ossification front"], baseline: ["Ordered spatial region", "Different cell/matrix appearance", "Vascular/formation context"], changed: ["Oblique apparent width", "Oblique apparent width", "Same sampled structural sequence"], change: "View the same schematic organization in an oblique section", conclusion: "Apparent widths can change with geometry without demonstrating a changed developmental rate." },
    checks: [
      ["What is directly shown by one fixed, oriented section?", "The sampled spatial organization", "It records structure in the sampled preparation.", "Each cell's complete trajectory through time", "A fixed snapshot does not track every cell.", "A transition rate independent of section geometry", "Neither rate nor geometry independence is established."],
      ["What helps investigate a developmental transition rate?", "An appropriate timed labelling or longitudinal design", "A rate claim requires time information and a suitable design.", "Only renaming the zones as time points", "Spatial labels are not measured time points.", "Assuming a wider oblique zone must mean faster proliferation", "Orientation can change apparent width."]
    ],
    reflection: ["Separate what an ordered section suggests from what a timed experiment could establish.", "The section supplies spatial relationships and morphological states. A timed, controlled design can add evidence about transitions or proliferation, while accounting for sectioning and sampling."]
  },
  {
    system: "muscular", lesson: "muscle-histology", related: ["myelin-and-glial-cells"],
    title: "Nerve–muscle relationships: a motor ending is not a neuron cell body",
    objective: "Locate the neuronal terminal and muscle target without confusing adjacent cell identities.",
    context: "In an original schematic, a motor axon approaches a skeletal muscle fibre and forms a terminal contact. The axon terminal belongs to a neuron whose cell body is elsewhere; the muscle fibre is a different cell. A nerve profile near muscle does not by itself identify a motor endplate or a sensory receptor. The comparison is an orientation model, not a claimed diagnostic micrograph.",
    visual: { kind: "sequence", labels: ["Motor axon", "Terminal contact", "Skeletal muscle fibre"], baseline: ["Neuronal process", "Specified motor ending", "Target cell"], changed: ["Isolated nerve profile", "Contact not shown", "Nearby muscle still present"], change: "Remove the demonstrated contact from the observation", conclusion: "Proximity alone does not establish a particular nerve–muscle junction." },
    checks: [
      ["Where is the neuronal structure at the specified contact?", "In the axon terminal", "The terminal is a process of the neuron, distinct from the muscle fibre.", "The entire muscle fibre is the neuron's soma", "These are different cells.", "Every nearby nucleus must be a motor-neuron cell body", "A nucleus near muscle does not establish that identity."],
      ["What is missing when only a nerve profile near muscle is shown?", "Evidence of the specified contact and its identity", "The geometry of adjacency alone is insufficient.", "Any possibility that nerves occur near muscle", "The model explicitly shows a nerve nearby.", "Proof that the muscle contains no other cell types", "Other cell identities cannot be excluded by this observation."]
    ],
    reflection: ["Explain why a contact claim should name both cellular partners and show the relevant relationship.", "Identifying a neuronal process and a muscle fibre is not the same as demonstrating their specialized junction. The actual contact, orientation and appropriate structural/molecular evidence matter."]
  },
  {
    system: "cardiovascular", lesson: "muscle-histology", related: ["cardiac-conduction-autonomics"],
    title: "Purkinje terminology: cardiac fibre and cerebellar neuron",
    objective: "Use organ context and cell identity to distinguish two structures sharing an eponym.",
    context: "Cardiac Purkinje fibres are specialized conducting cardiomyocytes. Cerebellar Purkinje cells are neurons. The shared eponym does not establish a shared cell type. In this schematic comparison, a conducting cardiac cell is placed in the ventricular conduction context and a neuron in the cerebellar cortex context. Neither illustration is a specimen or a complete conduction-system map.",
    visual: { kind: "comparison", labels: ["Organ context", "Cell class", "Role in the comparison"], baseline: ["Ventricular conduction system", "Specialized cardiomyocyte", "Cardiac impulse conduction"], changed: ["Cerebellar cortex", "Neuron", "Neural circuit component"], change: "Compare the cerebellar use of the same eponym", conclusion: "Name similarity is not evidence that the cardiac conducting cell is a neuron." },
    checks: [
      ["Which cell class describes cardiac Purkinje fibres?", "Specialized cardiomyocytes", "They are modified cardiac muscle cells in the conducting system.", "Cerebellar neurons situated in every ventricle", "That confuses the two uses of the eponym.", "Circulating erythrocytes", "Blood cells are not the specified conducting tissue."],
      ["What information resolves the ambiguous word 'Purkinje'?", "The organ, location and cell identity", "Context distinguishes the structures.", "The eponym alone", "It is shared by different structures.", "Assuming identical staining proves identical function", "Staining appearance does not establish that identity or function."]
    ],
    reflection: ["Explain why anatomical or histological names should be accompanied by context.", "A name can be reused across organs or structures. Organ, location, morphology and cell class prevent an eponym from being mistaken for a complete biological explanation."]
  },
  {
    system: "lymphatic", lesson: "lymphoid-organs",
    title: "Lymph-node zones: architecture and marker panels",
    objective: "Combine organ architecture with controlled phenotypic markers instead of identifying all small lymphocytes by shape.",
    context: "A schematic lymph node contains follicular and paracortical regions. H&E architecture helps orient the section, while a supplied marker panel investigates cell populations. For this model, marker T identifies the specified T-cell population and marker B the specified B-cell population; these fictional labels do not claim universal real-marker sensitivity. A small round nucleus alone does not provide the same information as a validated panel.",
    visual: { kind: "comparison", labels: ["Orientation", "Population evidence", "Limit"], baseline: ["Follicular / paracortical architecture", "H&E appearance", "Specific cell identity limited"], changed: ["Same architecture", "Controlled T/B marker panel", "Defined phenotype information added"], change: "Add the validated model marker panel", conclusion: "Architecture and cell-phenotype assays provide complementary evidence." },
    checks: [
      ["Why is small-lymphocyte shape alone insufficient for this population comparison?", "Different populations can share a similar routine-stain appearance", "The specified phenotypic distinction needs additional evidence.", "A lymph node contains only one lymphocyte population", "The model explicitly distinguishes populations.", "Architecture has no value", "Architecture remains useful for orienting the section."],
      ["What must accompany a marker-based conclusion?", "Appropriate controls and the marker's stated scope", "The assay's specificity and interpretation depend on its design.", "A claim that every marker identifies all developmental lineages", "A current phenotype marker is not a universal lineage record.", "Ignoring the location of positive cells", "Location in the tissue remains relevant."]
    ],
    reflection: ["Explain how an architectural observation and a marker result can be reported without overclaiming.", "Describe the region and the observed staining pattern under the protocol, then state which phenotypic interpretation the controls support. Do not turn one marker into an unrestricted functional or lineage claim."]
  },
  {
    system: "respiratory", lesson: "respiratory-histology",
    title: "The alveolar interface: thin exchange path and secretory cell",
    objective: "Distinguish exchange-barrier organization from the role of a surfactant-producing cell.",
    context: "An original schematic separates alveolar air, the epithelial side of the interface, intervening barrier material, capillary endothelium and blood. Thin type I alveolar cells contribute to the exchange interface; type II alveolar cells have a different secretory role. The diagram is simplified and not to scale. A thicker interface in a stated preparation does not by itself measure surfactant production or identify a disease.",
    visual: { kind: "sequence", labels: ["Alveolar side", "Interface", "Capillary side"], baseline: ["Thin epithelial exchange surface", "Short diffusion path", "Endothelium and blood"], changed: ["Same stated endpoints", "Longer path in the model", "Same capillary endpoint"], change: "Increase the model's interface thickness", conclusion: "Diffusion-path geometry and surfactant-production evidence are different questions." },
    checks: [
      ["Which cell type is associated with the thin alveolar exchange surface in this comparison?", "Type I alveolar cell", "The comparison distinguishes the thin exchange role from type II secretion.", "Every cartilage cell in a bronchus", "Bronchial cartilage is not the alveolar epithelial exchange surface.", "A circulating platelet acting as the entire epithelial layer", "A platelet is not the specified epithelial cell."],
      ["What does a measured increase in interface thickness fail to establish by itself?", "The rate of surfactant production", "Geometry is not a direct assay of the secretory rate.", "The stated geometric difference", "That is the supplied measurement.", "That there is an alveolar and a capillary side in the model", "Those are the defined compartments."]
    ],
    reflection: ["Trace the simplified path without confusing the two luminal compartments.", "Move from alveolar air across the epithelial/intervening barrier and endothelial components toward capillary blood. Airspace and vascular lumen remain distinct; their separation is central to the model."]
  },
  {
    system: "digestive", lesson: "gi-histology", related: ["autonomic-signalling"],
    title: "Enteric plexuses: preserve the wall-layer map",
    objective: "Locate submucosal and myenteric plexuses using surrounding tissue relationships.",
    context: "In a simplified gut-wall model, the submucosal plexus lies in the submucosal region and the myenteric plexus lies between the main circular and longitudinal muscle layers of the muscularis externa. A cropped neuronal profile without its wall context is harder to assign. The diagram supplies the orientation; it does not claim that every gut region has identical proportions or that a lone round profile is a ganglion.",
    visual: { kind: "comparison", labels: ["Submucosal region", "Between the main muscle layers", "Cropped profile alone"], baseline: ["Submucosal plexus context", "Myenteric plexus context", "Layer identity unavailable"], changed: ["Surrounding layers removed", "Surrounding layers removed", "Still insufficient context"], change: "Crop away the wall-layer relationships", conclusion: "Recognizing a cell profile and assigning its plexus location are separate tasks." },
    checks: [
      ["Which location fits the supplied myenteric plexus model?", "Between the main circular and longitudinal muscle layers", "The wall-layer relationship defines the stated location.", "Inside every epithelial cell nucleus", "That is not a plexus location.", "Identical to the lumen of a mucosal gland", "A gland lumen is not the supplied neural plexus."],
      ["What is lost when the surrounding layers are cropped away?", "Evidence needed to assign the profile to the specified wall region", "Location depends on relationships as well as cell appearance.", "The existence of all neurons in the organ", "Cropping an image does not remove the organ's neurons.", "The need to inspect preparation and orientation", "Those remain necessary."]
    ],
    reflection: ["Explain why a good histology identification includes both a structure and its neighbours.", "Neighbouring layers constrain where a profile belongs. Identifying a neural-looking cell alone does not establish the wall region or the full plexus relationship."]
  },
  {
    system: "urinary", lesson: "renal-histology",
    title: "Juxtaglomerular relationships: tubular sensor and arteriolar cell",
    objective: "Distinguish the macula-densa epithelial context from granular cells in the arteriolar wall.",
    context: "The schematic juxtaposes a specialized distal-tubular epithelial region and the vascular pole. Macula-densa cells belong to the tubular epithelium, whereas renin-producing granular cells are associated with the arteriolar wall. A supplied protein stain can support product localization under its controls, but does not by itself quantify secretion or plasma enzyme activity. The drawing is an orientation model, not a diagnostic section.",
    visual: { kind: "comparison", labels: ["Tubular epithelial region", "Arteriolar wall", "Product staining"], baseline: ["Macula-densa context", "Granular-cell context", "No product localization supplied"], changed: ["Same epithelial location", "Same vascular location", "Renin signal assigned by the model to granular cells"], change: "Add the specified controlled renin-localization readout", conclusion: "Structural location and detected product help distinguish the cells, but secretion remains a separate functional question." },
    checks: [
      ["Which supplied cell group belongs to tubular epithelium?", "Macula-densa cells", "The model places this group in the specialized tubular region.", "All granular cells as part of the tubular lumen", "The granular-cell group is located in the arteriolar wall.", "Every endothelial cell in the kidney", "That is a different cell identity and compartment."],
      ["What does a positive renin stain alone not quantify?", "The rate of secretion into the circulation", "Product detection and release rate are distinct measurements.", "Its observed location under the staining conditions", "That is the purpose of the specified localization assay.", "The existence of the stated tubular region", "That region is independently shown by the structural model."]
    ],
    reflection: ["Explain how to combine morphology, location and product evidence without assigning an unmeasured function.", "First identify the tubular and vascular relationships, then interpret the controlled product localization. Use a functional assay to investigate release or activity rather than equating a positive stain with a secretion rate."]
  },
  {
    system: "reproductive", lesson: "placenta",
    title: "Placental teaching models: hormone staining and release",
    objective: "Separate placental tissue organization, product detection and secretion in a controlled explant comparison.",
    context: "Two fictional placental explant conditions have the same normalized tissue hormone-staining signal of 100 arbitrary units. The measured medium signal is 5 units in one condition and 1 in the other. These invented values illustrate distinct readouts; they are not pregnancy-test results or viability criteria. Maternal intervillous blood and fetal capillaries also remain separate compartments in the structural model.",
    visual: { kind: "bars", labels: ["Normalized tissue signal", "Medium signal"], baseline: [100,5], changed: [100,1], units: "arbitrary assay units in a synthetic explant model", change: "Compare the second explant condition", conclusion: "An unchanged tissue stain does not establish unchanged release into the sampled medium." },
    checks: [
      ["Which measurement differs between the supplied conditions?", "The medium signal", "It falls from five to one while the normalized tissue signal remains one hundred.", "The tissue staining signal", "That value is explicitly held at one hundred.", "A measured clinical pregnancy outcome", "No clinical pregnancy outcome is supplied."],
      ["Which structural interpretation is appropriate for the placenta model?", "Maternal intervillous and fetal vascular blood occupy distinct compartments", "Exchange across the interface does not imply one freely mixed blood pool.", "Both blood supplies necessarily form one common capillary lumen", "That collapses the compartments incorrectly.", "A hormone stain proves unrestricted blood mixing", "Product detection is not evidence for that vascular arrangement."]
    ],
    reflection: ["Explain why tissue content, medium accumulation and secretion rate are not automatically identical quantities.", "Tissue content reflects production, retention and turnover; medium accumulation also depends on release, sampling time and loss. Inferring a rate requires an appropriate timed and controlled experiment."]
  }
]);
