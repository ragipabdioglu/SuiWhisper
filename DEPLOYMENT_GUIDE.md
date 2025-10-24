# 🚀 Deployment Guide - Secret Notes on Sui

This guide will walk you through deploying the Secret Notes application to Sui blockchain.

## 📋 Pre-Deployment Checklist

- [ ] Sui CLI installed and configured
- [ ] Wallet created with sufficient SUI tokens
- [ ] Smart contract tested locally
- [ ] Frontend environment configured
- [ ] Slush wallet extension installed

---

## STEP 1: Setup Sui CLI

### Install Sui CLI

```bash
cargo install --locked --git https://github.com/MystenLabs/sui.git --branch testnet sui
```

### Verify Installation

```bash
sui --version
# Should output: sui X.X.X
```

### Create Wallet

```bash
# Create new keypair
sui client new-address ed25519 my-wallet

# Check active address
sui client active-address

# List all addresses
sui client addresses
```

---

## STEP 2: Get Testnet Tokens

### Using CLI

```bash
sui client faucet
```

### Using Discord

1. Join [Sui Discord](https://discord.gg/sui)
2. Go to #testnet-faucet channel
3. Type: `!faucet YOUR_ADDRESS`

### Verify Balance

```bash
sui client gas
```

---

## STEP 3: Build Smart Contract

### Navigate to Contract Directory

```bash
cd project/sui-contracts
```

### Build Contract

```bash
sui move build
```

Expected output:
```
BUILDING secret_notes
Successfully verified dependencies on-chain against source.
```

### Run Tests (Optional but Recommended)

```bash
sui move test
```

All tests should pass:
```
Running Move unit tests
[ PASS    ] 0x0::secret_note_tests::test_create_note_success
[ PASS    ] 0x0::secret_note_tests::test_reveal_note_success
...
Test result: OK. Total tests: 6; passed: 6; failed: 0
```

---

## STEP 4: Deploy to Testnet

### Deploy Command

```bash
sui client publish --gas-budget 100000000
```

### Save Deployment Information

The output will look like this:

```
----- Transaction Digest ----
ABC123XYZ...

----- Transaction Data ----
...

----- Transaction Effects ----
Status : Success
Created Objects:
  - ID: 0x1234567890abcdef... , Owner: Immutable
  - ID: 0xabcdef1234567890... , Owner: Account Address ( 0x... )

----- Events ----
...

----- Object Changes ----
Created Objects:
  - ObjectID: 0x1234567890abcdef...
    Sender: 0x...
    Owner: Immutable
    ObjectType: 0x2::package::UpgradeCap
    Version: 1
    Digest: ...

Published Objects:
  - PackageID: 0xPACKAGE_ID_HERE...  <-- SAVE THIS!
    Version: 1
    Digest: ...
    Modules: secret_note
```

**IMPORTANT**: Save the `PackageID` - you'll need it for the frontend!

### Verify Deployment

```bash
# View package info
sui client object 0xPACKAGE_ID_HERE

# Or check on Sui Explorer
# https://suiexplorer.com/object/0xPACKAGE_ID_HERE?network=testnet
```

---

## STEP 5: Configure Frontend

### Create .env File

```bash
cd ../project
cp .env.example .env
```

### Edit .env

```env
VITE_SUI_NETWORK=testnet
VITE_SUI_PACKAGE_ID=0xPACKAGE_ID_FROM_STEP_4
VITE_SUI_MODULE_NAME=secret_note
```

### Install Dependencies (if not done)

```bash
npm install
```

---

## STEP 6: Test Locally

### Start Development Server

```bash
npm run dev
```

### Test Wallet Connection

1. Open http://localhost:5173
2. Click "Connect Wallet"
3. Select Slush Wallet
4. Approve connection

### Test Note Creation

1. Click "Create New Secret Note"
2. Enter test content
3. Select expiration time
4. Click "Create Note"
5. Sign transaction in wallet
6. Wait for confirmation
7. Copy share URL

### Test Note Viewing

1. Open share URL in new tab/incognito
2. Connect wallet
3. Click "Reveal Secret Note"
4. Sign transaction
5. Verify content displays
6. Verify note is marked as viewed

---

## STEP 7: Deploy Frontend to Production

### Build for Production

```bash
npm run build
```

This creates a `dist/` folder with optimized files.

### Deploy to Vercel

```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel

# Follow prompts:
# - Set up and deploy? Yes
# - Which scope? Your account
# - Link to existing project? No
# - Project name? secret-notes-sui
# - Directory? ./
# - Override settings? No

# Deploy to production
vercel --prod
```

### Deploy to Netlify

```bash
# Install Netlify CLI
npm install -g netlify-cli

# Deploy
netlify deploy

# Follow prompts:
# - Create & configure new site
# - Team: Your team
# - Site name: secret-notes-sui
# - Publish directory: dist

# Deploy to production
netlify deploy --prod
```

### Configure Environment Variables

#### Vercel
1. Go to project settings
2. Navigate to "Environment Variables"
3. Add:
   - `VITE_SUI_NETWORK` = `testnet`
   - `VITE_SUI_PACKAGE_ID` = `0xYOUR_PACKAGE_ID`
   - `VITE_SUI_MODULE_NAME` = `secret_note`

#### Netlify
1. Go to Site settings
2. Navigate to "Build & deploy" > "Environment"
3. Add same variables as above

### Redeploy

After adding environment variables, trigger a new deployment.

---

## STEP 8: Deploy to Mainnet (Production)

### Switch to Mainnet

```bash
sui client switch --env mainnet
```

### Get Mainnet SUI

You'll need real SUI tokens for mainnet deployment:
- Buy from exchanges (Binance, OKX, etc.)
- Transfer to your Sui address

### Deploy Contract to Mainnet

```bash
cd sui-contracts
sui client publish --gas-budget 100000000
```

### Update Frontend Configuration

```env
VITE_SUI_NETWORK=mainnet
VITE_SUI_PACKAGE_ID=0xMAINNET_PACKAGE_ID
VITE_SUI_MODULE_NAME=secret_note
```

### Rebuild and Redeploy Frontend

```bash
npm run build
vercel --prod
# or
netlify deploy --prod
```

---

## 🔍 Verification Checklist

After deployment, verify:

- [ ] Smart contract visible on [Sui Explorer](https://suiexplorer.com/)
- [ ] Frontend loads without errors
- [ ] Wallet connection works
- [ ] Can create notes (transaction succeeds)
- [ ] Can view notes (decryption works)
- [ ] One-time view enforced
- [ ] Expiration works correctly
- [ ] UI responsive on mobile
- [ ] Share URLs work

---

## 📊 Monitoring

### Check Transaction History

```bash
# Get recent transactions
sui client transactions

# Get specific transaction
sui client transaction <DIGEST>
```

### Monitor Gas Usage

```bash
# Check gas objects
sui client gas

# View gas usage per transaction
sui client object <OBJECT_ID>
```

### Sui Explorer

Monitor your package and transactions:
- Testnet: https://suiexplorer.com/?network=testnet
- Mainnet: https://suiexplorer.com/

---

## 🐛 Common Issues

### Issue: "Insufficient gas"

**Solution**:
```bash
# Get more testnet tokens
sui client faucet

# Or increase gas budget
sui client publish --gas-budget 200000000
```

### Issue: "Package not found"

**Solution**:
- Verify Package ID is correct
- Check you're on the right network (testnet/mainnet)
- Ensure .env file is loaded

### Issue: "Transaction failed"

**Solution**:
- Check wallet has sufficient balance
- Verify smart contract is deployed
- Check network connectivity
- Try increasing gas budget

### Issue: "Wallet not connecting"

**Solution**:
- Ensure Slush wallet extension is installed
- Check wallet is unlocked
- Try refreshing the page
- Clear browser cache

---

## 📈 Cost Estimation

### Testnet (Free)
- Deployment: ~0.1 SUI (free from faucet)
- Per transaction: ~0.001 SUI (free from faucet)

### Mainnet (Real Costs)
- Deployment: ~0.1-0.5 SUI (~$0.10-0.50)
- Create note: ~0.001-0.005 SUI (~$0.001-0.005)
- Reveal note: ~0.001-0.005 SUI (~$0.001-0.005)
- Delete note: ~0.001-0.005 SUI (~$0.001-0.005)

*Prices vary based on network congestion and SUI price*

---

## 🔄 Updating the Contract

If you need to update the smart contract:

### Option 1: Publish New Package

```bash
# Make changes to contract
# Build and publish as new package
sui client publish --gas-budget 100000000

# Update frontend with new Package ID
```

### Option 2: Upgrade (Advanced)

Sui supports package upgrades if you set up UpgradeCap correctly. See [Sui Docs](https://docs.sui.io/build/upgrade) for details.

---

## 📞 Support

- **Sui Discord**: https://discord.gg/sui
- **Sui Docs**: https://docs.sui.io/
- **GitHub Issues**: Create an issue in your repo

---

## ✅ Post-Deployment

After successful deployment:

1. **Document Package ID**: Save it in a secure location
2. **Share with Users**: Provide the frontend URL
3. **Monitor Usage**: Check Sui Explorer regularly
4. **Gather Feedback**: Collect user feedback for improvements
5. **Plan Updates**: Schedule regular maintenance and updates

---

**Congratulations! Your Secret Notes app is now live on Sui! 🎉**
