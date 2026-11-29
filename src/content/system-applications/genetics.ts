import { defineApplications } from "./types.ts";
export const geneticsApplications = defineApplications("genetics", [
  {
    system: "integumentary", lesson: "inheritance",
    title: "Skin mosaicism: cell fraction is not allele fraction",
    objective: "Relate a heterozygous somatic variant's allele fraction to a specified mixture of diploid cells.",
    context: "In an invented skin-cell sample, a variant is heterozygous in 30% of cells and absent from the others. Assume diploidy, equal DNA contribution, no copy-number change and an unbiased assay. One variant copy per variant-bearing cell gives a variant allele fraction of 15%. If the variant-bearing cell fraction becomes 60%, the expected allele fraction is 30%. A skin sample alone does not establish the variant's distribution in every tissue or in germ cells.",
    visual: { kind: "bars", labels: ["Variant-bearing cells", "Variant allele fraction"], baseline: [30,15], changed: [60,30], units: "percent under the stated mixture assumptions", change: "Increase heterozygous variant-bearing cells from 30% to 60%", conclusion: "Each heterozygous cell contributes one variant among two gene copies. Copy number and sample composition are essential assumptions." },
    checks: [
      ["What allele fraction is expected when 60% of cells are heterozygous under this model?", "30%", "There is one variant copy in those cells and two total copies in every cell.", "60%", "That is the cell fraction, not the allele fraction.", "120%", "A fraction cannot exceed the total allele pool in this calculation."],
      ["What would invalidate the simple half-of-cell-fraction rule?", "A relevant copy-number change or unequal sample contributions", "The rule relies on two copies per cell and equal DNA contribution.", "Writing the same fraction as a decimal", "Changing notation does not change the assumptions.", "Using a larger font in the diagram", "Display size does not alter the biological mixture."]
    ],
    reflection: ["Explain why a variant found in one skin sample cannot automatically be called present in every cell of the body.", "Somatic mosaicism and sample composition can produce tissue differences. Distribution beyond the sampled cells, including germ-cell involvement, requires separate evidence."]
  },
  {
    system: "skeletal", lesson: "inheritance",
    title: "A skeletal-trait model: penetrance and expressivity",
    objective: "Distinguish the fraction expressing a defined trait from variation in its severity.",
    context: "In a hypothetical cohort of 100 carriers of the same specified variant, 50 have a mild skeletal trait, 30 a severe trait and 20 no defined trait. Under the stated phenotype definition, penetrance is 80%. A second cohort has 60 mild, 20 severe and 20 without the trait. The proportion showing any trait is unchanged, but the severity distribution differs. These are invented teaching counts, not risk estimates for a real variant.",
    visual: { kind: "bars", labels: ["Mild trait", "Severe trait", "No defined trait"], baseline: [50,30,20], changed: [60,20,20], units: "variant carriers in each synthetic 100-person cohort", change: "Change the severity distribution while keeping non-expressers at 20", conclusion: "Penetrance stays 80%; the observed expressivity distribution changes." },
    checks: [
      ["What is penetrance under the supplied definition in the first cohort?", "80%", "Eighty of the hundred carriers show the defined trait.", "30%", "That counts only the severe subgroup.", "100% because every person carries the variant", "Genotype presence is not identical to phenotype expression."],
      ["Which feature changes between cohorts?", "The severity distribution among those expressing the trait", "Mild/severe counts change while the total expressing group remains eighty.", "The specified penetrance", "It remains 80% in both supplied cohorts.", "The DNA sequence must have changed in every carrier", "The cohort definitions hold the specified variant fixed."]
    ],
    reflection: ["Explain why severity and whether a trait is present need separate definitions.", "Penetrance depends on a specified presence/absence criterion; expressivity describes variation in the manifested trait. A severity shift can occur without changing the fraction meeting the presence criterion."]
  },
  {
    system: "muscular", lesson: "inheritance",
    title: "An X-linked muscle-protein model: follow the parental chromosome",
    objective: "Track transmission in an explicitly simplified X-linked recessive model.",
    context: "Use a hypothetical X-linked allele a affecting a muscle protein, with complete penetrance and no new variants. The mother is XA/Xa and the father initially XA/Y. A son receives his X from the mother and Y from the father. Compare a father Xa/Y while keeping the mother unchanged. This is Mendelian bookkeeping for a fictional model, not counselling for an actual family or condition.",
    visual: { kind: "comparison", labels: ["Mother", "Father", "Affected daughters / affected sons"], baseline: ["XA/Xa", "XA/Y", "0 of daughters / half of sons"], changed: ["XA/Xa", "Xa/Y", "Half of daughters / half of sons"], change: "Change the father's X while holding the mother's genotype fixed", conclusion: "The father's X changes the daughters' model outcomes; sons still receive their X from the mother." },
    checks: [
      ["With the original parents, what fraction of sons inherit the a allele?", "One half", "The heterozygous mother transmits either X with equal probability in this model.", "All sons because their father is male", "The father transmits Y, not his X, to a son.", "None because sons have only one X", "Having one X does not prevent receiving the mother's a-bearing X."],
      ["With the changed father Xa/Y, what fraction of daughters are Xa/Xa?", "One half", "All daughters receive paternal Xa; half also receive maternal Xa.", "None because the paternal X goes only to sons", "The paternal X goes to daughters in this model.", "All because the mother carries a", "The mother also has XA and transmits it to half the daughters under the assumptions."]
    ],
    reflection: ["Explain why a fraction among sons differs from a fraction among all births.", "The denominators differ. Under the original cross and an additional equal-sex-probability assumption, affected sons are half of sons but one quarter of all births; the added assumption must be stated."]
  },
  {
    system: "nervous", lesson: "synonymous-variant-sequence-readout-scope",
    title: "A neuronal reporter: synonymous does not mean every readout is unchanged",
    objective: "Separate a coding classification from measured RNA and protein outcomes.",
    context: "Two synthetic neuronal reporter constructs differ by a synonymous coding substitution. Both specify the same amino acid at that position. In the model, reference RNA/protein readouts are 100/50 units and the changed construct gives 40/20. The measurements show a difference under the assay conditions, but do not alone identify splicing, RNA stability or translational regulation as its cause.",
    visual: { kind: "bars", labels: ["RNA readout", "Protein readout"], baseline: [100,50], changed: [40,20], units: "arbitrary reporter units", change: "Compare the specified synonymous construct", conclusion: "The amino-acid classification and the measured expression difference answer different questions. Mechanism needs further experiments." },
    checks: [
      ["What does 'synonymous' establish at the stated position?", "The encoded amino acid is unchanged", "It is a coding-consequence classification.", "Every RNA and protein readout must be unchanged", "That is a broader functional claim than the classification supplies.", "The entire neuronal cell is unaffected under every condition", "A coding label cannot establish all cellular outcomes."],
      ["Which cause is identified uniquely by the supplied lower RNA readout?", "None of the candidate mechanisms is uniquely identified", "Additional assays are needed to distinguish production, processing and stability effects.", "Splicing is proven solely by total RNA abundance", "Total abundance does not directly show splice structure.", "A new amino acid must have been encoded", "The synonymous classification explicitly states otherwise."]
    ],
    reflection: ["Propose a measurement that narrows the mechanism instead of merely repeating the same expression assay.", "Examine RNA sequence/processing and appropriate production or decay measurements under controlled conditions. Match the assay to the proposed mechanism rather than treating lower total abundance as a unique explanation."]
  },
  {
    system: "endocrine", lesson: "genetic-testing",
    title: "Endocrine-cell gene dosage: copies and output are separate readouts",
    objective: "Interpret a confirmed copy-number change without assuming a proportional secretion effect.",
    context: "A fictional diploid endocrine-cell line has two copies of a specified receptor gene. A targeted deletion removes one copy. A validated DNA dosage assay confirms one remaining copy, while the measured transcript readout changes from 100 to 80 arbitrary units. DNA dosage, expression and hormone-response output are separate levels of evidence. This model does not diagnose an endocrine disorder.",
    visual: { kind: "comparison", labels: ["Gene copies", "Transcript readout", "Secretory/response function"], baseline: ["2", "100 units", "Separate assay required"], changed: ["1", "80 units measured", "Still requires its own assay"], change: "Remove one gene copy in the specified model", conclusion: "Half the DNA copy number does not imply that every downstream readout is halved." },
    checks: [
      ["What does the DNA dosage result directly establish under the model?", "One remaining copy of the specified gene", "It is a copy-number measurement.", "Exactly half the hormone secretion", "Secretion was not measured by the DNA dosage assay.", "A homozygous deletion of both copies", "The model explicitly retains one copy."],
      ["Why not substitute 50 units for the measured transcript value of 80?", "Expression is measured and need not be strictly proportional to copy number", "The observed transcript value is a separate readout.", "All genes always compensate perfectly", "The example does not claim universal or complete compensation.", "Copy-number assays cannot detect any DNA", "That is contrary to the specified validated assay."]
    ],
    reflection: ["Explain an evidence chain from DNA dosage to endocrine-cell function.", "Verify the copy-number state, measure the relevant RNA/protein products and test the specified functional output. A change at one level motivates investigation but does not quantitatively determine all later levels."]
  },
  {
    system: "cardiovascular", lesson: "allele-and-genotype-counts",
    title: "A cardiovascular cohort model: same allele frequency, different genotypes",
    objective: "Count allele copies and distinguish allele frequency from heterozygote frequency.",
    context: "In a synthetic cardiovascular research sample of forty diploid people, genotype counts are 12 AA, 16 Aa and 12 aa. There are eighty allele copies and forty A copies. Compare 4 AA, 32 Aa and 4 aa: the A count remains forty, but heterozygote frequency changes. The labels do not specify a real disease allele, causal effect or Hardy–Weinberg equilibrium.",
    visual: { kind: "bars", labels: ["AA", "Aa", "aa"], baseline: [12,16,12], changed: [4,32,4], units: "people in each synthetic 40-person sample", change: "Redistribute genotypes while preserving allele totals", conclusion: "A frequency stays 40/80 = 0.5; heterozygote frequency rises from 16/40 to 32/40." },
    checks: [
      ["How many A copies are in the first sample?", "40", "2 × 12 + 16 = 40.", "28 because AA and Aa people are added once each", "AA individuals contribute two A copies.", "80 because every person has two A alleles", "Every person has two copies of the locus, not necessarily two A copies."],
      ["Which quantity changes in the second sample?", "Heterozygote frequency", "Aa changes from sixteen to thirty-two of forty people.", "A allele frequency", "A remains forty of eighty allele copies.", "The number of people", "Both samples contain forty people."]
    ],
    reflection: ["Explain why an allele frequency alone does not specify the complete genotype distribution.", "Different genotype counts can produce the same allele totals. Genotype distribution requires additional observations or an explicitly justified model, not an unstated equilibrium assumption."]
  },
  {
    system: "lymphatic", lesson: "antibody-mutation-class-switch",
    title: "B-cell genomes: somatic diversification is not germline inheritance",
    objective: "Distinguish receptor-gene changes in a B-cell lineage from a change inherited by every cell.",
    context: "A model B-cell clone has a rearranged antigen-receptor sequence and later changes its expressed heavy-chain constant region. Compare DNA from that clone with a non-B-cell sample from the same hypothetical individual. Lineage-specific receptor diversification is not evidence that every cell or the germ line acquired the same rearrangement. Constant-region switching and changes in the antigen-binding variable sequence are also distinct events.",
    visual: { kind: "comparison", labels: ["Sample", "Receptor-gene observation", "Inheritance inference"], baseline: ["B-cell clone", "Lineage-specific rearrangement", "Somatic lineage event"], changed: ["Non-B-cell sample", "Not the same rearranged sequence", "No universal germline change shown"], change: "Compare a different cell lineage", conclusion: "The sampled cell lineage matters when interpreting a receptor-gene sequence." },
    checks: [
      ["What does a rearranged receptor sequence in the B-cell clone establish?", "A sequence state in that sampled lineage", "The observation is localized to the assayed cells unless broader distribution is measured.", "The same rearrangement in every egg or sperm", "No germ-cell measurement was supplied.", "That all inherited genes have been rearranged", "Antigen-receptor diversification is not a universal rearrangement of all genes."],
      ["Which change directly fits class switching?", "Changing the expressed heavy-chain constant region", "Class switching is distinguished from variable-region diversification.", "Necessarily replacing the antigen-binding sequence with an unrelated one", "The constant-region change is not itself that variable-sequence claim.", "Changing the individual's chromosome number in every tissue", "That is unrelated to the specified process."]
    ],
    reflection: ["Explain why sample identity and the part of the receptor gene assayed must be reported.", "A B-cell clone and a non-B-cell sample can differ at a somatically diversified locus. The variable and constant regions also answer different questions, so the locus region and cell lineage constrain the inference."]
  },
  {
    system: "respiratory", lesson: "genetic-testing", related: ["pcr"],
    title: "An airway gene assay: detecting DNA is not measuring channel function",
    objective: "Match a genetic assay to the molecular question it actually answers.",
    context: "A hypothetical airway-cell study amplifies a specified DNA segment from a transport-protein gene. Both the reference and changed cell lines yield the segment. Sequencing identifies a defined variant in one line, while a separate transport assay is proposed. Amplification, sequence identity and transport function are different observations. No real variant classification or respiratory diagnosis is supplied by this example.",
    visual: { kind: "comparison", labels: ["Amplification", "Sequence check", "Transport function"], baseline: ["Target DNA detected", "Reference sequence", "Must be measured"], changed: ["Target DNA detected", "Specified variant detected", "Still must be measured"], change: "Sequence the amplified segment", conclusion: "A PCR product can support target detection without proving sequence identity or normal function." },
    checks: [
      ["Which result most directly establishes the specified sequence difference?", "A suitable sequence analysis of the target", "Amplification alone does not reveal every base in the product.", "The presence of any PCR band alone", "A product's presence does not by itself establish the complete sequence.", "Assuming all amplified alleles are functional", "Amplifiability is not a functional classification."],
      ["What is needed to establish changed transport in this cell model?", "An appropriately controlled transport measurement", "The functional claim needs a matching readout.", "Only the gene's name", "A name cannot establish the activity of its product.", "A rule that every sequence difference is pathogenic", "Variant consequences require evidence rather than that universal assumption."]
    ],
    reflection: ["Design an evidence sequence that avoids jumping from a DNA result to a whole-organ diagnosis.", "Confirm the molecular result with an appropriate assay, investigate the relevant product and cell function, and keep any organ-level inference separate. This hypothetical cell experiment alone cannot supply a clinical diagnosis."]
  },
  {
    system: "digestive", lesson: "genetic-therapy-delivery",
    title: "Liver-directed delivery: total positive cells can hide the wrong target",
    objective: "Separate delivery to the intended cell type from total reporter detection.",
    context: "A synthetic delivery experiment samples 100 hepatocytes and 1000 other cells. The first condition has 20 reporter-positive hepatocytes and 80 positive other cells; a second has 40 and 60. Both have 100 positive cells overall. The intended-target fraction nevertheless differs. Reporter positivity is a delivery readout, not proof of durable correction or a therapeutic effect.",
    visual: { kind: "bars", labels: ["Positive hepatocytes", "Positive other cells"], baseline: [20,80], changed: [40,60], units: "reporter-positive cells in fixed sampled groups", change: "Redistribute the same total positives toward the intended target", conclusion: "Target-cell positivity rises from 20/100 to 40/100 while total positive cells stay at one hundred." },
    checks: [
      ["What is hepatocyte positivity in the first condition?", "20%", "Twenty of the hundred sampled hepatocytes are positive.", "100% because there are 100 positive cells overall", "Most positive cells in that total are in the other-cell group.", "2% by dividing only by the other-cell sample", "That uses the wrong denominator for hepatocyte positivity."],
      ["What does the unchanged total of 100 positives conceal?", "A change in which cell type received the reporter", "Target identity matters in addition to total detection.", "Proof that correction is equally durable in both groups", "Duration and functional correction were not measured.", "That there were no off-target positive cells", "Both conditions explicitly contain positive other cells."]
    ],
    reflection: ["State what additional evidence is needed beyond reporter delivery.", "Measure the intended molecular correction, relevant cell function, duration and distribution under suitable controls. A reporter signal alone is not a therapeutic outcome."]
  },
  {
    system: "urinary", lesson: "inheritance", related: ["genetic-testing"],
    title: "A renal-transporter gene model: phase two variants before counting affected copies",
    objective: "Distinguish variants in cis from variants in trans on a diploid gene.",
    context: "A fictional renal-transporter gene has two detected variants, a and b. In one phased model both lie on the same copy, [ab]/[AB]; in another they lie on opposite copies, [aB]/[Ab]. The number of variant alerts is two in both cases, but their distribution across gene copies differs. Whether a variant impairs function requires separate evidence; this exercise does not diagnose a real person.",
    visual: { kind: "comparison", labels: ["Gene copy 1", "Gene copy 2", "Phase description"], baseline: ["a and b", "Reference at both positions", "Cis"], changed: ["a only", "b only", "Trans"], change: "Place the two variants on opposite gene copies", conclusion: "Two variant detections do not by themselves determine whether one or both gene copies carry a variant." },
    checks: [
      ["Which arrangement puts both variants on the same copy?", "[ab]/[AB]", "Both lower-case variants occur together on one of the two copies.", "[aB]/[Ab]", "Those variants are on opposite copies.", "Any result with two alerts, regardless of phase", "Alert count does not establish the physical arrangement."],
      ["What is needed to distinguish the two arrangements?", "Suitable phasing evidence", "The question concerns which variants occur together on the same copy.", "Only counting the total variant alerts again", "Both arrangements have two alerts.", "Assuming every variant destroys gene function", "Functional consequence and phase are separate questions."]
    ],
    reflection: ["Explain why phase and functional consequence must both be considered in a recessive gene model.", "Phase identifies whether variants occupy the same or opposite copies. Separate functional evidence establishes what each variant does; two detections alone do not establish loss of both functional copies."]
  }
]);
