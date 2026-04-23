#  ZK-Block Counter: Full-Stack Starknet Integration

A guide to a decentralized counter application using Cairo DSL. This is meant to show 
how the power of STARK is manifested in verifiable computation via Cairo and Starknet.

##  Project Architecture & Flow

This project bridges the gap between high-performance ZK-proof logic and a modern user interface.

```text
    [ BACKEND / CAIRO ]                      [ FRONTEND / NEXT.JS ]
    ┌─────────────────┐                      ┌─────────────────────┐
    │  src/lib.cairo  │                      │    Components       │
    │ (Logic: u128)   │                      │ (WalletBar/Counter) │
    └────────┬────────┘                      └──────────┬──────────┘
             │                                          │
       [ SCARB BUILD ]                        [ STARKNET-REACT ]
             │                                          │
    ┌────────▼────────┐                      ┌──────────▼──────────┐
    │   target/dev/   │                      │      Providers      │
    │ (Sierra/CASM)   │                      │     (ArgentX ) │
    └────────┬────────┘                      └──────────┬──────────┘
             │                                          │
      [ DEPLOY.TS ]                 
             │                                          │
    ┌────────▼────────┐          READ/WRITE         ┌───▼───┐
    │STARKNET SEPOLIA ◄─────────────────────────────┤ WALLET│
    └─────────────────┘                             └───────┘
```

---

## Step-by-Step Execution

### 1. Smart Contract Development
The contract is written in Cairo. It handles addition and subtraction while preventing underflows (negative numbers).
*   **Build**: Run `scarb build` to generate the JSON artifacts.
Remember to set sierra to true in the toml to get CASM- compiled.circuit.json

### 2. The Deployment Bridge
The `deploy.ts` script uses **Starknet.js** to handle the heavy lifting:
*   **Declare**: Uploads the contract "blueprint" (ClassHash).
*   **Deploy**: Creates a live instance on **Sepolia Testnet**.
*   **Artifacts**: Generates `abi.json` which the frontend needs to "talk" to the contract.

### 3. Frontend Integration
The frontend is built with **Next.js** and **Starknet-React**.

**Packages?**
*   `@starknet-react/core`: Provides hooks like `useAccount()` and `useConnect()`.
*   `@starknet-react/chains`: Tells the app about Sepolia/Mainnet settings.
*   `starknet`: The core SDK for mathematical operations and encoding.
*   `get-starknet-core`: The standard for detecting browser wallets.

---

##  Directory Map

```text
counter_dapp/
├── .env                        # Secrets variables
├── .gitignore                  # Filter for node_modules & target
├── deploy.ts                   # Starknet.js Deployment logic
├── src/lib.cairo               # Cairo Smart Contract
├── abi.json                    # Generated after deployment
└── Web/                        # THE FRONTEND DIRECTORY
    └── starknet-counter/       # Next.js Application
        ├── public/abi.json     # Copy from root to here
        ├── app/
        │   ├── components/
        │   │   ├── Providers.tsx   # Network & Wallet config
        │   │   └── WalletBar.tsx   # Connection UI
        │   └── layout.tsx          # App entry point
        └── package.json
```

---

##  Setup & Installation

### Backend (Root)
1.  **Configure Environment**: Create `.env` and add `Priv_Key` and `Wallet_Addr`.
2.  **Deploy**: 
    ```bash
    npx tsx deploy.ts
    ```

### Frontend (Web)
1.  **Create App**:
    ```bash
    mkdir Web && cd Web
    npx create-next-app@latest starknet-counter
    cd starknet-counter
    ```
2.  **Install Starknet Dependencies**:
    ```bash
    npm install @starknet-react/core @starknet-react/chains starknet get-starknet-core --legacy-peer-deps
    ```
3.  **Run the Frontend**:
    ```bash
    npm run dev
    ```

---

