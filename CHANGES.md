# Changes Required for Sepolia Testnet Deployment

This document outlines all the changes needed to deploy the PharmaTrace smart contract to Sepolia testnet instead of using a local Ganache network.

## Overview

The main differences between Ganache (local) and Sepolia (testnet) deployment:
- **Ganache**: Local blockchain, no real ETH needed, instant transactions
- **Sepolia**: Public testnet, requires test ETH, real network delays, requires RPC provider (Infura/Alchemy)

---

## 1. Dependencies

### 1.1 Install Required Packages

Add the following packages to `package.json` (root directory):

```json
{
  "dependencies": {
    "truffle": "^5.7.3",
    "@truffle/hdwallet-provider": "^2.1.15",
    "dotenv": "^16.3.1"
  }
}
```

**Why:**
- `@truffle/hdwallet-provider`: Allows Truffle to connect to remote networks (Sepolia) using a wallet mnemonic
- `dotenv`: Securely loads environment variables (mnemonic, API keys) from `.env` file

**Action:** Run `npm install` after updating `package.json`

---

## 2. Configuration Files

### 2.1 Update `truffle-config.js`

**Current State:**
- Only has `development` network configured for Ganache
- HDWalletProvider is commented out

**Changes Needed:**

1. **Uncomment and update HDWalletProvider import:**
   ```javascript
   const HDWalletProvider = require('@truffle/hdwallet-provider');
   require('dotenv').config();
   ```

2. **Add Sepolia network configuration:**
   ```javascript
   networks: {
     development: {
       host: "127.0.0.1",
       port: 7545,
       network_id: "*",
     },
     sepolia: {
       provider: () => new HDWalletProvider(
         process.env.MNEMONIC,
         `https://sepolia.infura.io/v3/${process.env.INFURA_PROJECT_ID}`
       ),
       network_id: 11155111,  // Sepolia's network id
       gas: 5500000,          // Gas limit
       gasPrice: 20000000000, // 20 gwei (in wei)
       confirmations: 2,      // # of confs to wait between deployments
       timeoutBlocks: 200,    // # of blocks before a deployment times out
       skipDryRun: true       // Skip dry run before migrations
     },
   }
   ```

**Alternative RPC Providers:**
- **Alchemy**: Replace Infura URL with `https://eth-sepolia.g.alchemy.com/v2/${process.env.ALCHEMY_API_KEY}`
- **Public RPC**: Can use public endpoints, but less reliable

---

### 2.2 Create `.env` File

Create a new `.env` file in the root directory with the following variables:

```env
MNEMONIC=your twelve word mnemonic phrase here
INFURA_PROJECT_ID=your_infura_project_id_here
```

**Security Notes:**
- **NEVER commit this file to Git**
- The mnemonic gives full access to your wallet - keep it secret
- Use a separate wallet for testing, not your main wallet

**How to get these values:**
1. **MNEMONIC**: 
   - If you have MetaMask: Settings → Security & Privacy → Reveal Seed Phrase
   - Or create a new wallet specifically for testing
   - Format: `word1 word2 word3 ... word12`

2. **INFURA_PROJECT_ID**:
   - Go to https://infura.io/register
   - Create a free account
   - Create a new project
   - Select "Ethereum" network
   - Copy the "Project ID" (not the secret key)

---

### 2.3 Update `.gitignore`

Add the following lines to `.gitignore` to ensure sensitive files are not committed:

```
# Environment variables
.env
.env.local
.secret
```

**Current `.gitignore` already has some `.env` patterns, but ensure `.env` (root level) is explicitly listed.**

---

## 3. Frontend Code Changes

### 3.1 Update Deprecated MetaMask API

**Current Code (Deprecated):**
```javascript
await window.ethereum.enable();
```

**Updated Code:**
```javascript
await window.ethereum.request({ method: 'eth_requestAccounts' });
```

**Files to Update:**
- `client/src/AddMed.js` (line 22)
- `client/src/Supply.js` (line 21)
- `client/src/AssignRoles.js` (line 33)
- `client/src/Track.js` (line 33)

**Why:** `ethereum.enable()` is deprecated. Modern MetaMask requires `eth_requestAccounts`.

---

### 3.2 Network Detection (Optional Enhancement)

