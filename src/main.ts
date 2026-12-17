import { BrowserProvider, Contract, ContractFactory, isAddress, type InterfaceAbi } from "ethers";
import tokenArtifact from "./generated/WorkshopToken.json";
import nftArtifact from "./generated/WorkshopNFT.json";
import "./style.css";

declare global {
  interface Window {
    ethereum?: {
      request(args: { method: string; params?: unknown[] }): Promise<unknown>;
      on?(event: string, listener: (...args: unknown[]) => void): void;
      isOkxWallet?: boolean;
    };
    okxwallet?: Window["ethereum"];
  }
}

const app = document.querySelector<HTMLDivElement>("#app");
if (!app) throw new Error("App root element was not found.");

app.innerHTML = `
  <main class="shell">
    <header class="topbar">
      <a class="brand" href="#"><span class="brand-mark" aria-hidden="true"><svg viewBox="0 0 40 40" role="img" focusable="false"><path d="M20 3.5 34.3 11.7v16.6L20 36.5 5.7 28.3V11.7L20 3.5Z" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M12 15.2 20 10.6l8 4.6v9.6l-8 4.6-8-4.6v-9.6Z" fill="currentColor" opacity=".18"/><path d="m12 15.2 8 4.7 8-4.7M20 19.9v9.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="20" cy="20" r="2.4" fill="currentColor"/></svg></span><span>CARAGA <b>TOKEN STUDIO</b></span></a>
      <button class="button button-outline" id="connect">Connect OKX Wallet</button>
    </header>
    <section class="hero">
      <div class="eyebrow"><span class="dot"></span> ETHEREUM SEPOLIA WORKSHOP</div>
      <h1>Build your token.<br /><span>Mint your NFT.</span></h1>
      <p class="lead">A simple launchpad for learning how to deploy ERC-20 tokens and create ERC-721 NFTs on Ethereum.</p>
      <div class="wallet-line"><span id="network" class="network">Wallet not connected</span><span id="account" class="account"></span></div>
    </section>
    <section class="cards">
      <article class="panel">
        <div class="panel-icon">◈</div><p class="eyebrow">ERC-20</p>
        <h2>Create a token</h2><p class="muted">Deploy your own fungible token with a custom name, symbol, and fixed initial supply.</p>
        <form id="token-form">
          <label>Token name<input name="name" required maxlength="64" placeholder="e.g. Caraga Community Token" /></label>
          <label>Token symbol<input name="symbol" required maxlength="12" pattern="[A-Za-z0-9]+" placeholder="e.g. CCT" /></label>
          <label>Initial supply<input name="supply" required type="number" min="1" max="1000000000000" step="1" placeholder="1000000" /></label>
          <label>Token image URI (optional)<input name="imageUri" id="token-image-uri" placeholder="ipfs://... or https://..." /></label>
          <div id="token-image-preview" class="nft-preview" aria-live="polite">Add a public IPFS or HTTPS image URI for your token logo.</div>
          <button class="button button-primary" type="submit">Deploy ERC-20 <span>↗</span></button>
        </form>
      </article>
      <article class="panel">
        <div class="panel-icon">✧</div><p class="eyebrow">ERC-721</p>
        <h2>Create an NFT collection</h2><p class="muted">Deploy a collection, then mint an NFT to a wallet using an image metadata URI.</p>
        <form id="nft-form">
          <label>Collection name<input name="name" required maxlength="64" placeholder="e.g. Caraga Creators" /></label>
          <label>Collection symbol<input name="symbol" required maxlength="12" pattern="[A-Za-z0-9]+" placeholder="e.g. CGNFT" /></label>
          <label>Maximum supply<input name="maxSupply" required type="number" min="1" max="1000000" step="1" placeholder="e.g. 100" /></label>
          <button class="button button-primary" type="submit">Deploy NFT Collection <span>↗</span></button>
        </form>
        <div class="subform">
          <h3>Mint an NFT</h3>
          <label>Deployed NFT contract<input id="nft-address" placeholder="0x..." /></label>
          <label>Recipient wallet<input id="nft-recipient" placeholder="0x..." /></label>
          <label>NFT name<input id="nft-name" maxlength="128" placeholder="e.g. Caraga Creator #1" /></label>
          <label>Description (optional)<input id="nft-description" maxlength="1000" placeholder="Describe your NFT" /></label>
          <label>NFT image URL<input id="nft-uri" placeholder="Paste Pinata https://.../ipfs/CID or ipfs://CID" /></label>
          <div id="nft-preview" class="nft-preview" aria-live="polite">Paste a public Pinata image URL or IPFS image URI to preview it.</div>
          <button class="button button-secondary" id="mint-nft" type="button">Mint NFT</button>
        </div>
      </article>
    </section>
    <section class="activity panel">
      <div class="activity-head"><div><p class="eyebrow">ON-CHAIN ACTIVITY</p><h2>Latest transaction</h2></div><span class="live">SEPOLIA TESTNET</span></div>
      <div id="status" class="status">Connect your OKX Wallet to get started. Switch to Ethereum Sepolia (Chain ID 11155111).</div>
      <div id="result" class="result"></div>
    </section>
    <footer>CARAGA EVM WORKSHOP <span>Educational testnet project · Never use real funds</span></footer>
  </main>
`;

