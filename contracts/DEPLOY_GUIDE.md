# Quick Setup Guide

## Step 1: Create .env file in contracts folder

Create a file named `.env` in the `contracts` folder with:

```
PRIVATE_KEY=your_wallet_private_key_without_0x
SEPOLIA_URL=https://rpc.sepolia.org
```

## Step 2: Get a Sepolia RPC URL (Recommended)

For better reliability, use one of these free services:

### Infura (Recommended)
1. Go to https://infura.io
2. Sign up for free
3. Create a new project
4. Copy the Sepolia endpoint URL
5. Use: `SEPOLIA_URL=https://sepolia.infura.io/v3/YOUR_PROJECT_ID`

### Alchemy
1. Go to https://alchemy.com
2. Sign up for free
3. Create a new app (Sepolia network)
4. Copy the HTTP URL
5. Use: `SEPOLIA_URL=https://eth-sepolia.g.alchemy.com/v2/YOUR_API_KEY`

### Public RPC (Quick Test)
Use the public Sepolia RPC:
```
SEPOLIA_URL=https://rpc.sepolia.org
```

## Step 3: Get Sepolia ETH

You need Sepolia ETH to pay for gas:
1. Go to https://sepoliafaucet.com
2. Enter your wallet address
3. Request test ETH

## Step 4: Deploy

```bash
cd contracts
npx hardhat compile
npx hardhat run scripts/deploy.ts --network sepolia
```


