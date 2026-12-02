import { spawn } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { stdin as input, stdout as output } from "node:process";
import { createInterface, emitKeypressEvents } from "node:readline";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const lastDayPath = join(root, ".last-day");

function loadLastDay(): string {
  try {
    return readFileSync(lastDayPath, "utf8").trim();
  } catch {
    return "";
  }
}

function saveLastDay(day: number) {
  writeFileSync(lastDayPath, String(day));
}

function askDay(defaultDay: string): Promise<string> {
  return new Promise((resolve) => {
    const rl = createInterface({ input, output, terminal: true });
    let settled = false;
    let replaced = defaultDay.length === 0;

    const finish = (value: string) => {
      if (settled) return;
      settled = true;
      input.off("keypress", onKeypress);
      rl.close();
      resolve(value.trim());
    };

    const onKeypress = (
      str: string | undefined,
      key: { name?: string; ctrl?: boolean; meta?: boolean },
    ) => {
      if (settled || replaced) return;
      if (key.ctrl || key.meta) return;
      if (
        key.name === "return" ||
        key.name === "enter" ||
        key.name === "backspace" ||
        key.name === "delete" ||
        key.name === "left" ||
        key.name === "right" ||
        key.name === "up" ||
        key.name === "down" ||
        key.name === "home" ||
        key.name === "end"
      ) {
        replaced = true;
        return;
      }
      if (!str) return;

      replaced = true;
      rl.write("", { ctrl: true, name: "u" });
      rl.write(str);
    };

    emitKeypressEvents(input, rl);
    rl.question("Day: ", finish);
    if (defaultDay) {
      rl.write(defaultDay);
    }
    input.on("keypress", onKeypress);
  });
}

const answer = await askDay(loadLastDay());
const day = Number.parseInt(answer, 10);
if (!Number.isInteger(day) || day < 1) {
  console.error("Enter a positive day number");
  process.exit(1);
}

const file = `src/day${String(day).padStart(2, "0")}.ts`;
if (!existsSync(file)) {
  console.error(`No file at ${file}`);
  process.exit(1);
}

saveLastDay(day);

const child = spawn("tsx", [file], { stdio: "inherit", shell: true });
child.on("exit", (code) => process.exit(code ?? 1));
