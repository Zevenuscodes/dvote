# Deploying with Remix IDE

## Step 1: Open Remix IDE
1. Go to https://remix.ethereum.org
2. Create a new file called `ElectionFactory.sol` in the `contracts` folder
3. Copy the contents from `contracts/contracts/ElectionFactory.sol`

## Step 2: Add Election Contract
1. Create another file called `Election.sol` in Remix
2. Copy the contents from `contracts/contracts/Election.sol`
3. Make sure both files are in the same folder

## Step 3: Compile
1. Go to the "Solidity Compiler" tab (left sidebar)
2. Select compiler version: `0.8.24` (or compatible)
3. Click "Compile ElectionFactory.sol"
4. Make sure there are no errors

## Step 4: Deploy to Sepolia
1. Go to the "Deploy & Run Transactions" tab
2. Select "Injected Provider - MetaMask" from the Environment dropdown
3. Make sure MetaMask is connected to Sepolia network
4. Select "ElectionFactory" from the contract dropdown
5. Click "Deploy"
6. Confirm the transaction in MetaMask

## Step 5: Get the Contract Address
1. After deployment, you'll see the contract in the "Deployed Contracts" section
2. Copy the contract address (it will look like `0x...`)
3. Add it to `web/.env.local`:
   ```
   NEXT_PUBLIC_FACTORY_CONTRACT_ADDRESS=0x...your_address_here...
   ```

## Important Notes:
- Make sure you have Sepolia ETH in your MetaMask wallet (get from https://sepoliafaucet.com)
- The factory contract will automatically deploy Election contracts when you create elections
- You only need to deploy ElectionFactory once - the frontend will use it to create elections

## Alternative: Deploy Individual Contracts
If you want to test with a single Election contract:
1. Deploy `Election.sol` directly
2. You'll need to provide constructor parameters:
   - `_title`: string (e.g., "Test Election")
   - `_description`: string
   - `_candidates`: array of strings (e.g., ["Candidate 1", "Candidate 2"])
   - `_startTime`: uint256 (Unix timestamp in seconds)
   - `_endTime`: uint256 (Unix timestamp in seconds)
   - `_owner`: address (your wallet address)

However, **using the factory is recommended** because:
- The frontend is designed to work with the factory
- You can create multiple elections easily
- The factory tracks all deployed elections