const $ = <T extends HTMLElement>(selector: string) => {
  const element = document.querySelector<T>(selector);
  if (!element) throw new Error(`Missing UI element: ${selector}`);
  return element;
};

let provider: BrowserProvider | undefined;

function injectedWallet() {
  return window.okxwallet ?? (window.ethereum?.isOkxWallet ? window.ethereum : undefined);
}

function errorMessage(error: unknown) {
  const value = error as {
    code?: string | number;
    shortMessage?: string;
    reason?: string;
    message?: string;
    info?: { error?: { message?: string } };
  };
  if (value.code === 4001 || value.code === "ACTION_REJECTED") {
    return "You rejected the wallet request. Approve it in OKX Wallet to continue.";
  }
  const message = value.shortMessage ?? value.reason ?? value.info?.error?.message ?? value.message;
  if (message?.toLowerCase().includes("insufficient funds")) {
    return "Not enough Sepolia ETH for gas. Get free Sepolia test ETH and try again.";
  }
  return message ?? "The wallet transaction failed. Check OKX Wallet for details.";
}

async function switchToSepolia(injected: NonNullable<ReturnType<typeof injectedWallet>>) {
  try {
    await injected.request({ method: "wallet_switchEthereumChain", params: [{ chainId: "0xaa36a7" }] });
  } catch (error) {
    const code = (error as { code?: number }).code;
    if (code !== 4902) throw error;
    await injected.request({
      method: "wallet_addEthereumChain",
      params: [{
        chainId: "0xaa36a7",
        chainName: "Ethereum Sepolia",
        nativeCurrency: { name: "Sepolia Ether", symbol: "ETH", decimals: 18 },
        rpcUrls: ["https://ethereum-sepolia-rpc.publicnode.com"],
        blockExplorerUrls: ["https://sepolia.etherscan.io/"]
      }]
    });
    await injected.request({ method: "wallet_switchEthereumChain", params: [{ chainId: "0xaa36a7" }] });
  }
}

function updateWalletUi(address: string | undefined, chainId?: bigint) {
  const button = $("#connect");
  const network = $("#network");
  const account = $("#account");
  if (!address) {
    button.textContent = "Connect OKX Wallet";
    button.classList.remove("button-connected");
    network.textContent = "Wallet not connected";
    network.classList.remove("connected", "wrong-network");
    account.textContent = "";
    return;
  }

  button.textContent = "✓ Connected to OKX";
  button.classList.add("button-connected");
  account.textContent = address.slice(0, 6) + "..." + address.slice(-4);
  const recipient = $("#nft-recipient") as HTMLInputElement;
  if (!recipient.value) recipient.value = address;
  if (chainId === 11155111n) {
    network.textContent = "● Ethereum Sepolia";
    network.classList.add("connected");
    network.classList.remove("wrong-network");
  } else {
    network.textContent = "● Connected · switch to Sepolia";
    network.classList.remove("connected");
    network.classList.add("wrong-network");
  }
}

