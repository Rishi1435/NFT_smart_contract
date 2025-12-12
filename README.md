# ERC-721 NFT Smart Contract Submission

This repository contains a secure, gas-efficient ERC-721 Smart Contract with a complete test suite and Docker configuration.

## Features
- **ERC-721 Standard**: Full compatibility for wallets and marketplaces.
- **Max Supply**: Hard cap on the number of tokens to prevent inflation.
- **Access Control**: `Ownable` pattern for minting and pausing.
- **Security**: `Pausable` functionality to freeze transfers in emergencies.
- **Metadata**: Configurable Base URI strategy.

## Prerequisites
- Docker (Desktop or Engine)

## How to Run (Docker)

No manual dependency installation is required. Everything runs inside the isolated container.

1. **Build the Image**
   Run the following command from the root of this directory:
   ```bash
   docker build -t nft-contract .