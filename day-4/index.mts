#!/usr/bin/env node
import fs from "node:fs/promises";

// const COLORS = ["r", "o", "y", "b", "g", "v"] as const;

/**
 * Strip consecutive "?" at the end of the barcodes!
 * They don't matter since pattern repeats cut off at the same length,
 * e.g. "rgbrgbr" and "rgbrgbr???" can be matched with any number of "?"
 *
 * Strip consecutive "?" at the start of the barcodes!
 * They don't matter since pattern can start with the end to reach back around,
 * e.g. "bg?v" = "bgbv", "?bg?v" = "vgbg", "??bg?v" = "bvbg", "???bg?v" = "gbvb"
 *
 * Mutates the input array in-place
 */
const trimConsecutiveWildcards = (codes: string[]) => {
  while (codes.at(-1) === "?") {
    codes.pop();
  }

  while (codes.at(0) === "?") {
    codes.shift();
  }
};

/**
 * Whether two sets of codes are equal, keeping in mind that
 * a "?" on either side is a wildcard and fits.
 * If `codes2` is shorter, it's treated as padded with "?" at the end.
 */
const areCodesEqual = (codes1: string[], codes2: string[]): boolean => {
  for (let i = 0; i < codes1.length; i++) {
    if (i >= codes2.length) continue;
    if (codes1[i] === "?" || codes2[i] === "?") continue;
    if (codes1[i] !== codes2[i]) return false;
  }
  return true;
};

/**
 * Assuming the two sets of codes are equal, replaces any "?" wildcards in
 * `codes1` with the character in `codes2`, allowing stricter checks in
 * future comparisons.
 * e.g. "o?" and "?v" becomes "ov" so a check against "?y" fails.
 */
const mergeCodes = (codes1: string[], codes2: string[]): void => {
  for (let i = 0; i < codes1.length; i++) {
    if (i >= codes2.length) break;
    if (codes1[i] === "?") codes1[i] = codes2[i]!;
  }
};

const minRequiredInstructions = (barcode: string): number => {
  const codes = barcode.split("");
  trimConsecutiveWildcards(codes);

  // Cover cases like all "?" or a single letter
  if (codes.length <= 1) return 1;

  // Cover mix of "?" and same letter
  const uniqueColors = new Set();
  codes.forEach((letter) => {
    if (letter !== "?") uniqueColors.add(letter);
  });
  if (uniqueColors.size <= 1) return 1;

  // Start scanning, does the set of letters fit into the next set?
  // e.g. "rgbrgbrgb", does "rg" fit into the next two? No, next is "br"
  // So then does "rgb" fit into the next 3? Yes! Next 3? Yes!
  let candidateCodes = codes.slice(0, 2);
  for (let i = 2; i < codes.length;) {
    const nextCodes = codes.slice(i, i + candidateCodes.length);
    const _areCodesEqual = areCodesEqual(candidateCodes, nextCodes);
    // console.log("Comparing:", candidateCodes, nextCodes, _areCodesEqual);

    if (!_areCodesEqual) {
      // Restart the matching process when having to add to the candidates.
      // We re-slice from the original codes to put any "?" wildcards back in.
      // Relevant sample: "v??v?b?g" solution should be "vgb" (3).
      // If keeping merge from below, "v?" and "?v" became "vv" then "vvb" and
      // failed to find the shortest solution.
      candidateCodes = codes.slice(0, candidateCodes.length + 1);
      i = candidateCodes.length;
    } else {
      // Move to the next possible match set,
      // replacing "?" wildcards with exact characters as matches succeed.
      // e.g. "o??b" -> "o?" matches "?b", becomes "ob", then checks with next 2 characters.
      mergeCodes(candidateCodes, nextCodes);
      i += candidateCodes.length;
    }
  }

  return candidateCodes.length;
};

const totalRequiredInstructions = (barcodes: string[]): number => {
  let total = 0;
  barcodes.forEach((barcode) => {
    const value = minRequiredInstructions(barcode);
    // console.log(barcode, value);
    total += value;
  });
  return total;
};

try {
  const data = await fs.readFile("input", { encoding: "utf8" });
  const barcodes = data
    .split("\n")
    // Filter out whitespace at the end of the file
    .filter((value) => value !== "");

  console.log("Part one solution:", totalRequiredInstructions(barcodes));

  // Part two re-uses the logic but creates one big barcode
  const combinedBarcode = barcodes.join("");
  console.log(
    "Part two solution:",
    totalRequiredInstructions([combinedBarcode]),
  );
} catch (err) {
  console.error(err);
}
