import fs from "node:fs";
import path from "node:path";

const srcDir = path.join(process.cwd(), "node_modules", "stockfish", "bin");
const dstDir = path.join(process.cwd(), "public", "stockfish");

fs.mkdirSync(dstDir, { recursive: true });

const files = [
  "stockfish-19-lite-single.js",
  "stockfish-19-lite-single.wasm",
];

for (const file of files) {
  const from = path.join(srcDir, file);
  const to = path.join(dstDir, file);
  if (!fs.existsSync(from)) {
    throw new Error(`Missing Stockfish file: ${from}`);
  }
  fs.copyFileSync(from, to);
  console.log(`Copied ${file} -> public/stockfish/${file}`);
}
