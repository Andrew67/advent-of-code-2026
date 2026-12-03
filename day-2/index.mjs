#!/usr/bin/env node
import fs from "node:fs/promises";

// FUNCTION
const PATH = "roygbv";
const INITIAL_WAYPOINT = "r";

const distanceFromWaypoint = (path, currentWaypoint, nextWaypoint) => {
  // Based on the assumption the letters don't repeat
  if (currentWaypoint === nextWaypoint) return path.length;

  const currentIndexOf = path.indexOf(currentWaypoint);
  const nextIndexOf = path.indexOf(nextWaypoint);

  if (currentIndexOf === -1)
    throw `currentWaypoint not found in path: ${currentWaypoint}; ${path}`;
  if (nextIndexOf === -1)
    throw `nextWaypoint not found in path: ${nextWaypoint}; ${path}`;

  const indexOfDifference = nextIndexOf - currentIndexOf;
  if (indexOfDifference > 0) return indexOfDifference;

  // Handle wraparounds
  return path.length + indexOfDifference; // indexOfDifference is already negative
};

const totalPathDistance = (path, initialWaypoint, pathInstructions) => {
  let currentWaypoint = initialWaypoint;
  let totalDistance = 0;
  pathInstructions.forEach((nextWaypoint) => {
    totalDistance += distanceFromWaypoint(path, currentWaypoint, nextWaypoint);
    currentWaypoint = nextWaypoint;
  });
  return totalDistance;
};

String.prototype.reverse = function () {
  return this.split("").reverse().join("");
};

const maximizePathDistance = (path, initialWaypoint, pathInstructions) => {
  // Extract amount of available path instructions (re-uses the day 1 code! 😄)
  const frequencyMap = new Map();
  pathInstructions.forEach((value) => {
    frequencyMap.set(value, frequencyMap.getOrInsert(value, 0) + 1);
  });

  // Sort starting at initialWaypoint then the one behind it (wrapping)
  // Create the reference sort order by slicing around it and reversing them
  const beforeInitialWaypoint = path.slice(0, path.indexOf(initialWaypoint));
  const afterInitialWaypoint = path.slice(path.indexOf(initialWaypoint) + 1);
  const referenceSortOrder = `${initialWaypoint}${beforeInitialWaypoint.reverse()}${afterInitialWaypoint.reverse()}`;

  // Sort the waypoint instructions (re-uses the day 1 code! 😄)
  const sortedFrequencyArray = frequencyMap
    .entries()
    .toArray()
    .toSorted(
      ([a], [b]) =>
        referenceSortOrder.indexOf(a) - referenceSortOrder.indexOf(b),
    );
  return sortedFrequencyArray.flatMap(([waypoint, numAvailable]) => [
    ...waypoint.repeat(numAvailable).split(""),
  ]);
};

try {
  const data = await fs.readFile("input", { encoding: "utf8" });
  const originalPathInstructions = data
    .split("")
    // Filter out whitespace at the end of the file
    .filter((value) => value !== "\n");

  console.log(
    "Part one solution:",
    totalPathDistance(PATH, INITIAL_WAYPOINT, originalPathInstructions),
  );

  const maximizedPathInstructions = maximizePathDistance(
    PATH,
    INITIAL_WAYPOINT,
    originalPathInstructions,
  );
  console.log(
    "Part two solution:",
    totalPathDistance(PATH, INITIAL_WAYPOINT, maximizedPathInstructions),
  );
} catch (err) {
  console.error(err);
}
