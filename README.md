<div align="center">
  <h1>🔐 SuiWhisper</h1>
  <h3>Secure, One-Time View Messages on Sui Blockchain</h3>
  
  [![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
  [![Built with Sui](https://img.shields.io/badge/Built%20with-Sui-6F48F4)](https://sui.io/)
  [![React](https://img.shields.io/badge/React-18.2.0-61DAFB?logo=react)](https://reactjs.org/)
  [![TypeScript](https://img.shields.io/badge/TypeScript-4.9.5-3178C6?logo=typescript)](https://www.typescriptlang.org/)
  
  A decentralized, self-destructing messaging application built on Sui blockchain. Messages can only be viewed once before being permanently deleted, ensuring maximum privacy and security.
</div>

## 🌟 Features

- **One-Time View**: Notes can only be viewed once
- **End-to-End Encryption**: Content is encrypted client-side using AES-256-GCM
- **Blockchain Storage**: Notes stored on Sui blockchain (immutable and decentralized)
- **Wallet Integration**: Slush wallet support for authentication
- **Expiration**: Set custom expiration times for notes
- **Privacy First**: Plaintext never touches the blockchain

## 🏗️ Architecture

- **Frontend**: React + TypeScript + Vite + TailwindCSS
- **Blockchain**: Sui Network
- **Smart Contract**: Sui Move
- **Wallet**: Slush Wallet (via @mysten/dapp-kit)
- **Encryption**: Web Crypto API (AES-256-GCM)

## 🚀 Quick Start

### Prerequisites
1. **Node.js** (v18 or higher)
2. **Sui CLI** - Install from [Sui Docs](https://docs.sui.io/build/install)
3. **Slush Wallet** - Browser extension

### 1. Install Dependencies
```bash
npm install
```

### 2. Deploy Smart Contract
```bash
cd sui-contracts
sui move build
sui client publish --gas-budget 100000000
# Save the Package ID from the output
```

### 3. Configure Environment
```bash
cp .env.example .env
# Edit .env and add your Package ID
# VITE_SUI_PACKAGE_ID=0xYOUR_PACKAGE_ID
```

### 4. Run Development Server
```bash
npm run dev
```
Visit `http://localhost:5173`

## 🧩 Project Structure
```
project/
├── sui-contracts/          # Sui Move smart contracts
│   ├── sources/
│   │   └── secret_note.move
│   ├── tests/
│   │   └── secret_note_tests.move
│   └── Move.toml
├── src/                    # Frontend source code
│   ├── components/         # React components
│   ├── hooks/              # Custom hooks
│   ├── lib/                # Utilities
│   ├── pages/              # Page components
│   └── main.tsx            # App entry point
└── package.json
```

## 🔧 Smart Contract

### Functions
- `create_secret_note(encrypted_content, expires_at)` - Create a new note
- `reveal_note(note)` - View a note (one-time)
- `delete_note(note)` - Delete a note (owner only)

## 🔐 Security
- Client-side encryption (AES-256-GCM)
- One-time view enforcement
- Time-based expiration
- Wallet authentication

## 🚀 Deployment

### Smart Contract
```bash
sui client switch --env mainnet
sui client publish --gas-budget 100000000
```

### Frontend
```bash
npm run build
# Deploy to Vercel/Netlify
```

## 🤝 Contributing
1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing`)
5. Open a Pull Request

## 📄 License
This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🔗 Useful Links
- [Sui Documentation](https://docs.sui.io/)
- [Sui Explorer](https://suiexplorer.com/)
- [Slush Wallet](https://docs.slushwallet.com/)

Contributions welcome! Please open an issue or PR.

## 🙏 Acknowledgments

- Built with [Sui](https://sui.io/)
- Inspired by self-destructing message services
- Community modules from [sui-move-community-modules](https://github.com/sui-foundation/sui-move-community-modules)

---

**Built on Sui Network** 🔒
