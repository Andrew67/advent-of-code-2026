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

const totalPathDistance = (path, pathInstructions) => {
  let currentWaypoint = INITIAL_WAYPOINT;
  let totalDistance = 0;
  pathInstructions.forEach((nextWaypoint) => {
    totalDistance += distanceFromWaypoint(path, currentWaypoint, nextWaypoint);
    currentWaypoint = nextWaypoint;
  });
  return totalDistance;
};

try {
  const data = await fs.readFile("input", { encoding: "utf8" });
  const originalPathInstructions = data
    .split("")
    // Filter out whitespace at the end of the file
    .filter((value) => value !== "\n");

  console.log(
    "Part one solution:",
    totalPathDistance(PATH, originalPathInstructions),
  );
} catch (err) {
  console.error(err);
}
