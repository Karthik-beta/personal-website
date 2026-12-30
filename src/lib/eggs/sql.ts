// A small, read-only slice of SQL for the "query me" easter egg (ADR 0045):
//   SELECT columns | * | count(*) FROM table [WHERE a = 'b' AND/OR ...] [GROUP BY column]
//   [ORDER BY column [DESC]] [LIMIT n]
// shortcut: no joins, brackets or sums; send people to Blinkql for those.

export type Value = string | number | null;
export type Row = Record<string, Value>;
export type Tables = Record<string, Row[]>;
export type Result = { columns: string[]; rows: Row[] };

const token = /\s*('(?:[^']|'')*'|[\w.-]+|<=|>=|<>|!=|[*,()=<>;])/y;
const writes = /^\s*(drop|delete|update|insert|alter|truncate|create)\b/i;

const compare = (a: Value, b: Value) =>
  a === b ? 0 : a === null ? 1 : b === null ? -1 : a < b ? -1 : 1;

// An empty value sorts last, but is neither more nor less than anything.
const order = (test: (difference: number) => boolean) => (a: Value, b: Value) =>
  a !== null && b !== null && test(compare(a, b));

const tests: Record<string, (a: Value, b: Value) => boolean> = {
  "=": (a, b) => a === b,
  "!=": (a, b) => a !== b,
  "<>": (a, b) => a !== b,
  "<": order((d) => d < 0),
  ">": order((d) => d > 0),
  "<=": order((d) => d <= 0),
  ">=": order((d) => d >= 0),
  like: (a, b) =>
    new RegExp(
      `^${String(b)
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
        .replaceAll("%", ".*")
        .replaceAll("_", ".")}$`,
      "is",
    ).test(String(a ?? "")),
};

function split(sql: string) {
  const tokens: string[] = [];
  token.lastIndex = 0;
  const text = sql.trimEnd();
  while (token.lastIndex < text.length) {
    const at = token.lastIndex;
    const match = token.exec(text);
    if (!match) throw new Error(`I can’t read this part: ${text.slice(at).trim().slice(0, 20)}`);
    tokens.push(match[1]);
  }
  if (tokens.at(-1) === ";") tokens.pop();
  return tokens;
}

export function runSql(sql: string, tables: Tables): Result {
  if (writes.test(sql)) throw new Error("Nice try. It’s read-only, and there’s a backup.");
  const tokens = split(sql);
  let at = 0;
  const is = (word: string) => tokens[at]?.toLowerCase() === word;
  const accept = (word: string) => is(word) && Boolean(++at);
  const expect = (word: string) => {
    if (!accept(word)) {
      throw new Error(
        `Expected ${word.toUpperCase()} ${at ? `after ${tokens[at - 1]}` : "first"}.`,
      );
    }
  };
  const next = (what: string) => {
    if (at >= tokens.length) throw new Error(`Expected ${what} after ${tokens[at - 1]}.`);
    return tokens[at++];
  };

  expect("select");
  const picked: string[] = [];
  do {
    const name = next("a column").toLowerCase();
    if (name === "count" && accept("(")) {
      expect("*");
      expect(")");
      picked.push("count");
    } else picked.push(name);
  } while (accept(","));
  expect("from");
  const table = next("a table").toLowerCase();
  if (!Object.hasOwn(tables, table)) {
    throw new Error(`There’s no table called ${table}. Try ${Object.keys(tables).join(" or ")}.`);
  }
  let rows = tables[table];
  const known = Object.keys(rows[0] ?? {});
  const column = (name: string, extra: string[] = []) => {
    const lower = name.toLowerCase();
    if (![...known, ...extra].includes(lower)) {
      throw new Error(`${table} has no ${lower}. It has ${known.join(", ")}.`);
    }
    return lower;
  };

  if (accept("where")) {
    // AND binds tighter than OR: any of these groups, all of its tests.
    const groups: ((row: Row) => boolean)[][] = [[]];
    do {
      const name = column(next("a column"));
      const sign = next("a comparison").toLowerCase();
      if (!Object.hasOwn(tests, sign)) throw new Error(`I don’t know the comparison ${sign}.`);
      const raw = next("a value");
      const value = raw.startsWith("'") ? raw.slice(1, -1).replaceAll("''", "'") : Number(raw);
      if (Number.isNaN(value)) throw new Error(`Put quotes around text, like '${raw}'.`);
      groups.at(-1)!.push((row) => tests[sign](row[name], value));
      if (accept("or")) groups.push([]);
      else if (!accept("and")) break;
    } while (true);
    rows = rows.filter((row) => groups.some((group) => group.every((test) => test(row))));
  }

  const counting = picked.includes("count");
  let group: string | undefined;
  if (accept("group")) {
    expect("by");
    group = column(next("a column"));
  }
  const columns = picked.flatMap((name) =>
    name === "*" ? known : [name === "count" && counting ? name : column(name)],
  );
  if (counting || group) {
    const stray = columns.find((name) => name !== "count" && name !== group);
    if (stray) throw new Error(`Add GROUP BY ${stray} to count by it.`);
    const counts = new Map<Value, number>();
    for (const row of rows) {
      const key = group ? row[group] : null;
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    if (!group && counts.size === 0) counts.set(null, 0);
    rows = [...counts].map(([key, count]) => ({ ...(group && { [group]: key }), count }));
  }

  if (accept("order")) {
    expect("by");
    const by = column(next("a column"), counting ? ["count"] : []);
    const down = accept("desc") || (accept("asc"), false);
    rows = rows.toSorted((a, b) => compare(a[by], b[by]) * (down ? -1 : 1));
  }
  if (accept("limit")) {
    const limit = Number(next("a number"));
    if (!Number.isInteger(limit) || limit < 0) throw new Error("LIMIT needs a whole number.");
    rows = rows.slice(0, limit);
  }
  if (at < tokens.length) {
    throw new Error(
      `I got lost at ${tokens[at]}. I only know simple SELECTs. Blinkql does the rest.`,
    );
  }
  return {
    columns,
    rows: rows.map((row) => Object.fromEntries(columns.map((name) => [name, row[name] ?? null]))),
  };
}
