// Charts in a note (ADR 0035): a ```chart block names a CSV or JSON file in the note's folder and
// is drawn here, on the server, as an inline SVG in the site's tokens. No chart library and no
// client JavaScript: the SVG is a picture, the sentence under it says what it shows to screen
// readers, and the numbers are in a table behind a <details>. Pure, so it is unit-tested.

export const chartTypes = ["bar", "line", "dot"] as const;
export type ChartType = (typeof chartTypes)[number];

export type ChartSpec = {
  type: ChartType;
  /** The data file's name in the note's folder. */
  data: string;
  /** Column for the labels (bar, dot) or the horizontal axis (line). */
  x: string;
  /** Column for the numbers. */
  y: string;
  units?: string;
  caption?: string;
  /** Overrides the sentence written for screen readers. */
  summary?: string;
  /** text (the default), wide or full: a wide or full chart gets a second, broader drawing. */
  width?: "text" | "wide" | "full";
};

export type ChartRow = { label: string; value: number };

/** Fewer rows than this or the chart is no use; more and it can't be read. */
export const maxChartRows = 60;

export class ChartError extends Error {}

const escape = (text: string) =>
  text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

// ---- Data -----------------------------------------------------------------------------------

/** RFC 4180 CSV, enough of it: quoted fields with "" for a quote, a header row first. */
export function parseCsv(text: string): Record<string, string>[] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  const input = text.replace(/^﻿/, "").replace(/\r\n?/g, "\n");
  for (let i = 0; i < input.length; i++) {
    const char = input[i];
    if (quoted) {
      if (char === '"' && input[i + 1] === '"') {
        field += '"';
        i++;
      } else if (char === '"') quoted = false;
      else field += char;
    } else if (char === '"' && field === "") quoted = true;
    else if (char === ",") {
      row.push(field);
      field = "";
    } else if (char === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else field += char;
  }
  if (field !== "" || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  const [header, ...body] = rows.filter((cells) => cells.some((cell) => cell.trim() !== ""));
  if (!header) return [];
  const names = header.map((name) => name.trim());
  return body.map((cells) =>
    Object.fromEntries(names.map((name, i) => [name, (cells[i] ?? "").trim()])),
  );
}

/** A JSON array of objects, or { "rows": [...] }. */
export function parseJsonRows(text: string): Record<string, unknown>[] {
  const value: unknown = JSON.parse(text);
  const rows = Array.isArray(value)
    ? value
    : value && typeof value === "object" && Array.isArray((value as { rows?: unknown }).rows)
      ? (value as { rows: unknown[] }).rows
      : null;
  if (!rows) throw new ChartError("the JSON is not a list of rows");
  return rows.filter((row): row is Record<string, unknown> => !!row && typeof row === "object");
}

/** The x and y columns as labelled numbers. Throws ChartError with a reason a writer can fix. */
export function chartRows(spec: ChartSpec, text: string): ChartRow[] {
  const records = spec.data.toLowerCase().endsWith(".json") ? parseJsonRows(text) : parseCsv(text);
  if (records.length === 0) throw new ChartError(`${spec.data} has no rows`);
  if (records.length > maxChartRows)
    throw new ChartError(`${spec.data} has more than ${maxChartRows} rows`);
  return records.map((record, i) => {
    if (!(spec.x in record)) throw new ChartError(`row ${i + 1} has no "${spec.x}" column`);
    if (!(spec.y in record)) throw new ChartError(`row ${i + 1} has no "${spec.y}" column`);
    const raw = record[spec.y];
    const value = typeof raw === "number" ? raw : Number(String(raw).replace(/,/g, ""));
    if (!Number.isFinite(value) || String(raw).trim() === "")
      throw new ChartError(`row ${i + 1}: "${String(raw)}" is not a number`);
    return { label: String(record[spec.x]).slice(0, 60), value };
  });
}

// ---- Words ----------------------------------------------------------------------------------

const number = new Intl.NumberFormat("en-GB", { maximumFractionDigits: 2 });
const withUnits = (value: number, units?: string) =>
  units ? `${number.format(value)} ${units}` : number.format(value);

/** One sentence for screen readers: what is drawn, and where it is highest and lowest. */
export function chartSummary(spec: ChartSpec, rows: ChartRow[]): string {
  if (spec.summary) return spec.summary;
  const kind = { bar: "Bar chart", line: "Line chart", dot: "Dot plot" }[spec.type];
  const max = rows.reduce((a, b) => (b.value > a.value ? b : a));
  const min = rows.reduce((a, b) => (b.value < a.value ? b : a));
  const range =
    rows.length === 1
      ? `${max.label}: ${withUnits(max.value, spec.units)}`
      : `highest ${withUnits(max.value, spec.units)} (${max.label}), lowest ${withUnits(min.value, spec.units)} (${min.label})`;
  return `${kind} of ${spec.y} by ${spec.x}, ${rows.length} ${rows.length === 1 ? "value" : "values"}: ${range}.`;
}

// ---- Drawing --------------------------------------------------------------------------------

// The viewBox is narrow on purpose: an SVG's text scales with it, and at 480 units wide a 17-unit
// label is still about 12 px on a 375 px phone. A wide or full chart also gets an 800-unit
// drawing for wider screens, so its labels don't grow past body text there.
const narrow = 480;
const broad = 800;
const font = 17;
const pad = 8;

/** A round top for the value axis: 1, 2, 2.5 or 5 times a power of ten. */
export function niceMax(value: number): number {
  if (value <= 0) return 1;
  const power = 10 ** Math.floor(Math.log10(value));
  const step = [1, 2, 2.5, 5, 10].find((m) => m * power >= value)!;
  return step * power;
}

/** Rough width of a label in viewBox units (Instrument Sans averages about 0.55 em). */
const textWidth = (text: string) => text.length * font * 0.55;

const mark = "var(--note-accent, var(--accent))";
const svgOpen = (height: number, width: number) =>
  `<svg class="note-chart-svg" data-size="${width === narrow ? "narrow" : "broad"}" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" aria-hidden="true" focusable="false" font-size="${font}" font-family="inherit">`;

function barLike(spec: ChartSpec, rows: ChartRow[], width: number): string {
  const row = 34;
  const top = 4;
  const axis = 26;
  const height = top + rows.length * row + axis;
  const labelWidth = Math.min(Math.max(...rows.map((r) => textWidth(r.label))) + 12, width * 0.4);
  const valueRoom = Math.max(...rows.map((r) => textWidth(withUnits(r.value, spec.units)))) + 10;
  const minValue = Math.min(0, ...rows.map((r) => r.value));
  const maxValue = niceMax(Math.max(...rows.map((r) => r.value)));
  const plotLeft = labelWidth;
  const plotWidth = width - plotLeft - valueRoom - pad;
  const scale = (value: number) =>
    plotLeft + ((value - minValue) / (maxValue - minValue)) * plotWidth;
  const zero = scale(0);
  const parts = [svgOpen(height, width)];
  // Recessive grid: a quarter-step rule and its number under the plot.
  for (let i = 0; i <= 4; i++) {
    const value = minValue + ((maxValue - minValue) * i) / 4;
    const x = scale(value);
    parts.push(
      `<line x1="${x}" x2="${x}" y1="${top}" y2="${top + rows.length * row}" stroke="var(--rule)" stroke-width="1" vector-effect="non-scaling-stroke"/>`,
      `<text x="${x}" y="${height - 6}" text-anchor="middle" fill="var(--muted)" font-size="${font - 2}">${escape(number.format(value))}</text>`,
    );
  }
  rows.forEach((r, i) => {
    const y = top + i * row + row / 2;
    const x = scale(r.value);
    const value = escape(withUnits(r.value, spec.units));
    parts.push(
      `<g><title>${escape(r.label)}: ${value}</title>`,
      `<text x="${plotLeft - 10}" y="${y}" dy="0.35em" text-anchor="end" fill="var(--ink)">${escape(r.label)}</text>`,
    );
    if (spec.type === "bar") {
      const start = Math.min(zero, x);
      const length = Math.max(Math.abs(x - zero), 1);
      parts.push(
        `<rect x="${start}" y="${y - 8}" width="${length}" height="16" rx="4" fill="${mark}"/>`,
      );
    } else {
      parts.push(
        `<line x1="${zero}" x2="${x}" y1="${y}" y2="${y}" stroke="var(--rule-strong)" stroke-width="1" vector-effect="non-scaling-stroke"/>`,
        `<circle cx="${x}" cy="${y}" r="6" fill="${mark}" stroke="var(--surface)" stroke-width="2"/>`,
      );
    }
    parts.push(
      `<text x="${Math.max(x, zero) + 8}" y="${y}" dy="0.35em" fill="var(--muted)">${value}</text></g>`,
    );
  });
  parts.push("</svg>");
  return parts.join("");
}

function line(spec: ChartSpec, rows: ChartRow[], width: number): string {
  const height = 280;
  const top = 16;
  const bottom = 30;
  const left = Math.max(...[0, 1, 2, 3, 4].map((i) => textWidth(number.format(i)))) + 30;
  const right = pad + 16;
  const minValue = Math.min(0, ...rows.map((r) => r.value));
  const maxValue = niceMax(Math.max(...rows.map((r) => r.value)));
  const plotHeight = height - top - bottom;
  const plotWidth = width - left - right;
  const x = (i: number) =>
    left + (rows.length === 1 ? plotWidth / 2 : (i / (rows.length - 1)) * plotWidth);
  const y = (value: number) => top + (1 - (value - minValue) / (maxValue - minValue)) * plotHeight;
  const parts = [svgOpen(height, width)];
  for (let i = 0; i <= 4; i++) {
    const value = minValue + ((maxValue - minValue) * i) / 4;
    parts.push(
      `<line x1="${left}" x2="${width - right}" y1="${y(value)}" y2="${y(value)}" stroke="var(--rule)" stroke-width="1" vector-effect="non-scaling-stroke"/>`,
      `<text x="${left - 8}" y="${y(value)}" dy="0.35em" text-anchor="end" fill="var(--muted)" font-size="${font - 2}">${escape(number.format(value))}</text>`,
    );
  }
  // First and last labels on the horizontal axis, and the middle one when there is room.
  const labelled = new Set([0, rows.length - 1]);
  if (rows.length > 4) labelled.add(Math.floor((rows.length - 1) / 2));
  for (const i of labelled) {
    const anchor = i === 0 ? "start" : i === rows.length - 1 ? "end" : "middle";
    parts.push(
      `<text x="${x(i)}" y="${height - 6}" text-anchor="${rows.length === 1 ? "middle" : anchor}" fill="var(--muted)" font-size="${font - 2}">${escape(rows[i].label)}</text>`,
    );
  }
  const points = rows.map((r, i) => `${x(i).toFixed(1)},${y(r.value).toFixed(1)}`).join(" ");
  parts.push(
    `<polyline points="${points}" fill="none" stroke="${mark}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/>`,
  );
  rows.forEach((r, i) => {
    parts.push(
      `<circle cx="${x(i)}" cy="${y(r.value)}" r="4.5" fill="${mark}" stroke="var(--surface)" stroke-width="2"><title>${escape(r.label)}: ${escape(withUnits(r.value, spec.units))}</title></circle>`,
    );
  });
  parts.push("</svg>");
  return parts.join("");
}

/** The chart's parts: the SVG, the table and the sentence. The page and the feed arrange them. */
export function renderChart(spec: ChartSpec, rows: ChartRow[]) {
  const draw = (width: number) =>
    spec.type === "line" ? line(spec, rows, width) : barLike(spec, rows, width);
  const svg = draw(narrow) + (spec.width && spec.width !== "text" ? draw(broad) : "");
  const unitsNote = spec.units ? ` (${escape(spec.units)})` : "";
  const table = [
    `<table><thead><tr><th scope="col">${escape(spec.x)}</th><th scope="col">${escape(spec.y)}${unitsNote}</th></tr></thead><tbody>`,
    ...rows.map(
      (r) => `<tr><td>${escape(r.label)}</td><td>${escape(number.format(r.value))}</td></tr>`,
    ),
    `</tbody></table>`,
  ].join("");
  return { svg, table, summary: chartSummary(spec, rows), caption: spec.caption };
}
