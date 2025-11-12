# Localhost Setup - No Test Coins Needed!

## Quick Start (3 Steps)

### Step 1: Start Hardhat Local Network
Open Terminal 1 and run:
```bash
cd contracts
npx hardhat node
```

This starts a local blockchain with 20 test accounts, each with 10,000 fake ETH.

**Keep this terminal running!**

### Step 2: Deploy Contract
Open Terminal 2 (new terminal) and run:
```bash
cd contracts
npx hardhat run scripts/deploy.ts --network localhost
```

Copy the contract address it shows!

### Step 3: Update Frontend
Add the address to `web/.env.local`:
```
NEXT_PUBLIC_FACTORY_CONTRACT_ADDRESS=0x...paste_address_here...
```

Then start frontend:
```bash
cd web
npm run dev
```

## Connect MetaMask to Localhost

1. **Add Localhost Network to MetaMask:**
   - Open MetaMask
   - Click network dropdown → "Add Network" → "Add a network manually"
   - Fill in:
     - Network Name: `Hardhat Local`
     - RPC URL: `http://127.0.0.1:8545`
     - Chain ID: `31337`
     - Currency Symbol: `ETH`
   - Click "Save"

2. **Import Test Account:**
   - In the Hardhat node terminal, you'll see private keys
   - Copy one (the long hex string starting with `0x`)
   - In MetaMask: Account icon → "Import Account" → Paste private key
   - You'll have 10,000 ETH! (fake, but works for testing)

## That's It!

✅ No test coins needed
✅ Instant transactions
✅ Unlimited testing
✅ Free!

**Remember:** Keep Terminal 1 (`npx hardhat node`) running while testing!


