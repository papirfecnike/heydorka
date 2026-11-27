import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import type { BeforeAfterScreen } from "../data/defaultsScreens";

// Product screens are built at a fixed width and scaled to their pane.
const SCREEN_WIDTH = 760;
// From this container width, before and after sit side by side.
const SIDE_BY_SIDE = 1000;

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
  const [wide, setWide] = useState(false);
  const [paneWidth, setPaneWidth] = useState(0);
  // Unscaled height of the taller screen; both screens get it, so
  // switching never makes the page jump.
  const [screenHeight, setScreenHeight] = useState(0);
  const [audit, setAudit] = useState<{ b: Audit; a: Audit }>();
  const rootRef = useRef<HTMLDivElement>(null);
  const paneRef = useRef<HTMLDivElement>(null);
  const beforeRef = useRef<HTMLDivElement>(null);
  const afterRef = useRef<HTMLDivElement>(null);

  // The style audit reads computed styles, which works even while hidden.
  useEffect(() => {
    const b = beforeRef.current?.firstElementChild;
    const a = afterRef.current?.firstElementChild;
    if (b && a) setAudit({ b: measure(b), a: measure(a) });
  }, []);

  // Unscaled height of both screens. offsetHeight is 0 for hidden
  // screens, so both are shown for the moment of reading.
  const measureHeight = () => {
    const wrappers = [beforeRef.current, afterRef.current];
    if (wrappers.some((w) => !w?.firstElementChild)) return 0;
    const was = wrappers.map((w) => w!.hidden);
    wrappers.forEach((w) => (w!.hidden = false));
    const h = Math.max(
      ...wrappers.map((w) => (w!.firstElementChild as HTMLElement).offsetHeight)
    );
    wrappers.forEach((w, i) => (w!.hidden = was[i]));
    return h;
  };

  // Choose the layout from the available width, and scale screens to it.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const fit = () => {
      // Closed accordions have no width yet; wait until it opens.
      if (!root.clientWidth) return;
      setWide(root.clientWidth >= SIDE_BY_SIDE);
      if (paneRef.current) setPaneWidth(paneRef.current.clientWidth);
      setScreenHeight((h) => h || measureHeight());
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(root);
    if (paneRef.current) ro.observe(paneRef.current);
    return () => ro.disconnect();
  }, [wide]);

  const scale = paneWidth ? paneWidth / SCREEN_WIDTH : 1;
  const stageStyle: CSSProperties = {
    height: screenHeight ? screenHeight * scale : undefined,
  };
  const screenStyle = {
    width: SCREEN_WIDTH,
    transform: `scale(${scale})`,
    "--ba-h": screenHeight ? `${screenHeight}px` : "auto",
  } as CSSProperties;

  const screen = (k: "b" | "a") => (
    <div
      ref={k === "b" ? beforeRef : afterRef}
      className="ba-screen"
      hidden={!wide && view !== k}
      style={screenStyle}
      aria-label={`${example.title}, ${k === "b" ? "before" : "after"}`}
      dangerouslySetInnerHTML={{
        __html: k === "b" ? example.before : example.after,
      }}
    />
  );

  const kpis = audit && (
    <div className="ba-kpis" aria-label="Measured on these screens">
      {(
        [
          ["t", "text styles"],
          ["c", "colors"],
          ["r", "corner radii"],
        ] as const
      ).map(([k, label]) => (
        <div key={k} className="ba-kpi">
          <b>
            {audit.b[k]} <span aria-hidden="true">→</span> {audit.a[k]}
          </b>
          <span>{label}</span>
        </div>
      ))}
    </div>
  );

  return (
    <div className={`ba ${wide ? "ba-wide" : "ba-narrow"}`} ref={rootRef}>
      <div className="ba-head">
        <h4>
          {index + 1} · {example.title}
        </h4>
        {!wide && (
          <div className="ba-seg" role="group" aria-label={`Show ${example.title}`}>
            <button type="button" aria-pressed={view === "b"} onClick={() => setView("b")}>
              Before
            </button>
            <button type="button" aria-pressed={view === "a"} onClick={() => setView("a")}>
              After
            </button>
          </div>
        )}
      </div>

      {wide ? (
        <div className="ba-compare">
          <figure className="ba-pane">
            <figcaption>Before</figcaption>
            <div className="ba-stage" ref={paneRef} style={stageStyle}>
              {screen("b")}
            </div>
          </figure>
          {kpis}
          <figure className="ba-pane">
            <figcaption>After</figcaption>
            <div className="ba-stage" style={stageStyle}>
              {screen("a")}
            </div>
          </figure>
        </div>
      ) : (
        <>
          <div className="ba-stage" ref={paneRef} style={stageStyle}>
            {screen("b")}
            {screen("a")}
          </div>
          {kpis}
        </>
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
