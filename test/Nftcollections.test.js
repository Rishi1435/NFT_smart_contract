const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("NftCollection", function () {
  let NftCollection;
  let nft;
  let owner, addr1, addr2;
  const MAX_SUPPLY = 5;
  const BASE_URI = "https://api.example.com/metadata/";

  beforeEach(async function () {
    [owner, addr1, addr2] = await ethers.getSigners();
    NftCollection = await ethers.getContractFactory("NftCollection");
    nft = await NftCollection.deploy("TestNFT", "TNFT", MAX_SUPPLY, BASE_URI);
  });

  describe("Deployment", function () {
    it("Should set the right owner", async function () {
      expect(await nft.owner()).to.equal(owner.address);
    });

    it("Should set the correct max supply", async function () {
      expect(await nft.maxSupply()).to.equal(MAX_SUPPLY);
    });
  });

  describe("Minting", function () {
    it("Should allow owner to mint", async function () {
      await nft.safeMint(addr1.address);
      expect(await nft.balanceOf(addr1.address)).to.equal(1);
      expect(await nft.ownerOf(1)).to.equal(addr1.address);
    });

    it("Should fail if non-owner tries to mint", async function () {
      await expect(
        nft.connect(addr1).safeMint(addr1.address)
      ).to.be.revertedWithCustomError(nft, "OwnableUnauthorizedAccount");
    });

    it("Should fail if max supply is exceeded", async function () {
      // Mint up to max supply
      for (let i = 0; i < MAX_SUPPLY; i++) {
        await nft.safeMint(addr1.address);
      }
      // Attempt to mint one more
      await expect(nft.safeMint(addr1.address)).to.be.revertedWith("Max supply reached");
    });
  });

  describe("Transfers", function () {
    beforeEach(async function () {
      await nft.safeMint(owner.address); // Mint Token ID 1 to owner
    });

    it("Should transfer token between accounts", async function () {
      await nft.transferFrom(owner.address, addr1.address, 1);
      expect(await nft.ownerOf(1)).to.equal(addr1.address);
    });

    it("Should fail if sender is not owner or approved", async function () {
      await expect(
        nft.connect(addr1).transferFrom(owner.address, addr2.address, 1)
      ).to.be.revertedWithCustomError(nft, "ERC721InsufficientApproval");
    });

    it("Should fail if transferring to zero address", async function () {
      await expect(
        nft.transferFrom(owner.address, ethers.ZeroAddress, 1)
      ).to.be.revertedWithCustomError(nft, "ERC721InvalidReceiver");
    });
  });

  describe("Approvals", function () {
    beforeEach(async function () {
      await nft.safeMint(owner.address);
    });

    it("Should allow approved address to transfer", async function () {
      await nft.approve(addr1.address, 1);
      await nft.connect(addr1).transferFrom(owner.address, addr2.address, 1);
      expect(await nft.ownerOf(1)).to.equal(addr2.address);
    });

    it("Should allow operator to transfer all tokens", async function () {
      await nft.setApprovalForAll(addr1.address, true);
      await nft.connect(addr1).transferFrom(owner.address, addr2.address, 1);
      expect(await nft.ownerOf(1)).to.equal(addr2.address);
    });
  });

  describe("Metadata", function () {
    it("Should return correct token URI", async function () {
      await nft.safeMint(addr1.address);
      // OpenZeppelin concatenates baseURI + tokenId
      expect(await nft.tokenURI(1)).to.equal(BASE_URI + "1");
    });
  });

  describe("Pausing", function () {
    it("Should prevent transfers when paused", async function () {
      await nft.safeMint(owner.address);
      await nft.pause();
      await expect(
        nft.transferFrom(owner.address, addr1.address, 1)
      ).to.be.revertedWithCustomError(nft, "EnforcedPause");
    });

    it("Should prevent minting when paused", async function () {
      await nft.pause();
      await expect(nft.safeMint(owner.address)).to.be.revertedWithCustomError(nft, "EnforcedPause");
    });
  });
});