The current code already dynamically detects the network ID, which is good. However, you may want to add network validation:

```javascript
const networkId = await web3.eth.net.getId();
if (networkId !== 11155111) {
  window.alert("Please switch to Sepolia testnet in MetaMask");
  return;
}
```

**Note:** This is optional - the current code will show an alert if the contract isn't deployed to the current network anyway.

---

## 4. Deployment Process Changes

### 4.1 Prerequisites

Before deploying to Sepolia:

1. **Get Sepolia ETH:**
   - Use a Sepolia faucet: https://sepoliafaucet.com/ or https://faucet.quicknode.com/ethereum/sepolia
   - You'll need ETH to pay for gas fees (deployment typically costs ~0.01-0.05 ETH)

2. **Ensure your wallet has Sepolia ETH:**
   - The account derived from your mnemonic must have Sepolia ETH
   - Check balance on https://sepolia.etherscan.io/

### 4.2 Deployment Commands

**Old (Ganache):**
```bash
truffle compile
truffle migrate
```

**New (Sepolia):**
```bash
truffle compile
truffle migrate --network sepolia
```

**What happens:**
- Truffle will compile your contracts
- Connect to Sepolia via Infura using your mnemonic
- Deploy the contract (this takes 1-2 minutes)
- Update `client/src/artifacts/PharmaTrace.json` with the new contract address

### 4.3 Verify Deployment

After deployment, verify:
1. Check the contract address in the terminal output
2. Visit `https://sepolia.etherscan.io/address/YOUR_CONTRACT_ADDRESS`
3. Verify the contract is deployed and has code

---

## 5. MetaMask Configuration

### 5.1 Add Sepolia Network to MetaMask

Users need to add Sepolia testnet to MetaMask:

**Network Details:**
- **Network Name:** Sepolia
- **New RPC URL:** `https://sepolia.infura.io/v3/YOUR_INFURA_PROJECT_ID` (or use public RPC)
- **Chain ID:** `11155111`
- **Currency Symbol:** `ETH`
- **Block Explorer URL:** `https://sepolia.etherscan.io`

**How to add:**
1. MetaMask → Settings → Networks → Add Network
2. Enter the details above
3. Save

### 5.2 Get Test ETH

Users need Sepolia ETH to interact with the contract:
- Use faucets: https://sepoliafaucet.com/
- Or request from team members who have Sepolia ETH

---

## 6. README Updates

Update `README.md` to include Sepolia deployment instructions:

### 6.1 Add New Section

Add a section after the Ganache setup:

```markdown
### Alternative: Deploy to Sepolia Testnet

1. **Install Dependencies:**
   ```bash
   npm install
   ```

2. **Set Up Environment Variables:**
   - Create a `.env` file in the root directory
   - Add your mnemonic and Infura project ID (see `.env.example`)

3. **Get Sepolia ETH:**
   - Visit a Sepolia faucet and request test ETH
   - Ensure your wallet has at least 0.01 ETH

4. **Deploy to Sepolia:**
   ```bash
   truffle compile
   truffle migrate --network sepolia
   ```

5. **Configure MetaMask:**
   - Add Sepolia network (Chain ID: 11155111)
   - Switch to Sepolia network
   - Ensure you have Sepolia ETH in your wallet
```

---

## 7. Testing Considerations

### 7.1 Transaction Delays

- **Ganache:** Instant transactions
- **Sepolia:** 12-15 seconds per block, transactions may take 1-2 minutes

### 7.2 Gas Costs

- **Ganache:** Free (fake ETH)
- **Sepolia:** Real gas costs (paid in test ETH)
- Monitor gas prices: https://sepolia.etherscan.io/gastracker

### 7.3 Error Handling

Add better error handling for network issues:
```javascript
try {
  const receipt = await SupplyChain.methods
    .createDrugBatch(MedName, MedDes)
    .send({ from: currentaccount });
  // ...
} catch (err) {
  if (err.message.includes('insufficient funds')) {
    alert('Insufficient Sepolia ETH. Please get test ETH from a faucet.');
  } else {
    console.error(err);
    alert('Transaction failed. Check console for details.');
  }
}
```

---

## 8. File Structure After Changes

