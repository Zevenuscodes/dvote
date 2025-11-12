import { ethers } from "hardhat";

async function main() {
  console.log("🔍 TESTING CONTRACT CONNECTION...\n");

  // Test 1: Check if we can connect to Hardhat node
  try {
    const provider = new ethers.JsonRpcProvider("http://127.0.0.1:8545");
    const network = await provider.getNetwork();
    console.log("✅ Connected to Hardhat node");
    console.log(`   Chain ID: ${network.chainId}`);
    console.log(`   Network Name: ${network.name}`);
  } catch (error) {
    console.log("❌ Cannot connect to Hardhat node");
    console.log("   Make sure 'npx hardhat node' is running");
    return;
  }

  // Test 2: Check if contract exists
  const factoryAddress = "0x5FbDB2315678afecb367f032d93F642f64180aa3";
  try {
    const provider = new ethers.JsonRpcProvider("http://127.0.0.1:8545");
    const code = await provider.getCode(factoryAddress);
    
    if (code === "0x") {
      console.log("❌ Contract NOT deployed at address");
      console.log("   Need to run deployment script");
      return;
    } else {
      console.log("✅ Contract exists at address");
      console.log(`   Address: ${factoryAddress}`);
    }
  } catch (error) {
    console.log("❌ Error checking contract");
    return;
  }

  // Test 3: Try to call contract
  try {
    const factoryAbi = [
      "function getElections() external view returns (address[] memory)",
      "function owner() external view returns (address)"
    ];
    
    const provider = new ethers.JsonRpcProvider("http://127.0.0.1:8545");
    const factory = new ethers.Contract(factoryAddress, factoryAbi, provider);
    
    const elections = await factory.getElections();
    const owner = await factory.owner();
    
    console.log("✅ Contract is working!");
    console.log(`   Owner: ${owner}`);
    console.log(`   Elections count: ${elections.length}`);
    
    if (elections.length > 0) {
      console.log("   Election addresses:");
      elections.forEach((addr, i) => {
        console.log(`     ${i + 1}. ${addr}`);
      });
    }
    
  } catch (error) {
    console.log("❌ Error calling contract functions");
    console.log(`   Error: ${error.message}`);
  }

  console.log("\n🎯 NEXT STEPS:");
  console.log("1. Make sure Hardhat node is running: npx hardhat node");
  console.log("2. Make sure MetaMask is on Hardhat Local network (Chain ID: 31337)");
  console.log("3. Hard refresh browser: Ctrl+Shift+R");
  console.log("4. Check browser console for errors (F12)");
}

main().catch(console.error);

