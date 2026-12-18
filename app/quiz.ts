import data from "./registry.json" with { type: "json" };

export const { questions, attributes } = data;
export const choices = ["A", "B", "C", "D", "E"] as const;
export type Choice = (typeof choices)[number];
type Build = keyof typeof data.attributeMatrix;

export function cleanName(raw: string) {
  const name = raw.trim().replace(/\s+/g, " ");
  return /^[\p{L}\p{N}][\p{L}\p{N} .'-]{0,23}$/u.test(name) ? name : null;
}

function hash(input: string) {
  let value = 0x811c9dc5;
  for (const byte of new TextEncoder().encode(input)) {
    value = Math.imul(value ^ byte, 0x01000193);
  }
  return value >>> 0;
}

function profile(id: Build) {
  const entry = data.archetypes.find((a) => a.id === id);
  if (!entry) throw new Error(`Unknown archetype: ${id}`);
  return { ...entry, id };
}

function isBuild(id: string): id is Build {
  return Object.hasOwn(data.attributeMatrix, id);
}

export function generateIdCard(raw: string, answers: readonly Choice[]) {
  const name = cleanName(raw);
  if (!name) throw new Error("Invalid name");
  if (answers.length !== questions.length) throw new Error("Expected five answers");

  const votes = data.answerMatrix.map((row, i) => {
    const id = row[answers[i]];
    if (!isBuild(id)) throw new Error("Invalid answer");
    return id;
  });
  const count = (id: Build) => votes.filter((vote) => vote === id).length;
  const [first, second] = [...new Set(votes)].sort(
    (a, b) => count(b) - count(a) || votes.lastIndexOf(b) - votes.lastIndexOf(a),
  );
  const { code, prophecies, ...archetype } = profile(first);
  const secondary = second ? profile(second) : null;
  const seed = `${name.normalize("NFC").toLowerCase()}|${answers.join("")}`;
  const digits = String(hash(`${seed}|id`) % 1_000_000).padStart(6, "0");
  const index = hash(`${seed}|prophecy`) % prophecies.length;
  return {
    name,
    idNumber: `CDA-${code}-${digits}`,
    archetype,
    secondary: secondary && { id: second, title: secondary.title, role: secondary.role },
    attributes: data.attributeMatrix[first],
    prophecy: {
      id: `${code}-${String(index + 1).padStart(2, "0")}`,
      text: prophecies[index],
    },
  };
}