```
medical-supply-chain/
├── .env                    # NEW - Environment variables (DO NOT COMMIT)
├── .env.example            # NEW - Template for .env (CAN COMMIT)
├── .gitignore              # UPDATED - Add .env
├── package.json            # UPDATED - Add dependencies
├── truffle-config.js       # UPDATED - Add Sepolia network
├── migrations/
│   └── 2_deploy_contracts.js
├── contracts/
│   └── PharmaTrace.sol
└── client/
    └── src/
        ├── AddMed.js       # UPDATED - Fix deprecated API
        ├── Supply.js       # UPDATED - Fix deprecated API
        ├── AssignRoles.js  # UPDATED - Fix deprecated API
        └── Track.js        # UPDATED - Fix deprecated API
```

---

## 9. Summary Checklist

- [ ] Install `@truffle/hdwallet-provider` and `dotenv`
- [ ] Update `truffle-config.js` with Sepolia network
- [ ] Create `.env` file with mnemonic and Infura project ID
- [ ] Update `.gitignore` to exclude `.env`
- [ ] Replace `window.ethereum.enable()` with `window.ethereum.request()`
- [ ] Get Sepolia ETH from a faucet
- [ ] Deploy contract: `truffle migrate --network sepolia`
- [ ] Verify contract on Sepolia Etherscan
- [ ] Update README with Sepolia instructions
- [ ] Test UI with Sepolia network in MetaMask

---

## 10. Troubleshooting

### Common Issues:

1. **"Insufficient funds" error:**
   - Get more Sepolia ETH from a faucet
   - Check your wallet balance on Sepolia Etherscan

2. **"Network ID mismatch" error:**
   - Ensure MetaMask is on Sepolia network (Chain ID: 11155111)
   - Verify contract was deployed to Sepolia

3. **"Contract not deployed to current network":**
   - The contract address in artifacts doesn't match the current network
   - Re-run `truffle migrate --network sepolia`
   - Clear browser cache and reload

4. **"Provider not set" error:**
   - Check `.env` file exists and has correct values
   - Verify `dotenv` is installed and loaded in `truffle-config.js`

5. **Slow transactions:**
   - Normal for testnets - wait 1-2 minutes
   - Check transaction status on Etherscan

---

## 11. Additional Notes

### 11.1 Gas Price Optimization

You can adjust gas prices in `truffle-config.js`:
- Lower gas price = cheaper but slower
- Higher gas price = faster but more expensive
- Check current gas prices: https://sepolia.etherscan.io/gastracker

### 11.2 Using Alchemy Instead of Infura

