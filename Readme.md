
# TON Jetton Token Project — Modern Guide

## Overview
This project provides a complete workflow for deploying, minting, burning, and transferring Jetton tokens on the TON blockchain using Tact smart contracts and Blueprint scripts.

---

## Project Structure

```
TON-Smart-Contract/
├── contracts/
│   ├── JettonMaster.tact      # Jetton master contract
│   └── JettonWallet.tact      # Jetton wallet contract
├── scripts/
│   ├── deployJetton.ts        # Deploy and configure your token
│   ├── mintMore.ts            # Mint additional tokens
│   ├── burn.ts                # Burn tokens from your wallet
│   └── transfer.ts            # Transfer tokens to another wallet
├── tests/                     # Test scripts
├── wrappers/                  # Auto-generated TypeScript wrappers
├── .env                       # Your wallet mnemonic (not committed)
├── package.json
└── ...
```

---

## 1. Prerequisites

- Node.js 18+
- [Blueprint CLI](https://github.com/ton-org/blueprint)
- TON wallet (mnemonic)

---

## 2. Setup

1. **Clone the project:**
    ```bash
    git clone https://github.com/defidragon2022/TON-Smart-Contract
    cd TON-Smart-Contract
    npm install
    ```
2. **Configure your token:**
    - Edit `scripts/deployJetton.ts` and update the `TOKEN_CONFIG` block with your token details (name, symbol, image, total supply, etc).
    
3. **Create your .env file:**
    - Add your wallet mnemonic:
      ```
      MNEMONIC="word1 word2 ... word24"
      ```
    - **Never commit this file!**

---

## 3. Build Contracts

```bash
npx blueprint build
```
This generates compiled contracts and TypeScript wrappers.

---

## 4. Deploy Your Jetton

```bash
npx blueprint run deployJetton --testnet
```
Follow the console output for your JettonMaster and wallet addresses.

---

## 5. Mint, Burn, and Transfer Tokens

### Mint More Tokens
Edit `scripts/mintMore.ts` to set the recipient and amount, then run:
```bash
npx blueprint run mintMore --testnet
```

### Burn Tokens
Edit `scripts/burn.ts` to set the wallet and amount, then run:
```bash
npx blueprint run burn --testnet
```

### Transfer Tokens
Edit `scripts/transfer.ts` to set the recipient and amount, then run:
```bash
npx blueprint run transfer --testnet
```

---

## 6. Deploy to Mainnet

After testing, deploy to mainnet:
```bash
npx blueprint run deployJetton --mainnet
```
> ⚠️ Make sure your wallet has enough TON for gas.

---

## 7. Troubleshooting

| Error | Solution |
|-------|----------|
| `Cannot find module '../wrappers/JettonMaster'` | Run `npx blueprint build` |
| `Not enough balance` | Get testnet TON from [@testgiver_ton_bot](https://t.me/testgiver_ton_bot) |
| `Compilation failed` | Ensure both .tact files are in `contracts/` |
| `Image not showing` | Use a public HTTPS URL for your image |
| `Duplicate message op` | Ensure message types are unique |

---

## 8. Resources

- [TON Testnet Explorer](https://testnet.tonviewer.com)
- [TON Mainnet Explorer](https://tonviewer.com)
- [Testnet Faucet](https://t.me/testgiver_ton_bot)
- [Tact Documentation](https://docs.tact-lang.org)
- [Blueprint Documentation](https://github.com/ton-org/blueprint)
- [Jetton Standard (TEP-74)](https://github.com/ton-blockchain/TEPs/blob/master/text/0074-jettons-standard.md)

---

## 9. Security & Best Practices

- **Never share your mnemonic or commit it to version control.**
- Always test on testnet before deploying to mainnet.
- Use strong, unique images and metadata for your token.
- Review and test all scripts before running with real funds.

---

