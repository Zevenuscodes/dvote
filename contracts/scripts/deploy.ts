import { ethers } from "hardhat";
import * as fs from "fs";
import * as path from "path";

async function main() {
  const signers = await ethers.getSigners();
  const deployerIndex = Number.isFinite(Number(process.env.DEPLOYER_INDEX))
    ? Number(process.env.DEPLOYER_INDEX)
    : 0;
  const deployer = signers[deployerIndex] ?? signers[0];

  console.log("Deploying with:", await deployer.getAddress());
  console.log("Account balance:", (await ethers.provider.getBalance(deployer.address)).toString());

  const Factory = await ethers.getContractFactory("ElectionFactory", deployer);
  console.log("Deploying ElectionFactory...");
  const factory = await Factory.deploy();
  await factory.waitForDeployment();
  const factoryAddress = await factory.getAddress();
  
  console.log("\n✅ ElectionFactory deployed successfully!");
  console.log("📍 Address:", factoryAddress);
  console.log("\n📝 Add this to your web/.env.local:");
  console.log(`NEXT_PUBLIC_FACTORY_CONTRACT_ADDRESS=${factoryAddress}\n`);

  // Write address to web for frontend to read
  const outDir = path.resolve(__dirname, "../../web/lib/contractABI");
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(
    path.join(outDir, "factory-address.json"), 
    JSON.stringify({ address: factoryAddress }, null, 2)
  );
  console.log("✅ Address saved to web/lib/contractABI/factory-address.json");
 
  // Also ensure web/.env.local contains the address for the frontend
  try {
    const webDir = path.resolve(__dirname, "../../web");
    const envPath = path.join(webDir, ".env.local");
    let lines: string[] = [];
    if (fs.existsSync(envPath)) {
      const existing = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
      lines = existing.filter((l) => !l.trim().startsWith("NEXT_PUBLIC_FACTORY_CONTRACT_ADDRESS=") && l.trim() !== "");
    }
    lines.push(`NEXT_PUBLIC_FACTORY_CONTRACT_ADDRESS=${factoryAddress}`);
    fs.writeFileSync(envPath, lines.join("\n") + "\n");
    console.log("✅ Address written to web/.env.local");
  } catch (e) {
    console.warn("⚠️ Failed to write web/.env.local automatically. Please add the address manually if needed.");
  }

  // Copy full ABIs (including events) from Hardhat artifacts to web/lib/contractABI
  try {
    const artifactsRoot = path.resolve(__dirname, "../artifacts/contracts");
    const electionArtifact = path.join(artifactsRoot, "Election.sol", "Election.json");
    const factoryArtifact = path.join(artifactsRoot, "ElectionFactory.sol", "ElectionFactory.json");
    const webAbiDir = path.resolve(__dirname, "../../web/lib/contractABI");
    if (!fs.existsSync(webAbiDir)) fs.mkdirSync(webAbiDir, { recursive: true });

    const electionJson = JSON.parse(fs.readFileSync(electionArtifact, "utf8"));
    const factoryJson = JSON.parse(fs.readFileSync(factoryArtifact, "utf8"));
    // Write only the ABI array to match frontend imports but include events
    fs.writeFileSync(path.join(webAbiDir, "Election.json"), JSON.stringify(electionJson.abi, null, 2));
    fs.writeFileSync(path.join(webAbiDir, "ElectionFactory.json"), JSON.stringify(factoryJson.abi, null, 2));
    console.log("✅ ABIs synced to web/lib/contractABI (include events)");
  } catch (e) {
    console.warn("⚠️ Failed to sync ABIs to web/lib/contractABI:", e);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
