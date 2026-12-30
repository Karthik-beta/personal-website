import { footnotes, hello, plantedBugs } from "@/content/hello";
import { day, lit, night, unlit } from "@/lib/motion/palette";
import { card, white } from "@/lib/og";

// The pictures of the X ads, which are also the link previews of the pages they open (ADR 0051).

/** A light for each planted bug, one of them out. */
export function renderBugsCard() {
  return card({
    ground: night,
    ink: white,
    title: hello.bugs.image,
    size: 104,
    width: 860,
    behind: (
      <div
        style={{
          position: "absolute",
          left: 890,
          top: 51,
          width: 246,
          display: "flex",
          flexWrap: "wrap",
          gap: 18,
        }}
      >
        {plantedBugs.map(({ missed }, i) => (
          <div
            key={i}
            style={{
              width: 60,
              height: 60,
              borderRadius: 30,
              border: `5px solid ${missed ? unlit : lit}`,
              backgroundColor: missed ? night : lit,
            }}
          />
        ))}
      </div>
    ),
  });
}

const bar = {
  display: "flex",
  alignItems: "center",
  height: 84,
  borderRadius: 42,
  paddingLeft: 32,
};

/** Two bars as long as the query took: the slow one lit, the fast one switched off. */
export function renderSpeedCard() {
  return card({
    ground: day,
    ink: night,
    title: hello.speed.image,
    size: 112,
    width: 1136,
    below: (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 16,
          marginTop: 36,
          fontSize: 44,
          fontWeight: 600,
        }}
      >
        <div style={{ ...bar, width: 1072, backgroundColor: lit }}>1,714 ms, kept</div>
        <div style={{ ...bar, width: 498, border: `5px solid ${night}` }}>796 ms, rejected</div>
      </div>
    ),
  });
}

/** The three footnotes under the title. */
export function renderFootnotesCard() {
  return card({
    ground: lit,
    ink: night,
    light: night,
    title: hello.footnotes.image,
    size: 124,
    width: 1136,
    below: (
      <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 34 }}>
        {footnotes.map(({ short }, i) => (
          <div key={short} style={{ display: "flex", alignItems: "center", gap: 20, fontSize: 40 }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: 46,
                height: 46,
                borderRadius: 23,
                backgroundColor: night,
                color: lit,
                fontSize: 30,
                fontWeight: 600,
              }}
            >
              {i + 1}
            </div>
            {short}
          </div>
        ))}
      </div>
    ),
  });
}
