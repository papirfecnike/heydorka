// Impact visual for "Defaults over decisions": every value used on the four
// before screens, next to the framework default that replaces them.
// Before values are taken from the screens in data/defaultsScreens.ts.

import type { ReactNode } from "react";

const BEFORE_TEXT: [number, number][] = [
  [40, 900], [34, 800], [30, 700], [28, 700], [24, 700], [20, 700], [18, 600],
  [16, 700], [15, 800], [14, 700], [14, 400], [13, 900], [13, 800], [13, 700],
  [13, 600], [13, 500], [13, 400], [12, 800], [12, 700], [12, 600], [12, 500],
  [12, 400], [11, 800], [11, 700], [11, 600], [11, 500], [10, 700], [10, 400],
];
const AFTER_TEXT: { role: string; size: number; weight: number; caps?: boolean }[] = [
  { role: "Display", size: 56, weight: 600 },
  { role: "Hero", size: 40, weight: 600 },
  { role: "Headline", size: 24, weight: 600 },
  { role: "Title", size: 20, weight: 600 },
  { role: "Body", size: 16, weight: 400 },
  { role: "Meta", size: 14, weight: 400 },
  { role: "Label", size: 12, weight: 400, caps: true },
];

const BEFORE_COLORS = [
  "#e4e6ea", "#ffffff", "#2563eb", "#92400e", "#fef3c7", "#16a34a", "#2f3133",
  "#d0d3d8", "#595b5e", "#378add", "#dc2626", "#888888", "#c9ccd1", "#000000",
  "#e3e5e8", "#1f2122", "#185fa5", "#b5d4f4", "#184ec6", "#f3f4f6", "#e8f0fe",
  "#d6d9dd", "#f8f9fa", "#065f46", "#d1fae5", "#fafafa", "#3730a3", "#e0e7ff",
  "#5b21b6", "#ede9fe", "#eceef1",
];
// Interface colors: each status comes as a duo, the color and its tint.
// Info shares the action color, so the count below is of unique values.
const AFTER_COLORS: { group: string; colors: string[] }[] = [
  { group: "Action", colors: ["#2457c5"] },
  { group: "Text", colors: ["#1f2328", "#5b616a"] },
  { group: "OK", colors: ["#1d7a4a", "#e4f3ea"] },
  { group: "Warning", colors: ["#9a5b00", "#fbf0dc"] },
  { group: "Error", colors: ["#b3261e", "#fbe6e4"] },
  { group: "Info", colors: ["#2457c5", "#e6edfb"] },
  { group: "Neutral", colors: ["#5b616a", "#f1f2f4"] },
];
const AFTER_COLOR_COUNT = new Set(AFTER_COLORS.flatMap((g) => g.colors)).size;
// Charts and graphs: distinct, friendly hues that never mean a status.
const DATAVIZ = ["#7c5cff", "#0ea5a4", "#f59e0b", "#ec4899", "#3b82f6", "#84cc16"];

const BEFORE_RADII = [2, 3, 4, 6, 8, 10, 12, 14, 16, 18];
const OUTER_RADIUS = 16;
const RADIUS_STEP = 8;

// Specimens are shown at 60% so all of them fit the column.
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
          {children[1]}
        </div>
      </div>
    </div>
  );
}

function ImpactReduction() {
  const inner = OUTER_RADIUS - RADIUS_STEP;
  return (
    <div className="ir">
      <Row
        before={BEFORE_TEXT.length}
        after={AFTER_TEXT.length}
        title="Text styles"
        label="become seven text roles, shared by the operator and desk profiles"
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
        <div className="ir-items">
          {AFTER_TEXT.map((t) => (
            <span key={t.role} className="ir-type ir-type-role" title={`${t.size} px, weight ${t.weight}`}>
              <span
                style={{
                  fontSize: t.size * SPECIMEN,
                  fontWeight: t.weight,
                  textTransform: t.caps ? "uppercase" : undefined,
                }}
              >
                Aa
              </span>
              <small>{t.role}</small>
            </span>
          ))}
        </div>
      </Row>

      <Row
        before={BEFORE_COLORS.length}
        after={AFTER_COLOR_COUNT}
        title="Colors"
        label="become one action color, two text grays and five color duos for status"
      >
        {BEFORE_COLORS.map((c) => (
          <span key={c} className="ir-swatch" title={c} style={{ background: c }} />
        ))}
        <>
          <div className="ir-items">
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
          </div>
          <div className="ir-sub">
            <span className="ir-sub-name">Plus, for charts and graphs</span>
            <div className="ir-items">
              {DATAVIZ.map((c) => (
                <span key={c} className="ir-swatch" title={c} style={{ background: c }} />
              ))}
            </div>
            <small>
              A data visualization palette for the product's decision-making
              views. These hues never mean a status, so red stays a problem.
            </small>
          </div>
        </>
      </Row>

      <Row
        before={BEFORE_RADII.length}
        after={2}
        title="Corner radii"
        label="become one for containers and one for elements inside them"
      >
        {BEFORE_RADII.map((r) => (
          <span key={r} className="ir-radius" title={`${r} px`} style={{ borderRadius: r }} />
        ))}
        <div className="ir-nest-wrap">
          <div
            className="ir-nest"
            style={{ borderRadius: OUTER_RADIUS, padding: RADIUS_STEP }}
            title={`Container: ${OUTER_RADIUS} px`}
          >
            <div className="ir-nest-inner" style={{ borderRadius: inner }} title={`Inside: ${inner} px`}>
              {inner} px
            </div>
            <span className="ir-nest-outer-label">{OUTER_RADIUS} px</span>
          </div>
          <small>
            The −{RADIUS_STEP} px rule: an element inside another gets a
            corner radius {RADIUS_STEP} px smaller ({OUTER_RADIUS} − {RADIUS_STEP} ={" "}
            {inner}), so nested corners stay parallel and the layout feels
            balanced.
          </small>
        </div>
      </Row>
    </div>
  );
}

export default ImpactReduction;
