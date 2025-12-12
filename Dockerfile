# Use a lightweight Node.js image
FROM node:20-alpine

# Set working directory
WORKDIR /app

# Copy package definition files first to leverage Docker cache
COPY package*.json ./

# Install dependencies
RUN npm ci

# Copy the rest of the application source code
COPY . .

# Compile contracts to ensure validity before running tests
RUN npx hardhat compile

# Default command executes the test suite
CMD ["npx", "hardhat", "test"]