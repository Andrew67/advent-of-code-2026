#!/usr/bin/env node
import fs from "node:fs/promises";

const cellValues = ["#", "."] as const;
type Cell = (typeof cellValues)[number];
const TREE = cellValues[0];
// const GROUND = cellValues[1];

const getNumStraightSquares = (forest: Cell[][]): number => {
  let numSquares = 0;
  for (let i = 0; i < forest.length; i++) {
    for (let j = 0; j < forest[i]!.length; j++) {
      // 1. Scan a row for trees
      // 2. When a tree is found, scan for trees in the rest of the line
      // 3. For each subsequent tree, log the deltaX = column difference,
      //    then try to find trees X rows down at the same column positions
      if (forest[i]![j] === TREE) {
        for (let k = j + 1; k < forest[i]!.length; k++) {
          if (forest[i]![k] === TREE) {
            const deltaX = k - j;
            if (i + deltaX < forest.length) {
              if (
                forest[i + deltaX]![j] === TREE &&
                forest[i + deltaX]![k] === TREE
              ) {
                numSquares++;
              }
            }
          }
        }
      }
    }
  }
  return numSquares;
};

const getNumRotatedSquares = (forest: Cell[][]): number => {
  let numSquares = 0;
  for (let i = 0; i < forest.length; i++) {
    for (let j = 0; j < forest[i]!.length; j++) {
      // 1. Scan a row for trees
      // 2. When a tree is found, scan for trees in the rest of the line,
      //    and the rest of the rows (up to the current column index)
      // 3. For each subsequent tree, log the deltaX = column difference,
      //    deltaY = row difference, then try to find trees at:
      //    1. row = current row + deltaX, col = current column - deltaY
      //    2. row = found row + deltaX, col = found column - deltaY
      if (forest[i]![j] === TREE) {
        // console.group("Tree!", i, j);
        for (let k = j + 1; k < forest[i]!.length; k++) {
          for (let l = i; l < forest.length; l++) {
            const deltaX = k - j;
            const deltaY = l - i;

            const firstTarget = [i + deltaX, j - deltaY] as const;
            const secondTarget = [l + deltaX, k - deltaY] as const;

            // Stop searching downwards past where we'd need a tree on a negative column
            // Stop searching rightward past where we'd need a tree on a row beyond the grid
            if (
              deltaY <= j && // equivalent to xTarget[1] >= 0
              firstTarget[0] < forest.length &&
              secondTarget[0] < forest.length
            ) {
              if (forest[l]![k] === TREE) {
                // console.group("Second tree!", l, k);
                // console.log("First target:", firstTarget);
                // console.log("Second target:", secondTarget);

                if (
                  forest[firstTarget[0]]![firstTarget[1]] === TREE &&
                  forest[secondTarget[0]]![secondTarget[1]] === TREE
                ) {
                  // console.log("Match found\n");
                  numSquares++;
                }
                // console.groupEnd();
              }
            }
          }
        }
        // console.groupEnd();
      }
    }
  }
  return numSquares;
};

try {
  const data = await fs.readFile("input", { encoding: "utf8" });
  // Forest is an array of rows, which contain either "#" (a tree) or "." (the ground),
  // with all lines containing the same length
  const forest = data
    .split("\n")
    .map((value) => value.trim())
    .filter((value) => value !== "")
    .map((row) => row.split("")) as Cell[][];

  console.log("Part one solution:", getNumStraightSquares(forest));
  console.log("Part two solution:", getNumRotatedSquares(forest));
} catch (err) {
  console.error(err);
}
