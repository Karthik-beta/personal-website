import { expect, test } from "bun:test";
import { runSql, type Tables } from "./sql";

const tables: Tables = {
  prs: [
    { project: "zod", title: "Fix a bug", days: 3, status: "merged" },
    { project: "bun", title: "It's faster", days: 12, status: "open" },
    { project: "bun", title: "Fix 100% of it", days: 1, status: "merged" },
    { project: "vite", title: "Docs", days: null, status: "merged" },
  ],
};
const run = (sql: string) => runSql(sql, tables).rows;
const titles = (sql: string) => run(sql).map((row) => row.title);

test("picks columns, in any case, and ends with an optional semicolon", () => {
  expect(runSql("select Title, project FROM prs LIMIT 1;", tables)).toEqual({
    columns: ["title", "project"],
    rows: [{ title: "Fix a bug", project: "zod" }],
  });
  expect(runSql("select * from prs", tables).columns).toEqual([
    "project",
    "title",
    "days",
    "status",
  ]);
});

test("filters, with AND before OR, quotes and LIKE", () => {
  expect(
    titles("select title from prs where project = 'zod' or project = 'bun' and days < 5"),
  ).toEqual(["Fix a bug", "Fix 100% of it"]);
  expect(titles("select title from prs where title = 'It''s faster'")).toEqual(["It's faster"]);
  expect(titles("select title from prs where title like 'fix%'")).toHaveLength(2);
  expect(titles("select title from prs where title like '.*'")).toEqual([]);
});

test("counts, groups, sorts and limits", () => {
  expect(run("select count(*) from prs")).toEqual([{ count: 4 }]);
  expect(run("select count(*) from prs where project = 'none'")).toEqual([{ count: 0 }]);
  expect(
    run("select project, count(*) from prs group by project order by count desc limit 1"),
  ).toEqual([{ project: "bun", count: 2 }]);
  expect(titles("select title from prs order by days asc")).toEqual([
    "Fix 100% of it",
    "Fix a bug",
    "It's faster",
    "Docs",
  ]);
});

test("says what is wrong in plain words", () => {
  const says = (sql: string) => {
    try {
      run(sql);
    } catch (error) {
      return (error as Error).message;
    }
  };
  expect(says("drop table prs")).toContain("there’s a backup");
  expect(says("select")).toBe("Expected a column after select.");
  expect(says("select title from users")).toContain("Try prs");
  expect(says("select title from constructor")).toContain("no table");
  expect(says("select name from prs")).toContain("prs has no name");
  expect(says("select title from prs where project = zod")).toContain("'zod'");
  expect(says("select title, count(*) from prs")).toContain("GROUP BY title");
  expect(says("select title from prs join x")).toContain("lost at join");
  expect(says("select title from prs where title = 'open")).toContain("can’t read");
});

test("an empty value is never more or less than a number", () => {
  expect(titles("select title from prs where days > 5")).toEqual(["It's faster"]);
  expect(titles("select title from prs where days <= 3")).toEqual(["Fix a bug", "Fix 100% of it"]);
});
