# Deploy with Sample Elections

## Quick Deploy (with pre-made elections)

Run this command to deploy the factory AND create 5 sample elections:

```bash
cd contracts
npx hardhat run scripts/deploy-with-samples.ts --network localhost
```

This will create:
- ✅ 2 LIVE elections (you can vote now!)
- ✅ 2 UPCOMING elections (scheduled for future)
- ✅ 1 ENDED election (to see results)

## Sample Elections Created:

1. **Best Programming Language 2025** (LIVE)
   - Candidates: JavaScript, Python, Rust, Go
   - You can vote on this right away!

2. **Next Project Framework** (UPCOMING)
   - Candidates: React, Vue, Svelte, Angular
   - Starts tomorrow

3. **Team Lunch Location** (ENDED)
   - Candidates: Italian Restaurant, Sushi Place, BBQ Joint, Mexican Food
   - Already finished (to see results)

4. **Best Development Tool** (LIVE)
   - Candidates: VS Code, Cursor, Neovim, JetBrains
   - You can vote on this!

5. **Company Event Theme** (UPCOMING)
   - Candidates: Tech Conference, Beach Party, Mountain Retreat, City Tour
   - Starts in 2 days

## After Deployment:

1. Copy the factory address from the terminal output
2. Add it to `web/.env.local`:
   ```
   NEXT_PUBLIC_FACTORY_CONTRACT_ADDRESS=0x...your_address...
   ```
3. Restart your frontend: `cd web && npm run dev`
4. Go to Admin Dashboard or Voter Dashboard
5. You'll see all 5 elections ready to use!

## If You Want Different Elections:

Edit `contracts/scripts/deploy-with-samples.ts` and modify the `sampleElections` array to change titles, candidates, or dates.


