# Troubleshooting MetaMask Localhost Connection

## Issue: Balance Shows $0.00

### Check These:

1. **Is Hardhat Node Running?**
   - Make sure `npx hardhat node` is still running in Terminal 1
   - If not, restart it: `cd contracts && npx hardhat node`

2. **Are You on Hardhat Local Network?**
   - In MetaMask, check the network dropdown
   - Should say "Hardhat Local" (not Sepolia or Mainnet)
   - If not added, add it:
     - Network Name: `Hardhat Local`
     - RPC URL: `http://127.0.0.1:8545`
     - Chain ID: `31337`
     - Currency: `ETH`

3. **Did You Import the Correct Account?**
   - Check the Hardhat node terminal
   - Copy the private key again (without 0x)
   - In MetaMask: Account icon → "Import Account"
   - Paste the private key
   - The address should match one from Hardhat terminal

4. **Refresh MetaMask**
   - Sometimes MetaMask needs a refresh
   - Click the account icon → "Refresh"

5. **Check Account Address**
   - In Hardhat terminal, you'll see addresses like:
     ```
     Account #0: 0x5FbDB2315678afecb367f032d93F642f64180aa3 (10000 ETH)
     ```
   - Make sure the address in MetaMask matches one of these

## Quick Fix Steps:

1. **Restart Hardhat Node:**
   ```bash
   cd contracts
   npx hardhat node
   ```

2. **Copy Private Key from Terminal:**
   - Look for: `Private Key: 0x...`
   - Copy the ENTIRE key (including 0x is OK, MetaMask will handle it)

3. **Import to MetaMask:**
   - Account icon → Import Account
   - Paste private key
   - Click Import

4. **Switch to Hardhat Local Network:**
   - Network dropdown → Hardhat Local

5. **Check Balance:**
   - Should show 10,000 ETH

## If Still Not Working:

Try importing Account #0 (first account) - it's usually the most reliable:
- Copy the private key for Account #0 from Hardhat terminal
- Import to MetaMask
- Should show 10,000 ETH immediately


