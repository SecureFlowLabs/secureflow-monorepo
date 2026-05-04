# SecureFlow-AI Monorepo

A comprehensive transaction monitoring system for the Drip Stellar Wave network, built with pnpm and Turborepo.

## Architecture

This monorepo contains three main components:

### 📱 `apps/dashboard`
- **Framework**: Next.js 14 with App Router
- **Purpose**: Web dashboard for monitoring and visualizing Stellar transactions
- **Features**: Real-time alerts, transaction history, security analytics

### 🔒 `contracts/security-vault`
- **Framework**: Soroban (Rust)
- **Purpose**: Smart contract for secure transaction vault using Protocol 26 standards
- **Features**: Address authorization, vault locking, transaction counting

### 🤖 `packages/ai-engine`
- **Framework**: TypeScript
- **Purpose**: Shared library for AI-powered transaction monitoring
- **Features**: Real-time monitoring, security analysis, pattern detection

## Quick Start

### Prerequisites
- Node.js 18+
- pnpm 8+
- Rust (for Soroban contracts)
- Soroban CLI

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd secureflow-monorepo

# Install dependencies
pnpm install

# Build all packages
pnpm build
```

### Development

```bash
# Start development servers
pnpm dev

# Run tests
pnpm test

# Lint all packages
pnpm lint

# Type check
pnpm type-check
```

## Package Scripts

### Root Level
- `pnpm build` - Build all packages
- `pnpm dev` - Start development servers
- `pnpm lint` - Lint all packages
- `pnpm type-check` - Type check all packages
- `pnpm clean` - Clean build artifacts

### Dashboard App
```bash
pnpm --filter @secureflow/dashboard dev
pnpm --filter @secureflow/dashboard build
pnpm --filter @secureflow/dashboard lint
```

### AI Engine Package
```bash
pnpm --filter @secureflow/ai-engine build
pnpm --filter @secureflow/ai-engine test
pnpm --filter @secureflow/ai-engine lint
```

### Security Vault Contract
```bash
cd contracts/security-vault
make build
make test
make deploy-testnet
```

## Configuration

### Environment Variables

Create `.env.local` in the dashboard app:

```env
NEXT_PUBLIC_STELLAR_NETWORK=testnet
NEXT_PUBLIC_SECURITY_VAULT_CONTRACT=<contract-id>
```

### AI Engine Configuration

The AI engine accepts a monitoring configuration:

```typescript
const config = {
  enabled: true,
  checkInterval: 5000,
  alertThresholds: {
    maxAmount: "10000",
    maxTransactionsPerMinute: 10,
    suspiciousPatterns: ["round_amount", "rapid_sequence"]
  },
  blacklist: [],
  contractAddresses: []
};
```

## Deployment

### Dashboard
```bash
pnpm --filter @secureflow/dashboard build
# Deploy the .next folder to your hosting provider
```

### Security Vault Contract
```bash
cd contracts/security-vault
make deploy-mainnet
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests and linting
5. Submit a pull request

## License

MIT License - see LICENSE file for details.
