# Caraga Token Studio

A beginner-friendly EVM workshop dApp for deploying ERC-20 tokens and ERC-721 NFTs to **Ethereum Sepolia** using an OKX Wallet.

## Features

- Connect an OKX Wallet browser extension.
- Verify the connected wallet is on Ethereum Sepolia (chain ID `11155111`).
- Deploy a fixed-supply ERC-20 token with a custom name, symbol, and supply.
- Add an optional ERC-20 logo using a public IPFS or HTTPS image URI and preview it before deployment.
- Deploy an ERC-721 NFT collection.
- Mint NFTs using a public IPFS or HTTPS metadata JSON URI hosted on Pinata; the metadata JSON references the image.
- View deployed contracts and mint transactions on Sepolia Etherscan.

## Technology

- Solidity 0.8.28
- OpenZeppelin Contracts 5
- Foundry (Forge, Cast, and Anvil) and ethers 6
- Node.js 20 or newer and npm
- Vite and TypeScript
- OKX Wallet injected EIP-1193 provider

## Requirements

- Node.js 20 or newer (includes npm)
- Foundry
- VS Code
- OKX Wallet browser extension
- Sepolia test ETH

## Install Node.js and npm

1. Download and install **Node.js 20 or newer** from the [official Node.js website](https://nodejs.org/en/download). The Node.js installer includes npm.
2. Open a terminal and verify that both are installed:

   ```bash
   node --version
   npm --version
   ```

   Make sure Node.js reports version 20 or newer.

## Setup

1. Clone the repository and enter the project directory:

   ```bash
   git clone https://github.com/rjaysolamo/caraga-evm-TOKEN.git
   cd caraga-evm-TOKEN
   ```

2. Install the project dependencies:

   ```bash
   npm install
   ```

3. Compile the smart contracts and generate browser ABI/bytecode files:

   ```bash
   npm run compile
   ```

4. Start the dApp:

   ```bash
   npm run dev
   ```

5. Open the local URL printed by Vite, connect OKX Wallet, and select **Ethereum Sepolia**.
6. Get Sepolia test ETH from a reputable Sepolia faucet. Test ETH has no real monetary value.
7. Deploy a token or NFT collection, approve the transaction in OKX Wallet, and wait for confirmation.

## Ethereum Sepolia network details

| Setting | Value |
| --- | --- |
| Network name | Ethereum Sepolia |
| RPC URL | `https://ethereum-sepolia-rpc.publicnode.com` |
| Chain ID | `11155111` |
| Currency symbol | `ETH` |
| Block explorer | https://sepolia.etherscan.io/ |

The browser dApp uses the RPC configured in the connected wallet. If OKX Wallet does not already list Sepolia, add the network using the values above.

### How to get free Sepolia ETH

You need Sepolia test ETH to pay for gas when deploying your token or NFT contracts. Test ETH is free and has **no real-world monetary value**.

**Recommended faucet: [Google Cloud Sepolia Faucet](https://cloud.google.com/application/web3/faucet/ethereum/sepolia)**

1. Open the [Google Cloud Ethereum Sepolia Faucet](https://cloud.google.com/application/web3/faucet/ethereum/sepolia).
2. Copy your wallet address from OKX Wallet. Make sure you are using the account you will connect to the workshop dApp.
3. Follow the Google Cloud faucet page instructions and provide your public `0x...` wallet address when requested.
4. Sign in or complete any verification steps required by the faucet.
5. Submit the faucet request.
6. Wait for the faucet transaction to be processed. Open [Sepolia Etherscan](https://sepolia.etherscan.io/) and search your wallet address to check the incoming transaction.
7. Return to OKX Wallet, make sure the selected network is **Ethereum Sepolia**, and check your test ETH balance.

Faucet availability, claim amounts, eligibility, and rate limits can change. Check the Google Cloud faucet page for its current requirements and follow its on-screen instructions.

If the faucet is unavailable, see the [Ethereum.org Sepolia faucet list](https://ethereum.org/developers/docs/networks/#sepolia) for other listed providers.

**Safety reminders:**
- A faucet only needs your public wallet address. Never enter or share your seed phrase or private key.
- Do not send real ETH or other tokens to a faucet.
- Confirm the wallet and dApp are both set to Sepolia before deploying.


## Deploy your contracts and interact with them

Each participant deploys their own contracts from the dApp. The deployment transaction is signed by the participant's connected OKX Wallet and recorded on Ethereum Sepolia.

### 1. Connect your wallet

1. Open the workshop dApp in your browser.
2. Unlock the OKX Wallet extension.
3. Click **Connect OKX Wallet** and approve the connection.
4. Make sure the wallet is set to **Ethereum Sepolia** (chain ID `11155111`).
5. Make sure the wallet has enough Sepolia test ETH to pay deployment and transaction gas.

### 2. Deploy your ERC-20 token

1. In **Create a token**, enter a token name (for example, `Caraga Community Token`).
2. Enter an alphanumeric token symbol (for example, `CCT`).
3. Enter the initial whole-number supply (for example, `1000000`).
4. Optionally paste a public token image URI (`ipfs://...` or `https://...`) into **Token image URI**. The dApp previews and checks that the image can load before deployment.
5. Click **Deploy ERC-20**.
6. Review the deployment in OKX Wallet and confirm it.
7. Wait for the confirmation message. Copy the contract address shown by the dApp and open its Sepolia Etherscan link.

The initial supply is minted to the wallet that deployed the contract. The supply is fixed; this workshop token does not include an additional mint function. The optional logo URI is stored only in this browser's local storage and shown in the dApp; it is not written into the ERC-20 contract or automatically registered with wallets or token lists. Upload the image to a public IPFS pinning service first, then paste its image URI. Clearing browser storage or using another device will remove the locally saved logo association.

### 3. Add your token to OKX Wallet

To see and use the token in your wallet:

1. Copy your deployed ERC-20 contract address.
2. Open OKX Wallet and select the Ethereum Sepolia account.
3. Find the option to add or import a custom token.
4. Paste the contract address and confirm the token details.
5. Your token balance should appear after the wallet reads the contract.

Wallet menus can change between OKX Wallet versions. Confirm the network is Sepolia before importing the token. You can then use the wallet's token-send flow to transfer tokens to another Sepolia address. Check the recipient address carefully before confirming.

### 4. Deploy your NFT collection

1. In **Create an NFT collection**, enter a collection name (for example, `Caraga Creators`).
2. Enter an alphanumeric collection symbol (for example, `CGNFT`).
3. Click **Deploy NFT Collection**.
4. Review and confirm the transaction in OKX Wallet.
5. After confirmation, the deployed NFT contract address is placed in the **Deployed NFT contract** field automatically. Save this address and its Sepolia Etherscan link.

### 5. Mint an NFT from your collection

1. Upload your NFT image to Pinata and copy its image CID.
2. Create a JSON metadata file with `name`, `description`, and `image`, setting `image` to `ipfs://YOUR_IMAGE_CID`.
3. Upload the JSON file to Pinata and copy its metadata CID.
4. Enter the deployed NFT contract and recipient wallet addresses.
5. Paste `ipfs://YOUR_METADATA_CID` or its public HTTPS Pinata gateway URL.
6. The dApp validates the JSON and previews the referenced image.
7. Click **Mint NFT**, confirm in OKX Wallet, and view the transaction on Sepolia Etherscan.

**Important:** Only the wallet that deployed an NFT collection can mint from it, because the contract restricts minting to its owner. A participant can mint to another person's address, but the collection owner must approve and sign the transaction. Anyone can view the public contract and transaction details on Sepolia Etherscan.

### What the workshop dApp currently supports

- Deploy a new ERC-20 token and view its contract on Sepolia.
- Deploy a new ERC-721 collection and mint NFTs from that collection.
- View deployment and mint transaction details on Sepolia Etherscan.

The current dApp does not provide an ERC-20 transfer form or a general-purpose interface for calling arbitrary functions on an existing contract. Use OKX Wallet to transfer your imported ERC-20 tokens. For other contract functions, use a compatible contract interface such as the contract's **Write Contract** tab on Sepolia Etherscan, after verifying the contract address and function details.

## Creating an NFT

Upload the image and a separate metadata JSON file to Pinata. The JSON should contain `name`, `description`, and `image`, with `image` set to `ipfs://YOUR_IMAGE_CID`. Paste the metadata URI (`ipfs://YOUR_METADATA_CID`) into the mint form. The dApp fetches the public JSON, validates its `name` and `image` fields, previews the referenced image, and passes the metadata URI directly to the ERC-721 contract. Consequently, `tokenURI(tokenId)` returns a conventional IPFS URI rather than an embedded Base64 data URI.

**Compatibility note:** This conventional IPFS metadata pattern is generally more compatible with NFT indexers and marketplaces. Marketplace support for Ethereum Sepolia is separate; changing metadata format does not make a testnet appear on a marketplace that does not support testnets.

Keep your image publicly accessible and pinned. Never paste a Pinata API key, wallet private key, or seed phrase into the dApp.

## Optional: deploy contracts from the terminal

The dApp deploys contracts directly from the connected OKX Wallet. Foundry deployment scripts are also available for instructors.

1. Copy `.env.example` to `.env`.
2. Set `SEPOLIA_RPC_URL` to an RPC endpoint and `DEPLOYER_PRIVATE_KEY` to a dedicated test wallet key.
3. Keep `.env` private. Never use a wallet holding real assets.

```bash
forge script script/Deploy.s.sol:Deploy --rpc-url sepolia --broadcast
```

## Security notes

- Use Sepolia test ETH only.
- Never paste a seed phrase or private key into the website.
- Never commit `.env` or a real private key.
- The ERC-20 contract mints its fixed initial supply to the deploying wallet; it has no owner mint function.
- Only the NFT collection owner can mint NFTs.
- Review the contract source before deploying to any network.

## License

MIT