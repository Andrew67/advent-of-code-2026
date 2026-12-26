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
 * A map of elements to their `[x,y]` location.
 */
type CartesianManual = Map<string, [string, string]>;

/**
 * Walks the instruction manual, writing explicit symmetrical links to the values.
 * The new manual is structurally equivalent as the links were implicit.
 */
const toSymmetricalManual = (
  instructionManual: InstructionManual,
): SymmetricalManual => {
  const symmetricalManual = new Map<string, string[]>(instructionManual);
  // Add entries for IDs that only appear in right-hand side
  instructionManual.entries().forEach(([key, values]) => {
    values.forEach((otherKey) => {
      if (!symmetricalManual.has(otherKey)) {
        symmetricalManual.set(otherKey, [key]);
      }
    });
  });

  symmetricalManual.entries().forEach(([key, values]) => {
    values.forEach((otherKey) => {
      const otherValues = symmetricalManual.get(otherKey)!;
      if (!otherValues.includes(key)) {
        symmetricalManual.set(otherKey, otherValues.concat(key));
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

/** For debugging */
const printCountMap = (grid: Map<string, string[]>): void => {
  const countMap = grid
    .values()
    .map((value) => value.length)
    .reduce((countMap, curr) => {
      if (!countMap[curr]) countMap[curr] = 0;
      countMap[curr] += 1;
      return countMap;
    }, {} as any);
  console.log(countMap, grid.size);
};

/**
 * Takes advantage of the properties of a symmetrical manual to "peel" off
 * the outer layer, by taking advantage of the fact the corners have 2 links
 * and the edges have 3 links.
 *
 * Returns the peeled grid as a new `Map` (for immutable function self-challenge reasons).
 */
const peelOuterLayer = (grid: SymmetricalManual): SymmetricalManual => {
  const removalCandidateKeys = grid
    .entries()
    .filter(([_, value]) => value.length === 2 || value.length === 3)
    .map(([key]) => key)
    .toArray();
  if (removalCandidateKeys.length === 0)
    throw "Error: couldn't find edges to peel";

  const newGrid = new Map<string, string[]>(grid);
  removalCandidateKeys.forEach((keyToRemove) => {
    newGrid.delete(keyToRemove);
  });
  removalCandidateKeys.forEach((keyToRemove) => {
    const valuesToPrune = newGrid
      .entries()
      .filter(([_, value]) => value.includes(keyToRemove))
      .toArray();
    valuesToPrune.forEach(([key, value]) => {
      newGrid.set(key, value.toSpliced(value.indexOf(keyToRemove), 1));
    });
  });
  return newGrid as SymmetricalManual;
};

/**
 * Peels the given grid using {@link peelOuterLayer} until it's down to 9
 * elements, at which point we can use {@link getCenterEntry}.
 */
const getCenterFromDeepGrid = (grid: SymmetricalManual): string => {
  while (grid.size > 9) {
    grid = peelOuterLayer(grid);
  }
  return getCenterEntry(grid);
};

/**
 * Walks the given grid, picking one of the four corners as (0,0), then returning
 * a Map of grid element -> `(x,y)` coordinates
 */
const getCartesianGrid = (grid: SymmetricalManual): CartesianManual => {
  const cartesianManual: CartesianManual = new Map();
  return cartesianManual;
};

try {
  const data = await fs.readFile("input", { encoding: "utf8" });
  const instructionManualData = data
    .split("\n")
    // Filter out whitespace at the end of the file
    .filter((value) => value.includes("-"))
    .map((value) => {
      const [key, values] = value.split("-");
      return [key!, values!.split(",")] as const;
    });
  const instructionManual = new Map(instructionManualData);
  const symmetricalManual = toSymmetricalManual(instructionManual);

  console.log("Part one solution:", getCenterFromDeepGrid(symmetricalManual));
  console.log("Part two solution:", "");
} catch (err) {
  console.error(err);
}