If you prefer Alchemy:
1. Sign up at https://www.alchemy.com/
2. Create an app for Sepolia
3. Update `truffle-config.js`:
   ```javascript
   provider: () => new HDWalletProvider(
     process.env.MNEMONIC,
     `https://eth-sepolia.g.alchemy.com/v2/${process.env.ALCHEMY_API_KEY}`
   ),
   ```

### 11.3 Contract Verification

After deployment, verify your contract on Etherscan:
```bash
truffle run verify PharmaTrace@CONTRACT_ADDRESS --network sepolia
```
(Requires `truffle-plugin-verify` package)

---

## 12. Cost Estimates

- **Contract Deployment:** ~0.01-0.05 ETH (one-time)
- **Register Participant:** ~0.001-0.005 ETH per participant
- **Create Drug Batch:** ~0.002-0.01 ETH per batch
- **Process Batch Stage:** ~0.001-0.005 ETH per transaction

**Total for full workflow:** ~0.05-0.1 ETH (testnet, so free test ETH)

---

## 13. Alternative: Deploying with Remix IDE

If you prefer to deploy using Remix IDE instead of Truffle, here's how to do it:

### 13.1 Advantages of Remix IDE

- **No Truffle configuration needed** - Remix handles everything in the browser
- **No need for HDWalletProvider** - Remix connects directly via MetaMask
- **Visual interface** - Easy to use, no command line required
- **Built-in compiler** - No need to configure Solidity version

### 13.2 Prerequisites

1. **MetaMask installed** in your browser
2. **Sepolia ETH** in your MetaMask wallet
3. **Sepolia network added** to MetaMask (see section 5.1)

### 13.3 Deployment Steps

1. **Open Remix IDE:**
   - Go to https://remix.ethereum.org/
   - No account needed, works in browser

2. **Load Your Contract:**
   - In the file explorer, create a new file (e.g., `PharmaTrace.sol`)
   - Copy the contents of `contracts/PharmaTrace.sol` into Remix
   - Or use the "Load from GitHub" feature if your contract is on GitHub

3. **Compile the Contract:**
   - Go to the "Solidity Compiler" tab (left sidebar)
   - Select compiler version (match your contract's version)
   - Click "Compile PharmaTrace.sol"
   - Check for any compilation errors

4. **Deploy to Sepolia:**
   - Go to the "Deploy & Run Transactions" tab
   - Under "Environment", select **"Injected Provider - MetaMask"**
   - MetaMask will prompt you to connect
   - **Switch MetaMask to Sepolia network** if not already
   - Under "Contract", select "PharmaTrace"
   - Click "Deploy"
   - MetaMask will pop up - confirm the transaction
   - Wait for deployment (1-2 minutes)

5. **Copy the Contract Address:**
   - After deployment, the contract address appears in Remix under "Deployed Contracts"
   - **Copy this address** - you'll need it for the frontend

### 13.4 Update Frontend After Remix Deployment

Since Remix doesn't automatically update your Truffle artifacts, you need to manually update the contract address:

#### Option A: Manually Update Artifacts File (Recommended)

1. **Open** `client/src/artifacts/PharmaTrace.json`

2. **Find the `networks` section** (usually near the end of the file)

3. **Add or update the Sepolia network entry:**
   ```json
   "networks": {
     "11155111": {
       "address": "0xYOUR_CONTRACT_ADDRESS_FROM_REMIX",
       "transactionHash": "0xYOUR_TRANSACTION_HASH"
     }
   }
   ```

4. **Save the file**

**Example:**
```json
{
  "contractName": "PharmaTrace",
  "abi": [...],
  "networks": {
    "11155111": {
      "address": "0x1234567890123456789012345678901234567890",
      "transactionHash": "0xabcdefabcdefabcdefabcdefabcdefabcdefabcdefabcdefabcdefabcdefabcdef"
    }
  }
}
```

#### Option B: Use Environment Variable (More Flexible)

If you want to avoid manually editing the artifacts file, you can modify the frontend to use an environment variable:

1. **Create** `client/.env`:
   ```env
   REACT_APP_CONTRACT_ADDRESS_SEPOLIA=0xYOUR_CONTRACT_ADDRESS
   ```

2. **Update frontend components** to check for environment variable first:

   In `client/src/AddMed.js`, `Supply.js`, `AssignRoles.js`, `Track.js`:
   
   ```javascript
   const loadBlockchaindata = async () => {
     setloader(true);
     const web3 = window.web3;
     const accounts = await web3.eth.getAccounts();
     const account = accounts[0];
     setCurrentaccount(account);
     const networkId = await web3.eth.net.getId();
     
     // Check for environment variable first (for Remix deployments)
     const contractAddress = process.env.REACT_APP_CONTRACT_ADDRESS_SEPOLIA || 
                            (PharmaTraceABI.networks[networkId] && PharmaTraceABI.networks[networkId].address);
     
     if (contractAddress) {
       const supplychain = new web3.eth.Contract(
         PharmaTraceABI.abi,
         contractAddress
       );
       // ... rest of the code
     } else {
       window.alert("The smart contract is not deployed to current network");
     }
   };
   ```

3. **Restart the React app** after adding `.env` file

### 13.5 Get ABI from Remix

After compiling in Remix:

1. Go to "Solidity Compiler" tab
2. Click on "PharmaTrace" under "Compiled Contracts"
3. Click "ABI" button - this copies the ABI to clipboard
4. You can use this to verify your `PharmaTrace.json` ABI is correct

### 13.6 Comparison: Remix vs Truffle

| Feature | Remix IDE | Truffle |
|---------|-----------|---------|
| Setup Complexity | Low (browser-based) | Medium (requires config) |
| Deployment | Via MetaMask | Via CLI or config |
| Artifacts Update | Manual | Automatic |
| Migration Scripts | Not needed | Required for complex deployments |
| Best For | Quick deployments, learning | Production, CI/CD, complex projects |

### 13.7 Troubleshooting Remix Deployment

1. **"User rejected transaction":**
   - Check you have Sepolia ETH
   - Ensure MetaMask is on Sepolia network
   - Try increasing gas limit in Remix

2. **"Contract not found" in frontend:**
   - Verify you updated the artifacts file correctly
   - Check the network ID is `11155111` (Sepolia)
   - Ensure contract address is correct (no typos)

3. **"Insufficient funds":**
   - Get more Sepolia ETH from a faucet
   - Check your MetaMask balance

### 13.8 Summary for Remix Deployment

**What you DON'T need:**
- ❌ Truffle configuration changes
- ❌ HDWalletProvider package
- ❌ `.env` file with mnemonic (unless using Option B)
- ❌ Command line deployment

**What you DO need:**
- ✅ Remix IDE (browser)
- ✅ MetaMask with Sepolia network
- ✅ Sepolia ETH
- ✅ Manual update of artifacts file OR environment variable setup

**Steps:**
1. Deploy via Remix → Get contract address
2. Update `PharmaTrace.json` networks section OR use `.env` variable
3. Frontend will automatically work (no code changes needed if using Option A)

---

## 14. Truffle vs Hardhat: Comparison and Migration Guide

### 14.1 Overview Comparison

| Feature | Truffle | Hardhat |
|---------|---------|---------|
| **Age** | Older, established (2015) | Newer, modern (2019) |
| **Popularity** | Traditional standard | Growing rapidly, modern standard |
| **Configuration** | `truffle-config.js` | `hardhat.config.js` |
| **Artifacts Format** | JSON with networks | JSON (different structure) |
| **Testing** | Mocha/Chai | Built-in testing (Mocha/Chai compatible) |
| **Console Logging** | Limited | Excellent (`console.log` in Solidity) |
| **TypeScript Support** | Limited | Native support |
| **Plugin Ecosystem** | Good | Excellent, more active |
| **Local Network** | Ganache | Built-in Hardhat Network |
| **Deployment Scripts** | Migrations (numbered) | Scripts (flexible) |
| **Learning Curve** | Moderate | Moderate (similar) |

### 14.2 Key Differences

#### Configuration Files

**Truffle (`truffle-config.js`):**
```javascript
module.exports = {
  networks: {
    sepolia: {
      provider: () => new HDWalletProvider(...),
      network_id: 11155111,
    }
  },
  contracts_build_directory: './client/src/artifacts'
};
```

**Hardhat (`hardhat.config.js`):**
```javascript
require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config();

