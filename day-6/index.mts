#!/usr/bin/env node
import fs from "node:fs/promises";

/**
 * Input from the exercise. Despite entries linking to each other by design,
 * simply ingesting the list wouldn't show all links.
 */
type InstructionManual = Map<string, string[]>;
/**
 * This type asserts that all entries link to each other via the values.
 * Technique: https://www.learningtypescript.com/articles/branded-types
 */
type SymmetricalManual = Map<string, string[]> & { __brand: "symmetrical" };

/**
 * Walks the instruction manual, writing explicit symmetrical links to the values.
 * The new manual is structurally equivalent as the links were implicit.
 */
const toSymmetricalManual = (
  instructionManual: InstructionManual,
): SymmetricalManual => {
  const symmetricalManual = new Map<string, string[]>(instructionManual);
  symmetricalManual.entries().forEach(([key, values]) => {
    values.forEach((otherKey) => {
      const otherValues = symmetricalManual.get(otherKey);
      if (otherValues && !otherValues.includes(key)) {
        otherValues.push(key);
      }
    });
  });
  return symmetricalManual as SymmetricalManual;
};

/**
 * Given a simple grid (9 entries; see shape below), extracts the center entry.
 * ```
 * 4--9--2
 * |  |  |
 * 1--6--5
 * |  |  |
 * 3--8--7
 * ```
 * Would return 6.
 */
const getCenterEntry = (grid: SymmetricalManual): string => {
  const centerCandidates = grid
    .entries()
    .filter(([_, value]) => value.length === 4)
    .toArray();
  if (centerCandidates.length != 1) throw "Error: this is not a simple grid";
  return centerCandidates[0]![0]!;
};

try {
  const data = await fs.readFile("input2", { encoding: "utf8" });
  const instructionManualData = data
    .split("\n")
    // Filter out whitespace at the end of the file
    .filter((value) => value.includes("-"))
    .map((value) => {
      const [key, values] = value.split("-");
      return [key!, values!.split(",")] as const;
    });
  const instructionManual = new Map(instructionManualData);
  console.log(instructionManual);
  console.log(toSymmetricalManual(instructionManual));
  console.log(getCenterEntry(toSymmetricalManual(instructionManual)));

  console.log("Part one solution:", "");
  console.log("Part two solution:", "");
} catch (err) {
  console.error(err);
}
