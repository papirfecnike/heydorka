import { useEffect, useRef, useState } from "react";
import type { BeforeAfterScreen } from "../data/defaultsScreens";

const SCREEN_WIDTH = 760;

type Audit = { t: number; r: number; c: number };

// Counts distinct text styles, corner radii and colors on a screen —
// the same method as the audit script described in the case study.
function measure(screen: Element): Audit {
  const styles = new Set<string>();
  const radii = new Set<number>();
  const colors = new Set<string>();
  screen.querySelectorAll("*").forEach((el) => {
    const cs = getComputedStyle(el);
    const hasText = Array.from(el.childNodes).some(
      (n) => n.nodeType === 3 && n.textContent?.trim()
    );
    if (hasText) {
      styles.add(cs.fontSize + "|" + cs.fontWeight);
      colors.add(cs.color);
    }
    const r = cs.borderTopLeftRadius;
    if (r && r !== "0px" && !r.includes("%") && parseFloat(r) < 100)
      radii.add(Math.round(parseFloat(r)));
    const bg = cs.backgroundColor;
    if (bg && bg !== "transparent" && !/,\s*0\)$/.test(bg)) colors.add(bg);
    if (parseFloat(cs.borderTopWidth) > 0) colors.add(cs.borderTopColor);
    if (parseFloat(cs.borderBottomWidth) > 0) colors.add(cs.borderBottomColor);
  });
  return { t: styles.size, r: radii.size, c: colors.size };
}

function BeforeAfter({
  example,
  index,
}: {
  example: BeforeAfterScreen;
  index: number;
}) {
  const [view, setView] = useState<"b" | "a">("b");
  const [scale, setScale] = useState(1);
  const [height, setHeight] = useState<number>();
  const [audit, setAudit] = useState<{ b: Audit; a: Audit }>();
  const stageRef = useRef<HTMLDivElement>(null);
  const beforeRef = useRef<HTMLDivElement>(null);
  const afterRef = useRef<HTMLDivElement>(null);

  // Fit the fixed-width product screen into the column.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const fit = () => {
      // Closed accordions have no width yet; wait until it opens.
      if (!stage.clientWidth) return;
      const k = Math.min(1, stage.clientWidth / SCREEN_WIDTH);
      const visible = (view === "b" ? beforeRef : afterRef).current;
      setScale(k);
      if (visible) setHeight(visible.offsetHeight * k);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(stage);
    return () => ro.disconnect();
  }, [view]);

  useEffect(() => {
    const b = beforeRef.current?.firstElementChild;
    const a = afterRef.current?.firstElementChild;
    if (b && a) setAudit({ b: measure(b), a: measure(a) });
  }, []);

  return (
    <div className="ba">
      <div className="ba-head">
        <h4>
          {index + 1} · {example.title}
        </h4>
        <div className="ba-seg" role="group" aria-label={`Show ${example.title}`}>
          <button type="button" aria-pressed={view === "b"} onClick={() => setView("b")}>
            Before
          </button>
          <button type="button" aria-pressed={view === "a"} onClick={() => setView("a")}>
            After
          </button>
        </div>
      </div>

      <div className="ba-stage" ref={stageRef} style={{ height }}>
        {(["b", "a"] as const).map((k) => (
          <div
            key={k}
            ref={k === "b" ? beforeRef : afterRef}
            className="ba-screen"
            hidden={view !== k}
            style={{
              width: SCREEN_WIDTH,
              transform: `scale(${scale})`,
              left: `calc((100% - ${SCREEN_WIDTH * scale}px) / 2)`,
            }}
            aria-label={`${example.title}, ${k === "b" ? "before" : "after"}`}
            dangerouslySetInnerHTML={{
              __html: k === "b" ? example.before : example.after,
            }}
          />
        ))}
      </div>

      {audit && (
        <div className="ba-audit">
          <div>
            <b>
              {audit.b.t} <s>→</s> {audit.a.t}
            </b>
            text styles
          </div>
          <div>
            <b>
              {audit.b.r} <s>→</s> {audit.a.r}
            </b>
            corner radii
          </div>
          <div>
            <b>
              {audit.b.c} <s>→</s> {audit.a.c}
            </b>
            colors
          </div>
        </div>
      )}

      <ul className="ba-fixes">
        <li>
          <strong>Problem:</strong> {example.problem}
        </li>
        <li>
          <strong>Change:</strong> {example.change}
        </li>
        <li>
          <strong>Expect:</strong> {example.expect}
        </li>
      </ul>
    </div>
  );
}

export default BeforeAfter;
