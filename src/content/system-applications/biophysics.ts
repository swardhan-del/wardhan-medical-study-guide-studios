import { defineApplications } from "./types.ts";
export const biophysicsApplications = defineApplications("biophysics", [
  {
    system: "endocrine", lesson: "biophysics-molecular-interactions",
    title: "Hormone binding: occupancy and downstream response",
    objective: "Use a specified one-site binding model without equating occupancy with every cellular response.",
    context: "A synthetic non-cooperative equilibrium model has occupancy fraction L/(Kd+L), with free ligand L and dissociation constant Kd expressed in the same concentration units. Set Kd = 2. At L = 2, half the sites are occupied; at L = 6, three quarters are occupied. The model assumes one site class and equilibrium. A downstream response can involve amplification and is not automatically numerically identical to occupancy.",
    visual: { kind: "bars", labels: ["Occupied sites out of 100 model sites"], baseline: [50], changed: [75], units: "expected occupied-site count", change: "Increase free ligand from 2 to 6 at Kd = 2", conclusion: "Occupancy rises from 2/(2+2) to 6/(2+6), not in direct proportion to ligand concentration." },
    checks: [
      ["What is occupancy at L = Kd in the supplied model?", "One half", "L/(Kd+L) becomes Kd/(2Kd).", "All sites", "Finite equal ligand and Kd do not give complete saturation.", "Zero because ligand equals the constant", "Equality does not mean absence of binding."],
      ["Does 75% occupancy necessarily mean 75% of maximal downstream secretion?", "No; the response relationship needs its own model or measurement", "Occupancy and downstream output need not be identical.", "Yes under every receptor-signalling mechanism", "Amplification and other response mechanisms can change the relation.", "It establishes a clinical hormone dose", "This is a synthetic binding model, not a dosing rule."]
    ],
    reflection: ["State assumptions that should accompany a binding-curve interpretation.", "Specify free ligand, equilibrium, site classes and cooperativity assumptions. Separate the binding measurement from the downstream functional endpoint and do not treat Kd as a universal response EC50."]
  },
  {
    system: "lymphatic", lesson: "lymph-and-fluid-exchange",
    title: "Interstitial fluid: filtration and lymphatic return",
    objective: "Calculate storage from two controlled fluid fluxes without assuming universal venous-end reabsorption.",
    context: "A synthetic tissue compartment receives 2 mL/min by filtration and returns 2 mL/min through the specified lymphatic route. Its initial net storage rate is zero. Reduce lymphatic return to 1 mL/min while holding filtration fixed over a ten-minute interval. The model deliberately isolates two fluxes; real pressures, permeability and lymph flow can change with volume. Do not insert an unstated rule that all filtered fluid must be reabsorbed at a venous capillary end.",
    visual: { kind: "bars", labels: ["Filtration in", "Lymphatic return out"], baseline: [2,2], changed: [2,1], units: "mL/min in the synthetic tissue model", change: "Reduce lymphatic return from 2 to 1 mL/min", conclusion: "The compartment stores 1 mL/min under the fixed-rate assumptions." },
    checks: [
      ["How much additional fluid is stored in ten minutes at the supplied fixed rates?", "10 mL", "(2 − 1) mL/min × 10 min = 10 mL.", "20 mL because filtration is 2 mL/min", "That ignores the remaining outflow.", "0 mL because every filtered drop must immediately return through a vein", "That adds an unsupported universal reabsorption assumption."],
      ["Why bound the calculation to a stated controlled interval?", "The fluxes can change as real compartment conditions change", "A fixed-rate toy calculation is not a complete dynamic tissue model.", "Because volume can never influence pressure or flow", "That denies the reason the interval and assumptions matter.", "Because the result diagnoses the severity of a real person's swelling", "No patient measurements or diagnostic model are supplied."]
    ],
    reflection: ["Explain the difference between a conserved-volume balance and a full Starling/lymphatic model.", "A balance adds specified inflows and outflows. A fuller model must explain how pressures, barriers and lymphatic mechanisms determine those fluxes and how they change as the compartment changes."]
  },
  {
    system: "digestive", lesson: "biophysics-diffusion-osmosis",
    title: "An intestinal-interface model: area and thickness can offset",
    objective: "Compare passive diffusive flux when area and path length change together.",
    context: "For a defined passively diffusing solute, use J = D A ΔC / d. Hold DΔC at one compatible model unit. The reference interface has A = 2 and d = 1, giving J = 2. In the comparison A = 4 and d = 2, so J remains 2. This simplified interface calculation does not represent every nutrient transporter or include blood-flow limitation, metabolism or unstated active transport.",
    visual: { kind: "bars", labels: ["Total passive flux J"], baseline: [2], changed: [2], units: "compatible synthetic flux units", change: "Double both area and diffusion-path length", conclusion: "The area/path-length ratio stays unchanged, so the supplied passive model predicts the same total flux." },
    checks: [
      ["What is J in the changed condition under the supplied units?", "2", "1 × 4 / 2 = 2.", "4 because only area matters", "The path length also doubles.", "1/2 because thickness is the only variable", "The area change must also be included."],
      ["Which situation is outside the stated simple passive model?", "A saturable active carrier dominating the measured transport", "The supplied equation does not include that carrier mechanism.", "A fixed concentration difference explicitly included in ΔC", "That is a stated input of the model.", "The given controlled area change", "Area is explicitly part of the equation."]
    ],
    reflection: ["Explain why 'larger surface means more absorption' requires controlled assumptions.", "A larger area can increase passive flux when other factors are fixed. Path length, driving differences, permeability and transport mechanisms can also change, so the actual comparison must include them."]
  },
  {
    system: "urinary", lesson: "biophysics-diffusion-osmosis",
    title: "A tubular-membrane model: effective osmoles and water",
    objective: "Predict ideal osmotic-pressure scaling while naming membrane permeability assumptions.",
    context: "Use two model compartments separated by a water-permeable membrane. The chosen uncharged solute is impermeant over the observation interval and ideal behaviour is assumed. Its osmotic pressure contribution follows π = C R T. At fixed temperature, doubling concentration from 0.10 to 0.20 mol/L doubles that contribution. This is not a complete nephron model: real solute permeability, hydrostatic pressures and transport must also be considered.",
    visual: { kind: "bars", labels: ["Relative ideal osmotic-pressure contribution"], baseline: [1], changed: [2], units: "relative units at fixed T for the specified impermeant solute", change: "Double concentration from 0.10 to 0.20 mol/L", conclusion: "The ideal contribution doubles only under the supplied concentration, temperature and permeability assumptions." },
    checks: [
      ["At fixed T under the stated ideal model, what is the pressure-contribution ratio after doubling C?", "2", "π is proportional to C when R and T are fixed.", "4 because concentration is squared", "No square appears in the supplied equation.", "1 because only the name of the solute matters", "Its concentration is explicitly an input."],
      ["Why specify that the solute is impermeant over the interval?", "Membrane permeability affects whether a maintained effective osmotic difference exists", "A freely equilibrating solute is not interchangeable with the defined impermeant one.", "Every urinary solute is always impermeant across every membrane", "Permeability depends on the solute, membrane and conditions.", "It proves hydrostatic pressure is irrelevant in every kidney", "The toy model's omissions are not universal physiological claims."]
    ],
    reflection: ["Explain why total solute concentration and effective osmotic behaviour cannot always be exchanged.", "The membrane and timescale determine which solutes maintain an effective difference. A concentration total without permeability information is insufficient for every prediction about water movement."]
  },
  {
    system: "reproductive", lesson: "biophysics-ultrasound",
    title: "An ultrasound teaching model: divide the echo path by two",
    objective: "Convert round-trip echo time to model reflector depth with stated propagation speed.",
    context: "A synthetic probe–reflector model in a reproductive-region imaging context uses a propagation speed of 1500 m/s. An echo returns after 80 microseconds. The wave travels to the reflector and back, so depth is cΔt/2 = 0.060 m, or 6 cm. Doubling the time to 160 microseconds gives 12 cm under the same speed assumption. This is a ranging exercise, not a fetal measurement, diagnostic image or safety recommendation.",
    visual: { kind: "bars", labels: ["Model reflector depth"], baseline: [6], changed: [12], units: "cm at the assumed speed 1500 m/s", change: "Double round-trip time from 80 to 160 microseconds", conclusion: "Round-trip path and one-way depth differ by a factor of two." },
    checks: [
      ["What depth corresponds to the 80-microsecond echo under the supplied model?", "6 cm", "1500 × 80 × 10⁻⁶ / 2 = 0.060 m.", "12 cm", "That is the full round-trip path length at 80 microseconds.", "0.06 cm", "That confuses metres with centimetres."],
      ["If the assumed propagation speed were 1540 rather than 1500 m/s at the same time, what would happen to computed depth?", "It would increase in direct proportion to the assumed speed", "Depth is cΔt/2 when time is fixed.", "It would necessarily decrease because time is unchanged", "Speed is still an input of the depth calculation.", "The echo would identify the reflector's cell type", "Ranging alone does not establish biological identity."]
    ],
    reflection: ["Explain which assumptions and unit conversions belong beside an echo-depth calculation.", "State the round-trip timing, propagation speed, geometry and units. Convert microseconds to seconds and metres to the chosen display unit; do not infer tissue identity or a clinical outcome from this arithmetic alone."]
  }
]);
