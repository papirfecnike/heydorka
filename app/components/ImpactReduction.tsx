// Impact visual for "Defaults over decisions": every value used on the four
// before screens, next to the framework default that replaces them.
// Before values are taken from the screens in data/defaultsScreens.ts.

import type { ReactNode } from "react";

const BEFORE_TEXT: [number, number][] = [
  [40, 900], [34, 800], [30, 700], [28, 700], [24, 700], [22, 800], [20, 900],
  [20, 700], [18, 800], [18, 600], [17, 700], [16, 700], [15, 700], [14, 700],
  [14, 600], [14, 400], [13, 800], [13, 700], [13, 600], [13, 500], [13, 400],
  [12, 700], [12, 600], [12, 500], [12, 400], [11, 800], [11, 700],
];
const AFTER_TEXT: { role: string; size: number; weight: number }[] = [
  { role: "Hero", size: 40, weight: 600 },
  { role: "Title", size: 20, weight: 600 },
  { role: "Body", size: 16, weight: 400 },
  { role: "Meta", size: 14, weight: 400 },
];

const BEFORE_COLORS = [
  "#eceef1", "#ffffff", "#2563eb", "#2f3133", "#d0d3d8", "#595b5e", "#378add",
  "#000000", "#e3e5e8", "#1f2122", "#184ec6", "#b5d4f4", "#185fa5", "#f3f4f6",
  "#c9ccd1", "#e8f0fe", "#d6d9dd", "#f8f9fa", "#065f46", "#d1fae5", "#fafafa",
  "#92400e", "#fef3c7", "#dc2626", "#3730a3", "#e0e7ff", "#5b21b6", "#ede9fe",
  "#888888", "#16a34a",
];
const AFTER_COLORS: { group: string; colors: string[] }[] = [
  { group: "Action", colors: ["#2457c5"] },
  { group: "Text", colors: ["#1f2328", "#5b616a"] },
  { group: "OK", colors: ["#1d7a4a", "#e4f3ea"] },
  { group: "Warning", colors: ["#9a5b00", "#fbf0dc"] },
  { group: "Error", colors: ["#b3261e", "#fbe6e4"] },
  { group: "Info", colors: ["#2457c5", "#e6edfb"] },
];

const BEFORE_RADII = [4, 6, 8, 10, 12, 14, 16, 18];
const AFTER_RADII: { role: string; r: number }[] = [
  { role: "Container", r: 12 },
  { role: "Inside", r: 8 },
];

// Specimens are shown at 60% so 27 of them fit the column.
const SPECIMEN = 0.6;

function Row({
  before,
  after,
  title,
  label,
  children,
}: {
  before: number;
  after: number;
  title: string;
  label: string;
  children: [ReactNode, ReactNode];
}) {
  return (
    <div className="ir-row">
      <div className="ir-row-head">
        <span className="ir-count">
          {before} <span aria-hidden="true">→</span> {after}
        </span>
        <span className="ir-title">{title}</span>
        <span className="ir-label">{label}</span>
      </div>
      <div className="ir-lanes">
        <div className="ir-lane ir-before">
          <span className="ir-lane-name">Before</span>
          <div className="ir-items">{children[0]}</div>
        </div>
        <div className="ir-lane ir-after">
          <span className="ir-lane-name">After</span>
          <div className="ir-items">{children[1]}</div>
        </div>
      </div>
    </div>
  );
}

function ImpactReduction() {
  return (
    <div className="ir">
      <Row
        before={BEFORE_TEXT.length}
        after={AFTER_TEXT.length}
        title="Text styles"
        label="become four text roles"
      >
        {BEFORE_TEXT.map(([size, weight]) => (
          <span
            key={`${size}-${weight}`}
            className="ir-type"
            title={`${size} px, weight ${weight}`}
            style={{ fontSize: size * SPECIMEN, fontWeight: weight }}
          >
            Aa
          </span>
        ))}
        {AFTER_TEXT.map((t) => (
          <span key={t.role} className="ir-type ir-type-role" title={`${t.size} px, weight ${t.weight}`}>
            <span style={{ fontSize: t.size * SPECIMEN, fontWeight: t.weight }}>Aa</span>
            <small>{t.role}</small>
          </span>
        ))}
      </Row>

      <Row
        before={BEFORE_COLORS.length}
        after={AFTER_COLORS.reduce((n, g) => n + g.colors.length, 0)}
        title="Colors"
        label="become one action color, two text grays and four statuses with tints"
      >
        {BEFORE_COLORS.map((c) => (
          <span key={c} className="ir-swatch" title={c} style={{ background: c }} />
        ))}
        {AFTER_COLORS.map((g) => (
          <span key={g.group} className="ir-swatch-group">
            <span className="ir-swatch-pair">
              {g.colors.map((c) => (
                <span key={c} className="ir-swatch" title={c} style={{ background: c }} />
              ))}
            </span>
            <small>{g.group}</small>
          </span>
        ))}
      </Row>

      <Row
        before={BEFORE_RADII.length}
        after={AFTER_RADII.length}
        title="Corner radii"
        label="become one for containers and one for elements inside them"
      >
        {BEFORE_RADII.map((r) => (
          <span key={r} className="ir-radius" title={`${r} px`} style={{ borderRadius: r }} />
        ))}
        {AFTER_RADII.map((a) => (
          <span key={a.role} className="ir-radius-role">
            <span className="ir-radius" title={`${a.r} px`} style={{ borderRadius: a.r }} />
            <small>{a.role}</small>
          </span>
        ))}
      </Row>
    </div>
  );
}

export default ImpactReduction;