function resolveUri(uri: string) {
  if (uri.startsWith("ipfs://")) {
    const path = uri.slice("ipfs://".length).replace(/^ipfs\//, "");
    return `https://ipfs.io/ipfs/${path}`;
  }
  if (uri.startsWith("https://")) return uri;
  throw new Error("Metadata and image URIs must use ipfs:// or https://.");
}

function resolveImageUri(uri: string) {
  if (uri.startsWith("ipfs://")) return resolveUri(uri);
  if (uri.startsWith("https://")) return uri;
  throw new Error("NFT image must use a public ipfs:// or https:// URI.");
}

function createNftMetadataUri(imageUri: string, name: string, description: string) {
  const metadata = JSON.stringify({ name, description, image: imageUri });
  const bytes = new TextEncoder().encode(metadata);
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return `data:application/json;base64,${btoa(binary)}`;
}

async function verifyNftImage(imageUrl: string) {
  await new Promise<void>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve();
    image.onerror = () => reject(new Error("The image in the metadata could not be loaded. Check its IPFS CID, gateway availability, and pin status."));
    image.src = imageUrl;
  });
}

async function previewNftMetadata() {
  const uri = ($("#nft-uri") as HTMLInputElement).value.trim();
  const preview = $("#nft-preview");
  preview.replaceChildren();
  if (!uri) {
    preview.textContent = "Paste a public Pinata image URL or IPFS image URI to preview it.";
    return;
  }
  preview.textContent = "Loading NFT image...";
  try {
    const imageUrl = resolveImageUri(uri);
    await verifyNftImage(imageUrl);
    const image = document.createElement("img");
    image.src = imageUrl;
    image.alt = "NFT image";
    image.loading = "lazy";
    const details = document.createElement("span");
    details.textContent = "NFT image ready. Metadata will be generated automatically when you mint.";
    preview.replaceChildren(image, details);
  } catch (error) {
    preview.textContent = errorMessage(error);
  }
}

async function previewTokenImage() {
  const uri = ($("#token-image-uri") as HTMLInputElement).value.trim();
  const preview = $("#token-image-preview");
  preview.replaceChildren();
  if (!uri) {
    preview.textContent = "Add a public IPFS or HTTPS image URI for your token logo.";
    return;
  }
  preview.textContent = "Loading token image...";
  try {
    const imageUrl = resolveUri(uri);
    await verifyNftImage(imageUrl);
    const image = document.createElement("img");
    image.src = imageUrl;
    image.alt = "ERC-20 token logo";
    image.loading = "lazy";
    const details = document.createElement("span");
    details.textContent = "Token logo preview";
    preview.replaceChildren(image, details);
  } catch (error) {
    preview.textContent = errorMessage(error);
  }
}

$("#token-image-uri").addEventListener("change", () => { void previewTokenImage(); });
$("#token-image-uri").addEventListener("blur", () => { void previewTokenImage(); });
$("#nft-uri").addEventListener("change", () => { void previewNftMetadata(); });
$("#nft-uri").addEventListener("blur", () => { void previewNftMetadata(); });

function status(message: string) {
  $("#status").textContent = message;
}

const LATEST_TRANSACTION_KEY = "caraga-token-studio.latest-transaction";

function showResult(label: string, value: string, url: string) {
  const result = $("#result");
  result.replaceChildren();
  const detail = document.createElement("span");
  detail.textContent = `${label}: ${value}`;
  const link = document.createElement("a");
  link.href = url;
  link.target = "_blank";
  link.rel = "noreferrer";
  link.textContent = "View on Etherscan ↗";
  result.append(detail, link);

  try {
    localStorage.setItem(LATEST_TRANSACTION_KEY, JSON.stringify({ label, value, url }));
  } catch {
    status("Transaction confirmed, but this browser could not save it locally.");
  }
}

