import assert from "node:assert/strict";
import test from "node:test";
import { cleanName, generateIdCard } from "../app/quiz.ts";

test("v3 ID and prophecy vectors, including tie breaks", () => {
  for (const [name, answers, id, prophecy, secondary, text] of [
    ["DJ", "BBAEB", "CDA-NR-108048", "NR-18", null, "The deploy you dread will be the one that goes quietly."],
    ["Ada Lovelace", "EACBE", "CDA-GW-425109", "GW-27", null, "A midnight page will teach you what a month of calm could not."],
    ["Neo", "BBBCE", "CDA-SW-669280", "SW-22", "netrunner", "Contrast is kindness. Offer it freely."],
    ["Trinity", "ABCDA", "CDA-FX-373876", "FX-30", "black_ice", "Fortune smiles on the Fixer who writes the meeting notes."],
    ["Mary-Jane O'Neil", "DDDDD", "CDA-BI-353586", "BI-12", "fixer", "A single missing check will cost more than a hundred careful ones."],
  ]) {
    const card = generateIdCard(name, [...answers]);
    assert.equal(card.idNumber, id);
    assert.deepEqual(card.prophecy, { id: prophecy, text });
    assert.equal(card.secondary?.id ?? null, secondary);
    assert.equal(Object.values(card.attributes).reduce((sum, n) => sum + n), 25);
  }
});

test("rejects invalid names and answers before issuing a card", () => {
  for (const raw of ["", "   ", "-Neo", "Neo<script>", "x".repeat(25)]) {
    assert.equal(cleanName(raw), null);
  }
  assert.throws(() => generateIdCard("", [..."ABCDE"]), /Invalid name/);
  assert.throws(() => generateIdCard("DJ", [..."ABCD"]), /five answers/);
  assert.throws(() => generateIdCard("DJ", [..."ABCDF"]), /Invalid answer/);
});

test("normalizes whitespace and ignores case for Unicode names", () => {
  const card = generateIdCard("  Zoë   李 ", [..."CCCCC"]);
  const other = generateIdCard("ZOË 李", [..."CCCCC"]);
  assert.equal(card.name, "Zoë 李");
  assert.equal(card.idNumber, other.idNumber);
  assert.deepEqual(card.prophecy, other.prophecy);
  assert.equal(card.secondary.id, "grid_warden");
});
