import { mkdir, readFile, writeFile } from "node:fs/promises";

const artifacts = [
  ["WorkshopToken", "out/WorkshopToken.sol/WorkshopToken.json"],
  ["WorkshopNFT", "out/WorkshopNFT.sol/WorkshopNFT.json"],
];

await mkdir("src/generated", { recursive: true });

for (const [name, path] of artifacts) {
  const artifact = JSON.parse(await readFile(path, "utf8"));
  const bytecode = artifact.bytecode?.object;
  if (!Array.isArray(artifact.abi) || typeof bytecode !== "string" || bytecode.length === 0) {
    throw new Error(`Foundry artifact for ${name} is missing ABI or bytecode.`);
  }

  await writeFile(
    `src/generated/${name}.json`,
    JSON.stringify({
      abi: artifact.abi,
      bytecode: bytecode.startsWith("0x") ? bytecode : `0x${bytecode}`,
    }, null, 2) + "\n",
  );
}
