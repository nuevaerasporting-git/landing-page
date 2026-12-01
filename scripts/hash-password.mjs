#!/usr/bin/env node

import bcrypt from "bcryptjs";
import { StringDecoder } from "node:string_decoder";
import { stdin, stdout } from "node:process";

function readHidden(prompt) {
  if (!stdin.isTTY || typeof stdin.setRawMode !== "function") {
    throw new Error("Run this command in an interactive terminal.");
  }

  stdout.write(prompt);
  stdin.setRawMode(true);
  stdin.resume();

  return new Promise((resolve, reject) => {
    const decoder = new StringDecoder("utf8");
    let value = "";

    function finish(error) {
      stdin.off("data", onData);
      stdin.setRawMode(false);
      stdin.pause();
      stdout.write("\n");
      if (error) reject(error);
      else resolve(value);
    }

    function onData(buffer) {
      for (const character of decoder.write(buffer)) {
        if (character === "\u0003" || character === "\u0004") {
          finish(new Error("Password input cancelled."));
          return;
        }
        if (character === "\r" || character === "\n") {
          finish();
          return;
        }
        if (character === "\u007f" || character === "\b") {
          value = Array.from(value).slice(0, -1).join("");
        } else if (character >= " ") {
          value += character;
        }
      }
    }

    stdin.on("data", onData);
  });
}

async function main() {
  const password = await readHidden("Contraseña nueva: ");
  const confirmation = await readHidden("Repetí la contraseña: ");
  if (password !== confirmation) {
    throw new Error("Las contraseñas no coinciden.");
  }
  if (
    Array.from(password).length < 12 ||
    Buffer.byteLength(password, "utf8") > 72
  ) {
    throw new Error(
      "Usá al menos 12 caracteres y no más de 72 bytes UTF-8.",
    );
  }

  console.log(await bcrypt.hash(password, 12));
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : "No se pudo generar el hash.");
  process.exitCode = 1;
});
