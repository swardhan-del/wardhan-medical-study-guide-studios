import { StudyVisual, VisualViewport } from './study-visual';

/** Original conceptual SVGs, never microscopy or patient measurements. */
export function ImmunologyPilotDiagram({lessonId}:{lessonId:string}) {
  if (!['flow-cytometry-gating-denominators','immunoassay-design-and-controls'].includes(lessonId)) return null;
  const flow = lessonId === 'flow-cytometry-gating-denominators';
  const title = flow ? 'Flow-cytometry gates preserve the denominator' : 'Sandwich antigen assay: trace capture, target and reporter';
  return <StudyVisual title={title}
    alt={flow ? 'One thousand instrument events are reduced to a selected lymphocyte gate of 300. Within that gate 120 are M-positive and 180 M-negative. The positive fraction is 120 divided by 300, or 40%, not 40% of all events.' : 'An immobilised capture antibody binds the target antigen. A detection antibody binds another accessible site on that antigen and carries a reporter. Unbound reporter is removed by washing; controls and calibration constrain the signal interpretation.'}
    caption={flow ? 'Synthetic counts in an original gate schematic. Box size is not proportional to cell count. The branching stage defines the denominator.' : 'Original conceptual layout of a compatible sandwich assay, not a molecular-scale structure. The two antibodies must recognise accessible target sites; signal alone does not establish infection or biological function.'}
    observe={flow ? 'If only the selected-gate count changes, which denominator must be recalculated?' : 'Predict what a positive blank would do to confidence in the target-associated signal.'}
    credit="Original AI-assisted SVG, Wardhan Medical Study Guide Studios, 2026. Not to scale. Independent scientific and human accessibility review pending."
    sources={[{title:flow ? 'OpenStax Microbiology §20.5: flow cytometry' : 'OpenStax Microbiology §20.4: enzyme immunoassays',url:flow ? 'https://openstax.org/books/microbiology/pages/20-5-fluorescent-antibody-techniques' : 'https://openstax.org/books/microbiology/pages/20-4-eias-and-elisas'}]}>
    <VisualViewport label={title} minWidth={640}>
    <svg viewBox="0 0 640 330" width="640" height="330" style={{width:'100%',height:'auto',maxWidth:800}} role="img" aria-label={title}>
      <rect x="1" y="1" width="638" height="328" rx="12" fill="#f4f7fb" stroke="#35455e" />
      {flow ? <g fontFamily="system-ui" fontSize="18" fill="#142a43" textAnchor="middle">
        <rect x="190" y="20" width="260" height="55" rx="8" fill="#e2e8f0" stroke="#35455e"/><text x="320" y="54">1,000 instrument events</text>
        <path d="M320 75 V108 M312 98 L320 108 L328 98" fill="none" stroke="#35455e" strokeWidth="3"/>
        <rect x="175" y="112" width="290" height="60" rx="8" fill="#d4f0e2" stroke="#155b3a"/><text x="320" y="137">Selected lymphocyte gate</text><text x="320" y="160">n = 300</text>
        <path d="M320 172 V190 H160 V210 M320 190 H480 V210" fill="none" stroke="#35455e" strokeWidth="3"/>
        <rect x="45" y="214" width="230" height="60" rx="8" fill="#dbeafe" stroke="#154b80"/><text x="160" y="240">M-positive: 120</text><text x="160" y="262">120 / 300 = 40%</text>
        <rect x="365" y="214" width="230" height="60" rx="8" fill="#e7e5ef" stroke="#503a70" strokeDasharray="5 3"/><text x="480" y="240">M-negative: 180</text><text x="480" y="262">180 / 300 = 60%</text>
        <text x="320" y="308">Every percentage names its selected population.</text>
      </g> : <g fontFamily="system-ui" fontSize="18" fill="#142a43">
        <path d="M90 270 H550" stroke="#35455e" strokeWidth="8"/><text x="95" y="300">Immobilised surface</text>
        <path d="M260 268 V205 L220 170 M260 205 L300 170" fill="none" stroke="#155b3a" strokeWidth="9"/><text x="40" y="220">Capture antibody</text><path d="M190 215 H240" stroke="#155b3a" strokeWidth="2"/>
        <path d="M285 145 L310 125 L335 145 L310 165 Z" fill="#e8b34f" stroke="#6e420e" strokeWidth="3"/><text x="370" y="150">Target antigen</text><path d="M340 145 H363" stroke="#6e420e" strokeWidth="2"/>
        <path d="M325 60 V100 L295 123 M325 100 L355 123" fill="none" stroke="#154b80" strokeWidth="8"/>
        <circle cx="325" cy="42" r="17" fill="#725393" stroke="#42265e" strokeWidth="3"/><text x="370" y="48">Reporter</text><path d="M345 42 H363" stroke="#42265e" strokeWidth="2"/>
        <text x="38" y="90">Detection antibody</text><path d="M222 85 H310" stroke="#154b80" strokeWidth="2"/>
      </g>}
    </svg>
    </VisualViewport>
  </StudyVisual>;
}
