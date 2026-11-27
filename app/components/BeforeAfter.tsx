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

  // Reads both screens: the style audit and their natural, unscaled
  // height. offsetHeight is 0 for hidden screens and the shared
  // min-height would hide the real height, so both are lifted for the
  // moment of reading.
  //
  // This runs on every fit, not once on mount: after navigating from
  // another page the stylesheet can arrive after the first render, and
  // measuring then counted unstyled screens (no radii, wrong sizes).
  const measureScreens = () => {
    const wrappers = [beforeRef.current, afterRef.current];
    if (wrappers.some((w) => !w?.firstElementChild)) return;
    const screens = wrappers.map((w) => w!.firstElementChild as HTMLElement);
    const was = wrappers.map((w) => w!.hidden);
    wrappers.forEach((w) => (w!.hidden = false));
    screens.forEach((el) => (el.style.minHeight = "0px"));
    const h = Math.max(...screens.map((el) => el.offsetHeight));
    const next = { b: measure(screens[0]), a: measure(screens[1]) };
    screens.forEach((el) => (el.style.minHeight = ""));
    wrappers.forEach((w, i) => (w!.hidden = was[i]));
    if (h) setScreenHeight(h);
    setAudit((prev) =>
      prev && JSON.stringify(prev) === JSON.stringify(next) ? prev : next
    );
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
      measureScreens();
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(root);
    if (paneRef.current) ro.observe(paneRef.current);
    // A late stylesheet or web font changes the screens without
    // resizing the container, so measure again once the page has loaded.
    window.addEventListener("load", fit);
    document.fonts?.ready.then(fit);
    return () => {
      ro.disconnect();
      window.removeEventListener("load", fit);
    };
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
