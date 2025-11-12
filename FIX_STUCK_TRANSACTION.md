# Fix Stuck Transaction on Localhost

## Quick Fixes:

### Option 1: Cancel Transaction in MetaMask
1. Click on the pending transaction in MetaMask
2. Click "Cancel" button
3. If Cancel doesn't work, try "Speed Up" then cancel

### Option 2: Reset MetaMask Account (Recommended)
1. In MetaMask: Settings → Advanced
2. Scroll down to "Reset Account"
3. Click "Reset Account"
4. This clears all pending transactions
5. Try your transaction again

### Option 3: Restart Hardhat Node
1. Stop the Hardhat node (Ctrl+C in Terminal 1)
2. Restart it: `npx hardhat node`
3. This clears the blockchain state
4. You'll need to redeploy contracts

### Option 4: Check Hardhat Node Status
Make sure the Hardhat node terminal shows it's running and processing blocks.

## Most Common Cause:
The Hardhat node might have stopped or crashed. Check Terminal 1 where you ran `npx hardhat node`.

## Quick Steps:
1. **Reset MetaMask Account** (fastest fix)
2. **Restart Hardhat Node** if needed
3. **Redeploy Contract** if you restarted Hardhat
4. **Try Transaction Again**


