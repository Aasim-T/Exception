import { expect, test } from "vitest";
import { practice, empty, streak, matches, type Material } from "../src/study";
const t = (day: number) => new Date(2026, 11, day, 22);
test("one day counts once, including an incorrect attempt", () => {
  let a = practice(empty, "sql", false, t(20));
  expect(streak(a, t(20))).toBe(1);
  a = practice(a, "sql", true, t(20));
  expect(a.days).toHaveLength(1);
  expect(a.results.sql.correct).toBe(true);
});
test("streak crosses month boundary, allows today and resets after missed day", () => {
  const a = practice(
    practice(empty, "search", true, t(31)),
    "sql",
    true,
    t(32),
  );
  expect(streak(a, t(32))).toBe(2);
  expect(streak(a, t(33))).toBe(2);
  expect(streak(a, t(34))).toBe(0);
});
const m: Material = {
  title: "Lecture",
  kind: "Notes",
  id: "a",
  active: true,
  text: "Intro\fExample\nCOUNT skips NULL.",
};
test("citations locate the exact passage on its original page", () => {
  const hit = matches([m], "How does COUNT handle NULL?")[0];
  expect(hit.page).toBe(2);
  expect(
    m.text
      .split("\f")
      [hit.page - 1].slice(hit.offset, hit.offset + hit.text.length),
  ).toBe("COUNT skips NULL.");
});
test("search respects selection and unrelated questions", () => {
  expect(matches([{ ...m, active: false }], "NULL")).toEqual([]);
  expect(matches([m], "merge sort")).toEqual([]);
});
test("a keyword across any original cut point is returned once with exact location",()=>{
  for(const i of [600,612,613,614,615,616,617,618,619,620,621,1238]){
    const page="Heading\n"+"a ".repeat(Math.floor(i/2))+" ".repeat(i%2)+"DISTINCT values";
    const hits=matches([{...m,text:"Cover\f"+page}],"distinct");
    expect(hits).toHaveLength(1);
    const hit=hits[0];
    expect(hit.page).toBe(2);
    expect(hit.text.length).toBeLessThanOrEqual(620);
    expect(page.slice(hit.offset,hit.offset+hit.text.length)).toBe(hit.text);
    expect(hit.offset+hit.text.indexOf("DISTINCT")).toBe(8+i);
  }
});
test("long tokens cannot cause false matches or hide subsequent words",()=>{
  const doc={...m,text:"q".repeat(620)+"COUNT "+"🧠".repeat(310)+" DISTINCT"};
  expect(matches([doc],"count")).toEqual([]);
  const hit=matches([doc],"distinct")[0];
  expect(hit.text).toContain("DISTINCT");
  expect(doc.text.slice(hit.offset,hit.offset+hit.text.length)).toBe(hit.text);
});
