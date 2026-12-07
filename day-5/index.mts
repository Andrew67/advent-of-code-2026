#!/usr/bin/env node
import fs from "node:fs/promises";

/**
 * Process a microwave button press for a given state and return new state.
 */
const reduce = (state: string, instruction: string): string => {
  const numericState = Number.parseInt(state, 10);
  if (Number.isNaN(numericState))
    throw `Unexpected non-numeric state: ${state}`;

  if (instruction === "[bksp]") {
    if (state.length <= 1) return "0";
    return state.slice(0, -1);
  }
  if (instruction === "[oct]") {
    return numericState.toString(8);
  }
  if (instruction.startsWith("[*")) {
    const operand = Number(instruction.slice(2, -1));
    if (Number.isNaN(operand))
      throw `Unexpected instruction operand: [*${operand}]`;
    return (numericState * operand).toString();
  }
  if (instruction.startsWith("[/")) {
    const operand = Number(instruction.slice(2, -1));
    if (Number.isNaN(operand))
      throw `Unexpected instruction operand: [/${operand}]`;
    return Math.floor(numericState / operand).toString();
  }
  if (instruction.includes("->")) {
    const operatorIndexOf = instruction.indexOf("->");

    const searchNum = instruction.slice(1, operatorIndexOf);
    const replaceNum = instruction.slice(operatorIndexOf + "->".length, -1);
    if (
      searchNum.length === 0 ||
      replaceNum.length === 0 ||
      Number.isNaN(Number(searchNum)) ||
      Number.isNaN(Number(replaceNum))
    )
      throw `Unexpected instruction operand: [${searchNum}->${replaceNum}]`;

    return state.replaceAll(searchNum, replaceNum);
  }

  const operand = instruction.slice(1, -1);
  if (operand.length === 0 || Number.isNaN(operand))
    throw `Unexpected instruction operand: [${operand}]`;
  if (state === "0") return operand;
  return state + operand;
};

/**
 * Process a set of microwave button presses for a given state and return new state.
 */
const reduceMultiple = (
  initialState: string,
  instructions: string[],
): string => {
  return instructions.reduce(
    (state, instruction) => reduce(state, instruction),
    initialState,
  );
};

/**
 * Whether it's an append or replacement from 0 instruction,
 * e.g. `[5]` or `[0->3]`
 */
const canBeFirstInstruction = (instruction: string): boolean => {
  return /^\[(\d+|0->\d+)]$/.test(instruction);
};

/**
 * Given a list of available instructions, returns every possible **meaningful**
 * 0-3 key combination of instructions.
 * Meaningful means all non-empty instruction sets start with an append operation,
 * or a replacement instruction starting with "0" e.g. `[0->3]`,
 * otherwise their reduction collapses back to staying at "0" for a "0" initial state.
 *
 * Note: combinations that produce the same output are still included.
 */
const getInstructionCombinations = (
  availableInstructions: string[],
): string[][] => {
  const combinations: string[][] = [[]];
  // Anchor i to append instructions
  for (let i = 0; i < availableInstructions.length; i++) {
    const operation1 = availableInstructions[i]!;
    if (canBeFirstInstruction(operation1)) {
      combinations.push([operation1]);

      for (let j = 0; j < availableInstructions.length; j++) {
        const operation2 = availableInstructions[j]!;
        combinations.push([operation1, operation2]);

        for (let k = 0; k < availableInstructions.length; k++) {
          const operation3 = availableInstructions[k]!;
          combinations.push([operation1, operation2, operation3]);
        }
      }
    }
  }
  return combinations;
};

const printSortedResults = (results: Map<string, string[]>): void => {
  const sortedResults = results
    .entries()
    .toArray()
    .sort(([a], [b]) => Number(a) - Number(b));
  console.log(sortedResults);
};

try {
  const data = await fs.readFile("input", { encoding: "utf8" });
  const availableButtons = data
    .split(" ")
    // Filter out whitespace at the end of the file
    .map((value) => value.trim());
  const instructionCombinations = getInstructionCombinations(availableButtons);

  const results = new Map<string, string[]>();
  instructionCombinations.forEach((instructions) => {
    const result = reduceMultiple("0", instructions);
    if (!results.has(result)) results.set(result, instructions);
  });
  // console.log(instructionCombinations);
  // printSortedResults(results);
  const total = results.keys().reduce((total, result) => {
    return total + Number(result);
  }, 0);

  console.log("Part one solution:", total);
} catch (err) {
  console.error(err);
}