function restoreLatestTransaction() {
  try {
    const saved = localStorage.getItem(LATEST_TRANSACTION_KEY);
    if (!saved) return;
    const transaction: unknown = JSON.parse(saved);
    if (!transaction || typeof transaction !== "object") return;
    const item = transaction as { label?: unknown; value?: unknown; url?: unknown };
    if (typeof item.label !== "string" || typeof item.value !== "string" ||
        typeof item.url !== "string" || !item.url.startsWith("https://sepolia.etherscan.io/")) {
      localStorage.removeItem(LATEST_TRANSACTION_KEY);
      return;
    }
    showResult(item.label, item.value, item.url);
    if (item.label === "Contract" && isAddress(item.value)) {
      try {
        const logos = JSON.parse(localStorage.getItem("caraga-token-studio.erc20-logos") ?? "{}") as Record<string, unknown>;
        const logoUri = logos[item.value.toLowerCase()];
        if (typeof logoUri === "string") {
          const logo = document.createElement("img");
          logo.src = resolveUri(logoUri);
          logo.alt = "ERC-20 token logo";
          logo.className = "token-logo-result";
          $("#result").append(logo);
        }
      } catch {
        // Ignore invalid locally stored logo data.
      }
    }
  } catch {
    localStorage.removeItem(LATEST_TRANSACTION_KEY);
  }
}

async function wallet() {
  const injected = injectedWallet();
  if (!injected) throw new Error("OKX Wallet was not detected. Install or unlock the OKX Wallet browser extension.");
  await injected.request({ method: "eth_requestAccounts" });
  const chainId = String(await injected.request({ method: "eth_chainId" })).toLowerCase();
  if (chainId !== "0xaa36a7") {
    status("Switching OKX Wallet to Ethereum Sepolia...");
    await switchToSepolia(injected);
  }
  provider = new BrowserProvider(injected, "any");
  await provider.send("eth_requestAccounts", []);
  const network = await provider.getNetwork();
  if (network.chainId !== 11155111n) {
    throw new Error("OKX Wallet is not connected to Ethereum Sepolia. Select Sepolia and try again.");
  }
  const signer = await provider.getSigner();
  const address = await signer.getAddress();
  updateWalletUi(address, network.chainId);
  return signer;
}

async function refreshWalletState() {
  const injected = injectedWallet();
  if (!injected) {
    updateWalletUi(undefined);
    return;
  }
  try {
    if (!provider) provider = new BrowserProvider(injected, "any");
    const accounts = await provider.send("eth_accounts", []) as string[];
    if (accounts.length === 0 || !accounts[0]) {
      updateWalletUi(undefined);
      return;
    }
    const network = await provider.getNetwork();
    updateWalletUi(accounts[0], network.chainId);
  } catch {
    updateWalletUi(undefined);
  }
}

async function deploy(artifact: { abi: InterfaceAbi; bytecode: string }, args: unknown[]) {
  const signer = await wallet();
  const factory = new ContractFactory(artifact.abi, artifact.bytecode, signer);
  const contract = await factory.deploy(...args);
  status("Deployment submitted. Waiting for block confirmation...");
  const receipt = await contract.deploymentTransaction()?.wait();
  if (!receipt) throw new Error("Deployment transaction was not confirmed.");
  const address = await contract.getAddress();
  showResult("Contract", address, `https://sepolia.etherscan.io/address/${address}`);
  status("Contract deployed successfully.");
  return address;
}

$("#connect").addEventListener("click", async () => {
  try { status("Connecting wallet..."); await wallet(); status("Wallet connected. You are ready to deploy."); }
  catch (error) { status(errorMessage(error)); }
});

