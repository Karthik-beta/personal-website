import { hello, plantedBugs } from "@/content/hello";
import { day, lit, night, unlit } from "@/lib/motion/palette";
import { card, white } from "@/lib/og";

// The pictures of the X ads, which are also the link previews of the pages they open (ADR 0051).
// X prints the headline over the bottom left, so nothing goes below 480 there.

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
  height: 54,
  borderRadius: 27,
  paddingLeft: 32,
};

/** Two bars as long as the query took: the slow one lit, the fast one switched off. */
export function renderSpeedCard() {
  return card({
    ground: day,
    ink: night,
    title: hello.speed.image,
    size: 96,
    width: 1136,
    below: (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 10,
          marginTop: 28,
          fontSize: 34,
          fontWeight: 600,
        }}
      >
        <div style={{ ...bar, width: 1072, backgroundColor: lit }}>1,714 ms, kept</div>
        <div style={{ ...bar, width: 498, border: `5px solid ${night}` }}>796 ms, rejected</div>
      </div>
    ),
  });
}

/** The title with a footnote mark of its own. */
export function renderFootnotesCard() {
  return card({
    ground: lit,
    ink: night,
    light: night,
    title: hello.footnotes.image,
    size: 150,
    width: 1136,
    behind: (
      <div
        style={{
          position: "absolute",
          left: 945,
          top: 288,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: 76,
          height: 76,
          borderRadius: 38,
          backgroundColor: night,
          color: lit,
          fontSize: 50,
          fontWeight: 600,
        }}
      >
        1
      </div>
    ),
  });
}