module.exports = {
  solidity: "0.8.19", // Must specify version
  networks: {
    sepolia: {
      url: `https://sepolia.infura.io/v3/${process.env.INFURA_PROJECT_ID}`,
      accounts: [process.env.PRIVATE_KEY], // Uses private key, not mnemonic
    }
  },
  paths: {
    artifacts: "./client/src/artifacts"
  }
};
```

#### Deployment Approach

**Truffle (Migrations):**
- Uses numbered migration files: `1_initial_migration.js`, `2_deploy_contracts.js`
- Tracks deployment state
- Sequential execution
- Files in `migrations/` directory

**Hardhat (Scripts):**
- Uses deployment scripts (any name)
- No built-in state tracking (you manage it)
- More flexible execution
- Files in `scripts/` directory

### 14.3 Code Changes Required for Hardhat

#### 14.3.1 Install Hardhat

```bash
npm install --save-dev hardhat @nomicfoundation/hardhat-toolbox
```

Or initialize a new Hardhat project:
```bash
npx hardhat init
```

#### 14.3.2 Update `package.json`

```json
{
  "devDependencies": {
    "hardhat": "^2.19.0",
    "@nomicfoundation/hardhat-toolbox": "^4.0.0",
    "dotenv": "^16.3.1"
  },
  "scripts": {
    "compile": "hardhat compile",
    "deploy:sepolia": "hardhat run scripts/deploy.js --network sepolia"
  }
}
```

#### 14.3.3 Create `hardhat.config.js`

Replace or supplement `truffle-config.js`:

```javascript
require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config();

