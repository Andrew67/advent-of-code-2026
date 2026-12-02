#!/usr/bin/env node
import fs from "node:fs/promises";

function partOneSolution(arr) {
  return (
    arr[arr.length - 1][0] * arr[arr.length - 2][0] * arr[arr.length - 3][0]
  );
}

function partTwoSolution(arr) {
  return arr[0][0] * arr[1][0] * arr[2][0];
}

try {
  const frequencyMap = new Map();

  const data = await fs.readFile("input", { encoding: "utf8" });
  data
    .split("\n")
    .filter((string) => Number(string))
    .forEach((value) => {
      frequencyMap.set(value, frequencyMap.getOrInsert(value, 0) + 1);
    });

  const sortedFrequencyArray = frequencyMap
    .entries()
    .toArray()
    .toSorted(([, a], [, b]) => a - b);

  console.log("Part one solution:", partOneSolution(sortedFrequencyArray));
  console.log("Part two solution:", partTwoSolution(sortedFrequencyArray));
} catch (err) {
  console.error(err);
}