$("#token-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = new FormData(event.currentTarget as HTMLFormElement);
  const name = String(form.get("name")).trim();
  const symbol = String(form.get("symbol")).trim();
  const supply = String(form.get("supply"));
  const imageUri = String(form.get("imageUri") ?? "").trim();
  if (!name || !/^[A-Za-z0-9]+$/.test(symbol) || !/^[1-9][0-9]*$/.test(supply) || (imageUri && !imageUri.startsWith("ipfs://") && !imageUri.startsWith("https://"))) {
    status("Enter a valid token name, alphanumeric symbol, and positive whole-number supply.");
    return;
  }
  try {
    if (imageUri) {
      status("Checking token logo image...");
      await verifyNftImage(resolveUri(imageUri));
    }
    status("Preparing ERC-20 deployment...");
    const address = await deploy(tokenArtifact, [name, symbol, BigInt(supply)]);
    if (imageUri) {
      try {
        const saved = JSON.parse(localStorage.getItem("caraga-token-studio.erc20-logos") ?? "{}") as Record<string, unknown>;
        saved[address.toLowerCase()] = imageUri;
        localStorage.setItem("caraga-token-studio.erc20-logos", JSON.stringify(saved));
      } catch {
        status("Token deployed, but this browser could not save its logo locally.");
      }
      const logo = document.createElement("img");
      logo.src = resolveUri(imageUri);
      logo.alt = name + " token logo";
      logo.className = "token-logo-result";
      $("#result").append(logo);
    }
    status("Your ERC-20 token is live on Sepolia.");
    const copy = document.createElement("button");
    copy.className = "copy";
    copy.type = "button";
    copy.textContent = "Copy address";
    copy.addEventListener("click", () => navigator.clipboard.writeText(address));
    $("#result").append(copy);
  } catch (error) { status(errorMessage(error)); }
});

$("#nft-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = new FormData(event.currentTarget as HTMLFormElement);
  const name = String(form.get("name")).trim();
  const symbol = String(form.get("symbol")).trim();
  const maxSupply = String(form.get("maxSupply")).trim();
  if (!name || !/^[A-Za-z0-9]+$/.test(symbol) || !/^[1-9][0-9]*$/.test(maxSupply) || BigInt(maxSupply) > 1000000n) { status("Enter a valid collection name, alphanumeric symbol, and maximum supply from 1 to 1,000,000."); return; }
  try {
    status("Preparing ERC-721 deployment...");
    const address = await deploy(nftArtifact, [name, symbol, BigInt(maxSupply)]);
    ($("#nft-address") as HTMLInputElement).value = address;
    status("Your NFT collection is deployed. Add a recipient and metadata URI to mint.");
  } catch (error) { status(errorMessage(error)); }
});

$("#mint-nft").addEventListener("click", async () => {
  const address = ($("#nft-address") as HTMLInputElement).value.trim();
  const recipient = ($("#nft-recipient") as HTMLInputElement).value.trim();
  const uri = ($("#nft-uri") as HTMLInputElement).value.trim();
  if (!isAddress(address) || !isAddress(recipient) || (!uri.startsWith("ipfs://") && !uri.startsWith("https://"))) {
    status("Enter valid contract and recipient addresses, plus an IPFS or HTTPS metadata URI.");
    return;
  }
  try {
    status("Checking NFT image and preparing on-chain metadata...");
    const imageUrl = resolveImageUri(uri);
    await verifyNftImage(imageUrl);
    const nftName = ($("#nft-name") as HTMLInputElement).value.trim() || "Caraga Workshop NFT";
    const description = ($("#nft-description") as HTMLInputElement).value.trim();
    const metadataUri = createNftMetadataUri(uri, nftName, description);
    const signer = await wallet();
    if (!provider) throw new Error("Wallet provider is unavailable. Reconnect OKX Wallet.");
    const code = await provider.getCode(address);
    if (code === "0x") throw new Error("No NFT contract was found at that address on Sepolia. Check the contract address.");
    const contract = new Contract(address, nftArtifact.abi, signer);
    const owner = await contract.owner() as string;
    const signerAddress = await signer.getAddress();
    if (owner.toLowerCase() !== signerAddress.toLowerCase()) {
      throw new Error("Only the wallet that deployed this NFT collection can mint. Reconnect the collection owner's OKX account.");
    }
    status("Mint transaction submitted. Confirm it in OKX Wallet...");
    const tx = await contract.mint(recipient, metadataUri);
    const receipt = await tx.wait();
    if (!receipt) throw new Error("Mint transaction was not confirmed.");
    showResult("Mint transaction", tx.hash, `https://sepolia.etherscan.io/tx/${tx.hash}`);
    status("NFT minted successfully.");
  } catch (error) { status(errorMessage(error)); }
});

const injected = injectedWallet();
injected?.on?.("chainChanged", () => { provider = undefined; void refreshWalletState(); });
injected?.on?.("accountsChanged", () => { void refreshWalletState(); });
restoreLatestTransaction();
void refreshWalletState();
