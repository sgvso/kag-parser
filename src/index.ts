export * from "./consts.ts";
export * from "./parser.ts";
export * from "./types.ts";

import { SHIFT_JIS_DECODER } from "./consts";
import { parseCommand, parseMacro } from "./parser";
import type { Line } from "./types";

export function openScenarioFile(fileName: string) {
  return Bun.file(fileName).arrayBuffer()
    .then(it => SHIFT_JIS_DECODER.decode(it).split("\n"));
}

export async function parseFile(fileName: string) {
  const _lines = await openScenarioFile(fileName);
  const outputLines: Line[] = [];
  for (let i = 0; i < _lines.length; i++) {

    const line = _lines[i]!.trim();
    if (line.length === 0) continue;
    const firstChar = line[0]!;

    switch (firstChar) {
      case '@':
        const macros = parseMacro(_lines.slice(i));
        // console.log(`Found Macro: ${JSON.stringify(macros)}`);
        i += macros[0];
        outputLines.push(macros[1]);
        break;
      case '*':
        // console.debug(`[DEBUG]: ${JSON.stringify(_lines.slice(i - 1))}` + "\n");
        const cmd = parseCommand(_lines.slice(i - 1));
        i += cmd[0];
        outputLines.push(cmd[1]);
        // console.log("\n" + `Found Command: ${JSON.stringify(cmd[1])}` + "\n");
        break;
      case ';':
        // Ignore comments
        break;
      default:
        outputLines.push(line);
        break;
    }
  }
  // console.log(outputLines);
  return outputLines;
}

// parseFile(`${Bun.env["SCENARIO_FILE"] ?? "./SGVSO-Data/scenario/sg1-1a.txt"}`);
