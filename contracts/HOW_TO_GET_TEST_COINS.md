# How to Get Sepolia Testnet ETH (Test Coins)

## Quick Faucets (No Sign-up Required)

### 1. Sepolia Faucet (Recommended)
- **URL**: https://sepoliafaucet.com
- **Amount**: 0.5 ETH per request
- **Requirements**: Just your wallet address
- **Steps**:
  1. Connect your MetaMask wallet
  2. Copy your wallet address
  3. Paste it on the faucet website
  4. Click "Send Me ETH"
  5. Wait a few minutes for the transaction to complete

### 2. Alchemy Sepolia Faucet
- **URL**: https://sepoliafaucet.com (powered by Alchemy)
- **Amount**: 0.5 ETH per day
- **Requirements**: Alchemy account (free sign-up)
- **Steps**:
  1. Sign up at https://alchemy.com (free)
  2. Go to the faucet
  3. Connect your wallet or paste address
  4. Request test ETH

### 3. Infura Sepolia Faucet
- **URL**: https://www.infura.io/faucet/sepolia
- **Amount**: Varies
- **Requirements**: Infura account (free sign-up)
- **Steps**:
  1. Sign up at https://infura.io (free)
  2. Go to the faucet
  3. Enter your wallet address
  4. Request test ETH

### 4. QuickNode Faucet
- **URL**: https://faucet.quicknode.com/ethereum/sepolia
- **Amount**: 0.1 ETH per request
- **Requirements**: Twitter/X account
- **Steps**:
  1. Connect your Twitter/X account
  2. Enter your wallet address
  3. Complete captcha
  4. Request test ETH

## Step-by-Step Guide (Easiest Method)

### Using Sepolia Faucet:

1. **Open MetaMask**
   - Make sure you're on Sepolia network
   - If not, add Sepolia:
     - Click network dropdown
     - Click "Add Network"
     - Network Name: `Sepolia`
     - RPC URL: `https://rpc.sepolia.org`
     - Chain ID: `11155111`
     - Currency Symbol: `ETH`
     - Block Explorer: `https://sepolia.etherscan.io`

2. **Copy Your Wallet Address**
   - Click on your account name in MetaMask
   - Click to copy your address (starts with `0x...`)

3. **Go to Faucet**
   - Visit https://sepoliafaucet.com
   - Paste your wallet address
   - Click "Send Me ETH"

4. **Wait**
   - Usually takes 1-5 minutes
   - Check MetaMask or https://sepolia.etherscan.io

## How Much Do You Need?

- **Deploying ElectionFactory**: ~0.001 - 0.01 ETH
- **Creating Elections**: ~0.001 - 0.005 ETH each
- **Voting**: ~0.0001 - 0.001 ETH per vote

**0.5 ETH from faucets is more than enough** for testing!

## Troubleshooting

### "Faucet is empty" or "Rate limited"
- Try a different faucet
- Wait 24 hours and try again
- Use multiple faucets if needed

### "Transaction pending"
- This is normal, wait 5-10 minutes
- Check on https://sepolia.etherscan.io

### "Invalid address"
- Make sure you copied the full address (42 characters starting with `0x`)
- Ensure you're using Sepolia network address

## Verify You Received ETH

1. Open MetaMask
2. Make sure you're on Sepolia network
3. Check your balance (should show Sepolia ETH)
4. Or check on https://sepolia.etherscan.io by entering your address

## Alternative: Use Local Hardhat Network

If faucets are slow, you can test locally:

```bash
cd contracts
npx hardhat node
```

This gives you 20 test accounts with 10,000 ETH each (local only, not on Sepolia).


