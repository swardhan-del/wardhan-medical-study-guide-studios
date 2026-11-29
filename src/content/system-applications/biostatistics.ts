import { defineApplications } from "./types.ts";
export const statisticsApplications = defineApplications("biostatistics", [
  {
    system: "integumentary", lesson: "histogram-bin-counts-example",
    title: "Skin-repair data: the bin boundary changes the count",
    objective: "Assign synthetic repair-time observations to explicitly defined histogram intervals.",
    context: "Use five invented repair times of 1, 2, 3, 5 and 7 days. These are a counting exercise, not expected clinical healing times. The bins are [0,3), [3,6) and [6,9): include each left endpoint and exclude each right endpoint. Change the observation of 5 days to 6 days, leaving the other observations fixed. The total must still be five.",
    visual: { kind: "bars", labels: ["[0,3) days", "[3,6) days", "[6,9) days"], baseline: [2,2,1], changed: [2,1,2], units: "observations", change: "Replace 5 days with 6 days", conclusion: "The changed observation moves into the last bin. Neither the total sample size nor the first-bin count changes." },
    checks: [
      ["After replacing 5 with 6, how many observations belong to [3,6)?", "1", "Only 3 remains in this interval; 6 belongs to the next bin.", "2 because both 3 and 6 are included", "The right endpoint 6 is explicitly excluded.", "0 because the left endpoint 3 is excluded", "The left endpoint 3 is explicitly included."],
      ["What is a useful bookkeeping check on the histogram?", "All bin counts add to five", "Every observation belongs to exactly one of the defined bins.", "Every bin must contain the same count", "Equal-width intervals need not have equal frequencies.", "The tallest bar gives a patient's expected healing time", "These synthetic counts do not establish a clinical prediction."]
    ],
    reflection: ["Explain why a value exactly at 6 days must not be counted twice.", "The half-open convention assigns 6 to [6,9) and excludes it from [3,6). Consistent boundaries make the bins disjoint while preserving the total count."]
  },
  {
    system: "skeletal", lesson: "paired-differences-marginals-covariance",
    title: "Knee-angle measurements: preserve the pairs",
    objective: "Calculate within-person changes and distinguish paired from unpaired uncertainty.",
    context: "Three synthetic participants have knee-angle measurements of 90, 100 and 110 degrees before a task and 95, 105 and 115 degrees afterwards. Each before value is paired with the after value from the same participant. This tiny invented dataset illustrates bookkeeping, not a rehabilitation effect or treatment recommendation. A paired analysis needs the differences or the pairing information, not only the two marginal spreads.",
    visual: { kind: "bars", labels: ["Participant A", "Participant B", "Participant C"], baseline: [90,100,110], changed: [95,105,115], units: "degrees", change: "Show the after-task measurements", conclusion: "Every paired difference is +5 degrees. Marginal variation between people is not the spread of these within-person changes." },
    checks: [
      ["What is the mean of the three paired changes?", "5 degrees", "The changes are 5, 5 and 5 degrees.", "15 degrees", "Fifteen is the sum of the changes, not their mean.", "105 degrees", "That is the after-task mean, not the mean change."],
      ["Why retain participant identities?", "They determine the within-person differences and their variability", "Pairing is necessary for the paired uncertainty calculation.", "They make all observations independent of one another automatically", "Repeated measurements on the same person are paired rather than automatically independent.", "They prove the task caused a clinical improvement", "This synthetic before/after example does not establish a causal clinical effect."]
    ],
    reflection: ["Explain how the same before and after lists can produce different uncertainty if the pairing changes.", "The average difference is constrained by the two means, but the variance of the differences depends on which before and after values are paired and their covariance. Marginal lists alone do not determine that variance."]
  },
  {
    system: "muscular", lesson: "experimental-unit-cell-reading-hierarchy",
    title: "Muscle-cell assays: cells are not independent treatment replicates",
    objective: "Identify the experimental unit when treatment is assigned to culture dishes.",
    context: "A synthetic muscle-cell experiment assigns treatment independently to six dishes. Twenty cells are measured in each dish, giving 120 cell measurements. Doubling the cells measured per dish improves sampling within dishes but does not double the number of independently assigned dishes. Keep the assignment unit, sampled cell and technical reading separate when describing replication.",
    visual: { kind: "comparison", labels: ["Independent dishes", "Cells per dish", "Cell measurements"], baseline: ["6", "20", "120"], changed: ["6", "40", "240"], change: "Measure twice as many cells in each existing dish", conclusion: "The number of treatment-assignment units remains six. More within-dish measurements do not create twelve independent dishes." },
    checks: [
      ["What is the treatment-assignment unit in this experiment?", "The dish", "Treatment is independently assigned at dish level.", "Every individual cell automatically", "Cells within a treated dish share its assignment and environment.", "Every image pixel", "Pixels are not independently treated biological units."],
      ["After measuring 40 cells per dish, how many independent assignment units exist?", "6", "The original six dishes remain the independent assignments.", "240", "That is the number of sampled cell measurements.", "12", "Increasing sampling within the same dishes does not create new dishes."]
    ],
    reflection: ["Propose a change that actually increases independent replication.", "Prepare additional independently assigned dishes under the stated design. Report dish-level replication separately from the number of cells and repeated technical readings within each dish."]
  },
  {
    system: "nervous", lesson: "mean-median-extreme-value-comparison",
    title: "Reaction-time data: an extreme value moves the mean",
    objective: "Compare the mean and median after a controlled change to one synthetic observation.",
    context: "The invented reaction times are 100, 110, 120, 130 and 140 ms. Replace the final value with 540 ms. The example isolates the effect of one extreme observation; it does not define normal reaction times or diagnose a nervous-system condition. Both the centre and the spread of a dataset need interpretation.",
    visual: { kind: "bars", labels: ["Mean", "Median"], baseline: [120,120], changed: [200,120], units: "ms", change: "Replace 140 ms with 540 ms", conclusion: "The mean rises by 80 ms while the ordered middle observation remains 120 ms." },
    checks: [
      ["What is the new mean?", "200 ms", "The new total is 1000 ms across five observations.", "120 ms", "That is the unchanged median, not the new mean.", "540 ms", "That is the largest observation, not an average."],
      ["Why does the median remain 120 ms?", "The middle observation in the ordered five values is unchanged", "The median depends on the ordered middle position.", "The extreme value must be a measurement error", "Its origin is not established by being extreme.", "The spread must also be unchanged", "An unchanged median does not imply an unchanged distribution."]
    ],
    reflection: ["Explain what should be checked before removing the extreme observation.", "Check the recording process, measurement conditions and prespecified handling rules. An extreme but genuine observation can matter; removing it simply because it changes the mean is not justified."]
  },
  {
    system: "endocrine", lesson: "standard-deviation-standard-error",
    title: "Hormone-assay summaries: variability versus precision",
    objective: "Distinguish SD of observations from SE of a mean under independent sampling.",
    context: "A synthetic assay has an observed SD of 12 arbitrary units. With nine independent participants, the standard error of the mean is 12 divided by the square root of 9, or 4 units. Compare 36 independent participants while holding the SD fixed. The model assumes independence; taking more repeated samples from the same participant does not automatically supply the same information.",
    visual: { kind: "bars", labels: ["SD", "SE of mean"], baseline: [12,4], changed: [12,2], units: "arbitrary assay units", change: "Increase independent participants from 9 to 36", conclusion: "SE halves because sample size quadruples. The assumed between-observation SD stays 12." },
    checks: [
      ["What is SE at n = 36 under the stated assumptions?", "2 units", "12 / √36 = 2.", "12 units", "That is the stated SD, not the SE.", "1/3 unit", "Dividing SD by n rather than √n uses the wrong relationship."],
      ["What does a smaller SE establish here?", "Greater precision of the estimated mean under the model", "SE describes sampling uncertainty in the mean.", "Less biological variation in every individual", "SD was held fixed; SE is not individual biological variability.", "The hormone assay is free of systematic bias", "A precision calculation does not establish absence of bias."]
    ],
    reflection: ["Explain why 36 readings from one person are not automatically equivalent to 36 independent participants.", "Repeated readings can share participant-level effects and temporal dependence. Their correlation and the sampling design must be considered before treating them as independent observations for SE."]
  },
  {
    system: "cardiovascular", lesson: "cohort-case-control-denominators",
    title: "A screening model: prevalence changes what a positive result means",
    objective: "Calculate positive predictive value from explicit synthetic counts.",
    context: "This is an invented test model, not a cardiovascular screening recommendation. Among 1000 people, suppose 100 have the defined condition. Sensitivity is 80% and specificity 90%, giving 80 true positives and 90 false positives. Now use the same sensitivity and specificity where only 10 of 1000 have the condition. There are then 8 true positives and 99 false positives. The denominator for positive predictive value is all positive results.",
    visual: { kind: "bars", labels: ["True positives", "False positives"], baseline: [80,90], changed: [8,99], units: "people in the synthetic 1000-person sample", change: "Change condition prevalence from 10% to 1%", conclusion: "PPV changes from 80/170 (about 47%) to 8/107 (about 7.5%) despite unchanged sensitivity and specificity." },
    checks: [
      ["At 10% prevalence in this model, what is the PPV denominator?", "170 positive results", "It includes 80 true positives plus 90 false positives.", "100 people with the condition", "That is the denominator used for sensitivity.", "900 people without the condition", "That group is used when interpreting specificity."],
      ["Why does PPV fall at lower prevalence here?", "False positives form a larger share of all positive results", "The model supplies 8 true positives and 99 false positives in the second setting.", "Sensitivity must secretly have fallen", "Sensitivity is explicitly held at 80%.", "Every positive result becomes a confirmed diagnosis", "The synthetic model demonstrates why a positive result is not automatically a diagnosis."]
    ],
    reflection: ["Explain the difference between P(positive | condition) and P(condition | positive).", "Sensitivity conditions on having the condition; PPV conditions on having a positive result. They use different denominators and cannot be exchanged without the relevant population information."]
  },
  {
    system: "lymphatic", lesson: "cohort-case-control-denominators",
    title: "Immune-response cohorts: compare risks with their denominators",
    objective: "Calculate a risk ratio without replacing it with an odds ratio or a causal claim.",
    context: "In an invented prospective immune-response cohort, a defined new event occurs in 20 of 100 exposed participants and 40 of 100 unexposed participants during equal follow-up. The exposure is not randomly assigned in this example. Doubling each group and event count preserves the risks. These counts illustrate a statistical design and are not evidence about an actual intervention.",
    visual: { kind: "bars", labels: ["Exposed events", "Unexposed events"], baseline: [20,40], changed: [40,80], units: "events; group sizes change from 100 to 200 each", change: "Double both group sizes with the same proportions", conclusion: "Risks remain 0.20 and 0.40. Their ratio remains 0.5, although the event counts double." },
    checks: [
      ["What is the risk ratio for exposed versus unexposed?", "0.5", "(20/100) / (40/100) = 0.5.", "2", "That reverses the specified comparison.", "20 because 40 minus 20 is 20", "A count difference is not a ratio of risks."],
      ["Does the observed risk ratio alone establish a protective causal effect?", "No; confounding and other design limitations remain", "The example is an observational cohort, not a randomized intervention.", "Yes, because the groups have equal sizes", "Equal group sizes do not remove confounding.", "Yes, because every risk ratio below one proves prevention", "Association and causation are distinct."]
    ],
    reflection: ["State which denominators are needed and why equal follow-up matters.", "Use the at-risk participants in each group and define the observation period. Unequal follow-up can make simple cumulative-risk comparisons misleading unless the design and analysis account for it."]
  },
  {
    system: "respiratory", lesson: "same-center-different-data-spread",
    title: "A respiratory-data model: fit is not causation",
    objective: "Interpret a specified linear model without extending it into a clinical reference rule.",
    context: "For a purely synthetic exercise, heights of 150, 160, 170 and 180 cm are paired with flow values of 300, 320, 340 and 360 L/min. These values lie on the defined line flow = 2 × height. Swap the two middle flow observations while keeping the same marginal values. Pairing changes the apparent relationship, even though the list of flow values is unchanged. This is not a real predicted-flow equation.",
    visual: { kind: "bars", labels: ["150 cm", "160 cm", "170 cm", "180 cm"], baseline: [300,320,340,360], changed: [300,340,320,360], units: "synthetic L/min", change: "Swap the two middle paired flow observations", conclusion: "The original perfect linear pattern is disrupted without changing the marginal flow distribution." },
    checks: [
      ["Under the original defined line only, what value corresponds to 165 cm?", "330 L/min", "2 × 165 = 330 under the supplied teaching equation.", "165 L/min", "That ignores the supplied factor of two.", "A universally normal clinical flow", "The equation is explicitly synthetic and is not a clinical reference."],
      ["What does preserving the paired data allow you to investigate?", "How height and flow vary together in this dataset", "Association depends on the pairs, not just the two marginal lists.", "Whether height alone has been proven to cause the flow values", "A fitted observational relationship does not by itself establish causation.", "Whether all people of a given height have identical flow", "A model fit does not establish identical individual outcomes."]
    ],
    reflection: ["Explain why a useful model requires information about residuals and the population studied.", "A line alone hides variation around predictions and does not define the population where it applies. Residuals, measurement conditions and sampling context are needed before interpreting a real predictive model."]
  },
  {
    system: "digestive", lesson: "cohort-case-control-denominators",
    title: "Digestive-disease case–control sampling: recover the odds ratio",
    objective: "Compute a cross-product odds ratio and identify why population risk is not directly observed.",
    context: "An invented case–control study samples 100 cases and 100 controls. Forty cases and twenty controls have the defined prior exposure; the remaining counts are 60 and 80. Cases and controls were selected by outcome status. The 50% case fraction is therefore a feature of sampling, not the population disease risk. Doubling the sampled controls with the same exposure fraction preserves the odds ratio.",
    visual: { kind: "bars", labels: ["Exposed cases", "Unexposed cases", "Exposed controls", "Unexposed controls"], baseline: [40,60,20,80], changed: [40,60,40,160], units: "sampled people", change: "Double control sampling at the same exposure fraction", conclusion: "The cross-product ratio remains (40 × 80)/(60 × 20) = 8/3, about 2.67." },
    checks: [
      ["What is the odds ratio from the original table?", "About 2.67", "The cross-product ratio is 3200/1200 = 8/3.", "0.5 because half the sample are cases", "The sampled outcome fraction is not the exposure odds ratio.", "20 because exposure counts differ by 20", "A count difference is not the required odds ratio."],
      ["Why not call 100/200 the population risk?", "The investigators fixed case/control sampling by outcome", "Population incidence is not supplied by the sampled case fraction.", "Because case–control data cannot contain exposures", "Exposure information is precisely what this example compares.", "Because every odds ratio is automatically identical to a risk ratio", "The two measures are not generally identical."]
    ],
    reflection: ["Explain which result is unchanged when controls are doubled and which raw quantities change.", "The odds ratio stays unchanged when both control exposure counts are multiplied by the same factor. The number of controls and the sampled case fraction change; neither becomes a population incidence estimate."]
  },
  {
    system: "urinary", lesson: "standard-deviation-standard-error",
    title: "Urinary-assay calibration: precise can still be biased",
    objective: "Separate a constant calibration shift from the spread of repeated measurements.",
    context: "An invented reference material has a target value of 100 assay units. Five readings are 98, 99, 100, 101 and 102. A calibration shift adds 10 to every reading, producing 108 through 112. The spread about the mean stays the same while the mean moves away from the reference. This is a measurement exercise and supplies no diagnostic urinary threshold.",
    visual: { kind: "bars", labels: ["Mean", "Sample SD"], baseline: [100,1.58113883], changed: [110,1.58113883], units: "arbitrary assay units", change: "Add a constant calibration offset of +10", conclusion: "A constant shift changes the mean but not deviations from that mean, so sample SD is unchanged." },
    checks: [
      ["What does adding 10 to every reading do to sample SD?", "It leaves sample SD unchanged", "Each deviation from the shifted mean is the same as before.", "It increases SD by 10", "That confuses a location shift with a change in spread.", "It makes SD zero", "The readings still differ from one another."],
      ["Why is low repeat-to-repeat spread insufficient to prove accuracy?", "The readings may share a systematic calibration error", "Precision and agreement with a reference are different properties.", "A precise assay must have no reference value", "A reference is useful for assessing trueness.", "Every high mean is necessarily a biological disease signal", "This model changes calibration without changing biology."]
    ],
    reflection: ["Describe a check that could detect the shared offset.", "Measure suitable reference material with a known assigned value under the same procedure. Compare its observed mean with the reference while considering uncertainty; repeating an uncalibrated procedure alone can reproduce the same bias."]
  },
  {
    system: "reproductive", lesson: "recessive-conditional-probability",
    title: "A reproductive-lab pipeline: conditional and joint proportions",
    objective: "Distinguish a selected-stage denominator from the denominator of the original sample.",
    context: "In a synthetic laboratory training pipeline, 100 model samples enter stage A, 60 pass A, and 45 of those pass stage B. Stage B is not measured for samples that fail A. The labels represent a statistical selection problem, not real fertility probabilities or embryo outcomes. Keep the selected group and the original sample separate when computing proportions.",
    visual: { kind: "bars", labels: ["Entered", "Passed A", "Passed A and B"], baseline: [100,60,45], changed: [200,120,90], units: "synthetic model samples", change: "Double the sample with the same stage proportions", conclusion: "P(B pass | A pass) is 45/60 = 0.75; the joint A-and-B proportion is 45/100 = 0.45." },
    checks: [
      ["What fraction pass B among those that passed A?", "75%", "The selected-stage denominator is 60, so 45/60 = 0.75.", "45%", "That uses the original sample and gives the joint A-and-B proportion.", "60%", "That is the proportion passing A, not B among A passes."],
      ["Can the data determine how many A failures would pass B if tested?", "No; B outcomes were not measured for A failures", "The missing group prevents that conclusion without further assumptions or measurements.", "Yes; all must fail B", "That is an added assumption, not an observation.", "Yes; B and A must be independent", "Independence is not established by the sampling pipeline."]
    ],
    reflection: ["Explain why conditioning on an earlier stage can change an apparent success rate.", "The conditional result concerns the selected A-pass group, which may differ from the starting sample. A rate within that group cannot be substituted for an unconditional rate without additional information."]
  }
]);
