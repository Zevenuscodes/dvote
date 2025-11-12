# Step-by-Step Deployment Checklist

## ✅ Step 1: Start Hardhat Node (Terminal 1)
```bash
cd contracts
npx hardhat node
```

**IMPORTANT:** Keep this terminal open! You should see:
- "Started HTTP and WebSocket JSON-RPC server at http://127.0.0.1:8545/"
- A list of 20 accounts with private keys

## ✅ Step 2: Deploy Contract (Terminal 2 - NEW TERMINAL)
```bash
cd contracts
npx hardhat run scripts/deploy-with-samples.ts --network localhost
```

**You should see:**
- "Deploying ElectionFactory..."
- "✅ ElectionFactory deployed!"
- "📍 Address: 0x..."
- "Creating sample elections..."
- "✅ Created! Address: ..." (5 times)

## ✅ Step 3: Copy the Factory Address
From Terminal 2 output, copy the address that says:
```
📍 Address: 0x...
```

## ✅ Step 4: Update .env.local
Open `web/.env.local` and make sure it has:
```
NEXT_PUBLIC_FACTORY_CONTRACT_ADDRESS=0x...paste_the_address_here...
```

## ✅ Step 5: Restart Frontend
```bash
cd web
npm run dev
```

## 🔍 Troubleshooting

### If you see "Contract Not Found":
1. **Is Hardhat node running?** Check Terminal 1
2. **Did you deploy?** Check Terminal 2 for success message
3. **Is the address correct?** Check `.env.local` matches Terminal 2 output
4. **Restart frontend** after updating `.env.local`

### If Hardhat node stopped:
- Restart it: `cd contracts && npx hardhat node`
- **You MUST redeploy** because the blockchain resets
- Get new address and update `.env.local`

### Quick Test:
After deployment, check Terminal 2 - you should see:
```
✅ Setup Complete!
📝 Add this to your web/.env.local:
NEXT_PUBLIC_FACTORY_CONTRACT_ADDRESS=0x...
📊 Created 5 sample elections
```

If you don't see this, the deployment failed!


