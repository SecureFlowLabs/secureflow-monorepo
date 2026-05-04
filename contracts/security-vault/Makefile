# Makefile for Security Vault Soroban Contract

.PHONY: build test clean deploy

# Build the contract
build:
	cargo build --target wasm32-unknown-unknown --release

# Run tests
test:
	cargo test

# Clean build artifacts
clean:
	cargo clean
	rm -f target/wasm32-unknown-unknown/release/*.wasm

# Deploy to testnet (requires soroban-cli)
deploy-testnet:
	soroban contract deploy --wasm target/wasm32-unknown-unknown/release/security_vault.wasm --source-account <SOURCE_ACCOUNT> --network testnet

# Deploy to mainnet (requires soroban-cli)
deploy-mainnet:
	soroban contract deploy --wasm target/wasm32-unknown-unknown/release/security_vault.wasm --source-account <SOURCE_ACCOUNT> --network mainnet

# Initialize contract
initialize:
	soroban contract invoke --id <CONTRACT_ID> --source-account <SOURCE_ACCOUNT> --network <NETWORK> initialize --owner <OWNER_ADDRESS>

# Build for development
build-dev:
	cargo build --target wasm32-unknown-unknown
