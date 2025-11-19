# PharmaTrace: A Blockchain-Based Pharmaceutical Supply Chain

PharmaTrace is a decentralized application (DApp) that demonstrates a transparent and secure pharmaceutical supply chain using blockchain technology. It allows for the tracking of drug batches from the ingredient supplier to the end consumer, ensuring authenticity and integrity at every stage.

## Technology Stack

- **Blockchain**: Ethereum
- **Smart Contracts**: Solidity
- **Frontend**: React.js
- **Development Environment**: Truffle & Ganache
- **Wallet**: MetaMask

## Project Overview

The application consists of a Solidity smart contract and a React-based frontend. Key features include:

- **Role-Based Access Control**: The contract owner registers participants (Suppliers, Labs, Wholesalers, Pharmacies).
- **Batch Creation**: The owner can order new drug batches.
- **Supply Chain Management**: Registered participants can process and advance batches through the supply chain.
- **Tracking**: Anyone can track the journey of a drug batch to verify its history.

<img width="1452" height="913" alt="image" src="https://github.com/user-attachments/assets/fc4e018c-c9db-4d27-9deb-d55f170a5c53" />

<img width="1510" height="907" alt="image" src="https://github.com/user-attachments/assets/27f14b7c-656c-4918-81a3-cb625144d5d8" />

<img width="1543" height="807" alt="image" src="https://github.com/user-attachments/assets/460177ae-6056-448a-ad25-6c18f1d4a4f8" />


## Getting Started

Follow these instructions to set up and run the project locally.

### Prerequisites

- **Node.js**: [Download and install](https://nodejs.org/)
- **Git**: [Download and install](https://git-scm.com/downloads)
- **Truffle**: Install globally via npm:
  ```bash
  npm install -g truffle
  ```
- **Ganache**: [Download and install](https://www.trufflesuite.com/ganache)
- **MetaMask**: Install the browser extension for [Chrome](https://chrome.google.com/webstore/detail/metamask/nkbihfbeogaeaoehlefnkodbefgpgknn) or [Firefox](https://addons.mozilla.org/en-US/firefox/addon/etherbase/).

### 1. Clone the Repository

```bash
git clone https://github.com/manavukani/blockchain-medical-supply-chain.git
cd blockchain-medical-supply-chain
```

### 2. Configure and Deploy the Smart Contract

1.  **Start Ganache**: Open Ganache and create a new workspace. Note the **RPC Server** URL (e.g., `http://127.0.0.1:7545`).

2.  **Configure Truffle**: Open `truffle-config.js` and ensure the `development` network settings match your Ganache instance:

    ```javascript
    networks: {
      development: {
        host: "127.0.0.1",     // Localhost (default: none)
        port: 7545,            // Standard Ethereum port (default: none)
        network_id: "*",       // Any network (default: none)
      },
    },
    ```

3.  **Compile and Deploy**: Run the following commands to compile and deploy the `PharmaTrace` contract to your local Ganache blockchain:

    ```bash
    truffle compile
    truffle migrate
    ```

### 3. Set Up the Frontend

1.  **Navigate to the client directory**:

    ```bash
    cd client
    ```

2.  **Install Dependencies**: Install the required npm packages.

    ```bash
    npm install
    ```

3.  **Run the Application**:

    ```bash
    npm start
    ```

    The application will open in your browser at `http://localhost:3000`.

### 4. Connect MetaMask to Ganache

1.  **Add a New Network**: In MetaMask, go to `Settings` > `Networks` > `Add a network` and enter the details for your Ganache instance.
    - **Network Name**: Ganache
    - **New RPC URL**: The RPC Server URL from Ganache (e.g., `http://127.0.0.1:7545`)
    - **Chain ID**: The `NETWORK ID` from Ganache (e.g., `1337`)

2.  **Import Accounts**: In Ganache, copy the private key for the accounts you want to use (e.g., the contract owner, a supplier). In MetaMask, go to `Import account` and paste the private key.


