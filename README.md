# Decentralized Voting (Sepolia + Firebase + MetaMask)

## Prereqs
- Node 20 LTS
- MetaMask
- Firebase project (Auth + Firestore)

## Setup
1) Install deps
```
cd contracts && npm install
cd ../web && npm install
```
2) Set envs
- `contracts/.env` with PRIVATE_KEY and SEPOLIA_URL
- `web/.env.local` with Firebase keys and NEXT_PUBLIC_FACTORY_CONTRACT_ADDRESS

3) Deploy
```
cd contracts
npx hardhat compile
npx hardhat run scripts/deploy.ts --network sepolia
```
4) Start frontend
```
cd ../web
npm run dev
```
