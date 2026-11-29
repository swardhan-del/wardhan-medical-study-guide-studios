import { defineApplications } from "./types.ts";
export const physiologyApplications = defineApplications("physiology", [
  {
    system: "integumentary", lesson: "energy-balance",
    title: "Skin heat exchange: sweat production is not evaporation",
    objective: "Calculate heat storage under stated fluxes and separate secretion from actual evaporative heat loss.",
    context: "Use a synthetic whole-body heat-balance model with heat production 100 W, dry heat loss 60 W and evaporative loss 40 W. Initial storage is zero. In a more humid comparison, actual evaporative loss falls to 20 W while production and dry loss are held fixed. Sweat production is stated to be unchanged. The example does not supply a clinical temperature prediction or heat-illness advice.",
    visual: { kind: "bars", labels: ["Heat production", "Dry heat loss", "Evaporative loss"], baseline: [100,60,40], changed: [100,60,20], units: "W in the synthetic balance model", change: "Reduce actual evaporative heat loss to 20 W", conclusion: "Heat storage becomes 100 − 60 − 20 = +20 W. Secreted sweat is not automatically evaporated sweat." },
    checks: [
      ["What is the new heat-storage rate?", "+20 W", "Production minus the two supplied losses is 100 − 60 − 20.", "0 W because sweat production is unchanged", "Actual evaporation, not only secretion, enters this supplied heat-loss balance.", "180 W by adding production and all losses", "Losses must be subtracted in the stated storage equation."],
      ["Why can unchanged sweat production coexist with less evaporative loss?", "Environmental conditions can limit how much water evaporates", "The supplied model varies actual evaporation under different humidity.", "Every secreted drop must always evaporate immediately", "Secretion and evaporation are distinct physical events.", "Negative feedback guarantees zero storage under every environment", "Feedback is constrained by the available heat-transfer mechanisms."]
    ],
    reflection: ["Explain what additional information would be needed to convert stored heat into a predicted temperature change.", "A temperature model would need duration, effective heat capacity, distribution and changing feedback/transfer conditions. A single supplied heat-storage rate is not itself a complete temperature prediction."]
  },
  {
    system: "skeletal", lesson: "endocrine-feedback", related: ["cartilage-bone"],
    title: "Bone as a calcium reservoir: flux balance before concentration",
    objective: "Distinguish net calcium transfer from a prediction of plasma concentration.",
    context: "An invented short-interval model has bone-to-extracellular calcium release of 4 units/min and deposition of 4 units/min. Increase release to 6 while holding deposition at 4 and other fluxes fixed. Net outward transfer becomes 2 units/min. This illustrates reservoir bookkeeping; real calcium homeostasis also involves kidney, intestine, hormones and compartment volume. No clinical calcium threshold is assigned.",
    visual: { kind: "bars", labels: ["Release from bone", "Deposition in bone"], baseline: [4,4], changed: [6,4], units: "arbitrary calcium amount units/min", change: "Increase release to 6 while keeping deposition at 4", conclusion: "Net transfer out of bone is +2 units/min in the controlled interval; concentration cannot be calculated without further information." },
    checks: [
      ["What is the net outward transfer after the change?", "2 units/min", "Release minus deposition is 6 − 4.", "10 units/min", "That adds opposing fluxes rather than finding their net.", "6 units/min because deposition does not matter", "Deposition is explicitly part of the balance."],
      ["Why is a plasma concentration not determined by that net flux alone?", "Compartment volume, other fluxes and time also matter", "Amount transfer and concentration are different quantities.", "Because a reservoir can never exchange material", "The model explicitly defines exchange.", "Because every hormone has the same effect on every calcium flux", "The integrated physiology is more specific than that assumption."]
    ],
    reflection: ["Connect reservoir bookkeeping to a feedback explanation without inventing a patient result.", "Describe the measured fluxes and the variable being regulated, then identify the hormonal and organ responses needed in a fuller model. The toy balance alone does not establish an individual's concentration or diagnosis."]
  }
]);
