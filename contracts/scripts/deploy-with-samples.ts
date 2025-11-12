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

  // Deploy Factory
  const Factory = await ethers.getContractFactory("ElectionFactory", deployer);
  console.log("\n📦 Deploying ElectionFactory...");
  const factory = await Factory.deploy();
  await factory.waitForDeployment();
  const factoryAddress = await factory.getAddress();
  
  console.log("✅ ElectionFactory deployed!");
  console.log("📍 Address:", factoryAddress);

  // Create sample elections
  const now = Math.floor(Date.now() / 1000);
  
  const sampleElections = [
    {
      title: "Best Programming Language 2025",
      description: "Vote for your favorite programming language",
      candidates: ["JavaScript", "Python", "Rust", "Go"],
      startTime: now - 86400, // Started 1 day ago (LIVE)
      endTime: now + 86400 * 7, // Ends in 7 days
    },
    {
      title: "Next Project Framework",
      description: "Which framework should we use for the next project?",
      candidates: ["React", "Vue", "Svelte", "Angular"],
      startTime: now + 86400, // Starts tomorrow (UPCOMING)
      endTime: now + 86400 * 8,
    },
    {
      title: "Team Lunch Location",
      description: "Where should we have our team lunch?",
      candidates: ["Italian Restaurant", "Sushi Place", "BBQ Joint", "Mexican Food"],
      startTime: now - 86400 * 14, // Started 2 weeks ago (ENDED)
      endTime: now - 86400 * 7, // Ended 1 week ago
    },
    {
      title: "Best Development Tool",
      description: "What's your favorite development tool?",
      candidates: ["VS Code", "Cursor", "Neovim", "JetBrains"],
      startTime: now - 3600, // Started 1 hour ago (LIVE)
      endTime: now + 86400 * 3, // Ends in 3 days
    },
    {
      title: "Company Event Theme",
      description: "Choose the theme for our annual company event",
      candidates: ["Tech Conference", "Beach Party", "Mountain Retreat", "City Tour"],
      startTime: now + 86400 * 2, // Starts in 2 days (UPCOMING)
      endTime: now + 86400 * 10,
    },
  ];

  console.log("\n🎯 Creating sample elections...\n");

  const electionAddresses: string[] = [];

  for (let i = 0; i < sampleElections.length; i++) {
    const election = sampleElections[i];
    try {
      console.log(`Creating election ${i + 1}/${sampleElections.length}: "${election.title}"`);
      
      const tx = await factory.createElection(
        election.title,
        election.description,
        election.candidates,
        election.startTime,
        election.endTime
      );
      
      const receipt = await tx.wait();
      
      // Get the election address from the event
      const event = receipt.logs.find((log: any) => {
        try {
          const parsed = factory.interface.parseLog(log);
          return parsed && parsed.name === "ElectionCreated";
        } catch {
          return false;
        }
      });

      let electionAddress: string;
      if (event) {
        const parsed = factory.interface.parseLog(event);
        electionAddress = parsed?.args[0];
      } else {
        // Fallback: call getElections to get the last one
        const elections = await factory.getElections();
        electionAddress = elections[elections.length - 1];
      }
      
      electionAddresses.push(electionAddress);
      
      const status = election.startTime > now ? "UPCOMING" : 
                    election.endTime < now ? "ENDED" : "LIVE";
      
      console.log(`  ✅ Created! Address: ${electionAddress}`);
      console.log(`  📊 Status: ${status}`);
      console.log(`  👥 Candidates: ${election.candidates.join(", ")}\n`);
    } catch (error: any) {
      console.error(`  ❌ Failed to create election: ${error.message}\n`);
    }
  }

  // Write factory address
  const outDir = path.resolve(__dirname, "../../web/lib/contractABI");
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
  
  fs.writeFileSync(
    path.join(outDir, "factory-address.json"), 
    JSON.stringify({ address: factoryAddress }, null, 2)
  );

  // Write election addresses
  fs.writeFileSync(
    path.join(outDir, "sample-elections.json"), 
    JSON.stringify({ elections: electionAddresses }, null, 2)
  );

  console.log("\n✅ Setup Complete!");
  console.log("\n📝 Add this to your web/.env.local:");
  console.log(`NEXT_PUBLIC_FACTORY_CONTRACT_ADDRESS=${factoryAddress}\n`);
  console.log(`📊 Created ${electionAddresses.length} sample elections`);
  console.log("   - 2 LIVE elections");
  console.log("   - 2 UPCOMING elections");
  console.log("   - 1 ENDED election");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

