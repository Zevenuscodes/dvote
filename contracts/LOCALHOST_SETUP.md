# Localhost Deployment Guide

## Why Use Localhost?
- ✅ No test coins needed (Hardhat provides fake ETH)
- ✅ Instant transactions (no waiting)
- ✅ Free unlimited testing
- ✅ Perfect for development

## Step 1: Start Hardhat Local Network

Open a terminal and run:
```bash
cd contracts
npx hardhat node
```

This will:
- Start a local blockchain on http://127.0.0.1:8545
- Create 20 test accounts with 10,000 ETH each
- Show you all the private keys and addresses

**Keep this terminal open!** The blockchain runs as long as this is running.

## Step 2: Deploy Contract (In a NEW Terminal)

Open a **second terminal** and run:
```bash
cd contracts
npx hardhat run scripts/deploy.ts --network localhost
```

You'll see:
- The contract address (copy this!)
- It will also save to `web/lib/contractABI/factory-address.json`

## Step 3: Update Frontend

Add the deployed address to `web/.env.local`:
```
NEXT_PUBLIC_FACTORY_CONTRACT_ADDRESS=0x...your_address_from_step_2...
```

## Step 4: Connect MetaMask to Localhost

1. Open MetaMask
2. Click network dropdown → "Add Network" → "Add a network manually"
3. Fill in:
   - **Network Name**: `Hardhat Local`
   - **RPC URL**: `http://127.0.0.1:8545`
   - **Chain ID**: `31337`
   - **Currency Symbol**: `ETH`
   - **Block Explorer**: (leave empty)
4. Click "Save"

## Step 5: Import Test Account to MetaMask

From the Hardhat node terminal, copy one of the private keys (the long hex string).

In MetaMask:
1. Click account icon → "Import Account"
2. Paste the private key
3. Click "Import"

You'll now have 10,000 ETH in MetaMask (fake ETH, but works perfectly for testing!)

## Step 6: Start Frontend

```bash
cd web
npm run dev
```

## Important Notes:

⚠️ **The Hardhat node must be running** for the frontend to work
⚠️ **Restart Hardhat node** = need to redeploy contracts
⚠️ **Localhost only** = contracts don't exist on real networks

## Quick Commands Summary:

Terminal 1 (Keep Running):
```bash
cd contracts
npx hardhat node
```

Terminal 2 (Deploy):
```bash
cd contracts
npx hardhat run scripts/deploy.ts --network localhost
```

Terminal 3 (Frontend):
```bash
cd web
npm run dev
```

## Troubleshooting:

**"Connection refused"**
- Make sure `npx hardhat node` is running in Terminal 1

**"Contract not found"**
- Redeploy: `npx hardhat run scripts/deploy.ts --network localhost`
- Update `.env.local` with new address

**MetaMask can't connect**
- Make sure Hardhat node is running
- Check RPC URL is `http://127.0.0.1:8545`
- Check Chain ID is `31337`