module.exports = {
  solidity: {
    version: "0.8.19", // Match your contract's pragma
    settings: {
      optimizer: {
        enabled: true,
        runs: 200
      }
    }
  },
  networks: {
    hardhat: {
      chainId: 1337
    },
    sepolia: {
      url: `https://sepolia.infura.io/v3/${process.env.INFURA_PROJECT_ID}`,
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
      chainId: 11155111,
    }
  },
  paths: {
    sources: "./contracts",
    tests: "./test",
    cache: "./cache",
    artifacts: "./client/src/artifacts"
  }
};
```

**Note:** Hardhat uses private keys, not mnemonics. Update `.env`:
```env
PRIVATE_KEY=your_private_key_here
INFURA_PROJECT_ID=your_infura_project_id
```

#### 14.3.4 Create Deployment Script

Create `scripts/deploy.js` (replaces `migrations/2_deploy_contracts.js`):

```javascript
const hre = require("hardhat");

async function main() {
  console.log("Deploying PharmaTrace contract...");

  const PharmaTrace = await hre.ethers.getContractFactory("PharmaTrace");
  const pharmaTrace = await PharmaTrace.deploy();

  await pharmaTrace.waitForDeployment();

  const address = await pharmaTrace.getAddress();
  console.log("PharmaTrace deployed to:", address);
  
  // Save deployment info
  const fs = require("fs");
  const deploymentInfo = {
    address: address,
    network: hre.network.name,
    chainId: (await hre.ethers.provider.getNetwork()).chainId
  };
  
  fs.writeFileSync(
    `deployments/${hre.network.name}.json`,
    JSON.stringify(deploymentInfo, null, 2)
  );
  
  console.log("Deployment info saved to deployments/");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
```

#### 14.3.5 Update Artifacts Structure

Hardhat generates artifacts differently than Truffle. The frontend code needs a small adjustment:

**Current (Truffle format):**
```javascript
const networkData = PharmaTraceABI.networks[networkId];
const contractAddress = networkData.address;
```

**Hardhat format (Option A - Update artifacts manually):**
Hardhat artifacts don't include network info by default. You need to either:

1. **Manually add network info to artifacts** after deployment
2. **Use a deployment tracking file** (recommended)

**Hardhat format (Option B - Use deployment file):**
Create a helper to load contract address:

```javascript
// In your frontend components
import deploymentInfo from '../deployments/sepolia.json'; // Created by deploy script

const loadBlockchaindata = async () => {
  const web3 = window.web3;
  const networkId = await web3.eth.net.getId();
  
  // For Hardhat: use deployment file or environment variable
  const contractAddress = process.env.REACT_APP_CONTRACT_ADDRESS || 
                          deploymentInfo.address;
  
  if (contractAddress) {
    const supplychain = new web3.eth.Contract(
      PharmaTraceABI.abi,
      contractAddress
    );
    // ... rest of code
  }
};
```

#### 14.3.6 Update `.env` File

For Hardhat, use private key instead of mnemonic:

```env
# Hardhat uses private key (get from MetaMask: Account Details → Export Private Key)
PRIVATE_KEY=0xYourPrivateKeyHere

# Or use mnemonic with a helper (see below)
MNEMONIC=your twelve word mnemonic phrase here

INFURA_PROJECT_ID=your_infura_project_id_here
```

**Using Mnemonic with Hardhat:**
Install `@ethersproject/hdnode`:
```bash
npm install @ethersproject/hdnode
```

Update `hardhat.config.js`:
```javascript
const { ethers } = require("ethers");
const { HDNode } = require("@ethersproject/hdnode");

function getAccountsFromMnemonic(mnemonic, count = 1) {
  const hdNode = HDNode.fromMnemonic(mnemonic);
  const accounts = [];
  for (let i = 0; i < count; i++) {
    accounts.push(hdNode.derivePath(`m/44'/60'/0'/0/${i}`).privateKey);
  }
  return accounts;
}

module.exports = {
  // ...
  networks: {
    sepolia: {
      url: `https://sepolia.infura.io/v3/${process.env.INFURA_PROJECT_ID}`,
      accounts: process.env.MNEMONIC 
        ? getAccountsFromMnemonic(process.env.MNEMONIC)
        : process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
    }
  }
};
```

### 14.4 Deployment Commands

**Truffle:**
```bash
truffle compile
truffle migrate --network sepolia
```

**Hardhat:**
```bash
npx hardhat compile
npx hardhat run scripts/deploy.js --network sepolia
```

### 14.5 Artifacts Location and Format

**Truffle:**
- Location: `client/src/artifacts/PharmaTrace.json`
- Contains: `abi`, `networks`, `bytecode`
- Networks object includes deployed addresses

**Hardhat:**
- Location: `client/src/artifacts/contracts/PharmaTrace.sol/PharmaTrace.json`
- Contains: `abi`, `bytecode`, `deployedBytecode`
- **No networks object** - addresses stored separately

### 14.6 Frontend Code Changes for Hardhat

Since Hardhat artifacts don't include network addresses, you have two options:

#### Option A: Environment Variable (Simplest)

1. Create `client/.env`:
```env
REACT_APP_CONTRACT_ADDRESS_SEPOLIA=0xYourDeployedAddress
```

2. Update all frontend components (`AddMed.js`, `Supply.js`, etc.):
```javascript
const loadBlockchaindata = async () => {
  const web3 = window.web3;
  const networkId = await web3.eth.net.getId();
  
  // Try environment variable first, then fallback to artifacts
  const contractAddress = 
    (networkId === 11155111 && process.env.REACT_APP_CONTRACT_ADDRESS_SEPOLIA) ||
    (PharmaTraceABI.networks && PharmaTraceABI.networks[networkId]?.address);
  
  if (contractAddress) {
    const supplychain = new web3.eth.Contract(
      PharmaTraceABI.abi,
      contractAddress
    );
    // ... rest of code
  }
};
```

#### Option B: Manual Artifacts Update

After deployment, manually add network info to the Hardhat artifact:

```json
{
  "contractName": "PharmaTrace",
  "abi": [...],
  "networks": {
    "11155111": {
      "address": "0xYourDeployedAddress",
      "transactionHash": "0xYourTxHash"
    }
  }
}
```

### 14.7 Pros and Cons

#### Truffle Pros:
- ✅ Mature, well-established
- ✅ Built-in migration tracking
- ✅ Artifacts include network addresses automatically
- ✅ Large community, lots of tutorials
- ✅ Ganache integration

#### Truffle Cons:
- ❌ Slower development
- ❌ Less modern tooling
- ❌ Limited TypeScript support
- ❌ Less active development

#### Hardhat Pros:
- ✅ Modern, actively developed
- ✅ Excellent debugging (`console.log` in Solidity)
- ✅ Native TypeScript support
- ✅ Better plugin ecosystem
- ✅ Built-in local network (no Ganache needed)
- ✅ Faster compilation
- ✅ Better error messages

#### Hardhat Cons:
- ❌ Artifacts don't include network addresses (need workaround)
- ❌ Newer (less legacy support)
- ❌ Migration system less structured

### 14.8 Migration Strategy

If migrating from Truffle to Hardhat:

1. **Keep both** during transition:
   - Keep `truffle-config.js` for reference
   - Add `hardhat.config.js`
   - Use Hardhat for new deployments

2. **Update deployment process:**
   - Create `scripts/deploy.js`
   - Update `.env` with private key
   - Deploy with Hardhat

3. **Update frontend:**
   - Use environment variable for contract address
   - Or manually update artifacts after deployment

4. **Test thoroughly:**
   - Verify contract works with frontend
   - Test all functions
   - Check network switching

### 14.9 Recommendation

**Use Truffle if:**
- You're already set up with Truffle
- You need migration tracking
- You prefer the artifacts format with network addresses
- Working on legacy projects

**Use Hardhat if:**
- Starting a new project
- Want modern tooling and better debugging
- Need TypeScript support
- Want active community and plugins
- Don't mind managing deployment addresses separately

**For this project:** Since you're already using Truffle and it works well, **stick with Truffle** unless you specifically want Hardhat's debugging features or modern tooling.

---

## Next Steps

After reviewing this document:
1. Review each section
2. Choose your deployment method (Truffle, Hardhat, or Remix)
3. Ask questions if anything is unclear
4. Proceed with implementation when ready

The UI code is already network-agnostic (uses dynamic network ID), so most changes are in configuration and deployment process.

