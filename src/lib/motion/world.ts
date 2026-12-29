import rows from "@/content/world-map.json";

// Land and sea on a 2-degree grid: 68 rows from 78°N to 56°S, one hex digit per 4 columns.
const land = rows.map((row) =>
  BigInt(`0x${row || "0"}`)
    .toString(2)
    .padStart(180, "0"),
);

export const isLand = (row: number, column: number) => land[row]?.[(column + 180) % 180] === "1";
