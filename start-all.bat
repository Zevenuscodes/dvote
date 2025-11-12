@echo off
echo 🚀 Starting Local (for testing)
start cmd /k "cd contracts && npx hardhat node"
timeout /t 5
start cmd /k "cd contracts && npx hardhat run scripts/deploy.ts --network localhost"
start cmd /k "cd web && npm run dev"
