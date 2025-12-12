// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";

contract NftCollection is ERC721, Ownable, Pausable {
    // State Variables
    uint256 public immutable maxSupply;
    uint256 private _nextTokenId;
    string private _baseTokenURI;

    // Events
    event BaseURIUpdated(string newBaseURI);

    /**
     * @dev Constructor sets the collection details and max supply.
     * @param name_ Name of the collection
     * @param symbol_ Symbol of the collection
     * @param maxSupply_ Maximum number of tokens that can ever be minted
     * @param initialBaseURI_ The base URL for metadata
     */
    constructor(
        string memory name_,
        string memory symbol_,
        uint256 maxSupply_,
        string memory initialBaseURI_
    ) ERC721(name_, symbol_) Ownable(msg.sender) {
        require(maxSupply_ > 0, "Max supply must be greater than zero");
        maxSupply = maxSupply_;
        _baseTokenURI = initialBaseURI_;
        // Start IDs at 1 for better UX (optional convention)
        _nextTokenId = 1;
    }

    /**
     * @dev Mints a new token to the specified address.
     * Requirements:
     * - Contract must not be paused.
     * - Caller must be owner.
     * - Max supply must not be exceeded.
     */
    function safeMint(address to) external onlyOwner whenNotPaused {
        uint256 tokenId = _nextTokenId;
        require(tokenId <= maxSupply, "Max supply reached");
        
        _nextTokenId++;
        _safeMint(to, tokenId);
    }

    /**
     * @dev Returns the current number of minted tokens (Token ID counter - 1).
     */
    function totalSupply() external view returns (uint256) {
        return _nextTokenId - 1;
    }

    /**
     * @dev Base URI for computing {tokenURI}. 
     */
    function _baseURI() internal view override returns (string memory) {
        return _baseTokenURI;
    }

    /**
     * @dev Updates the Base URI. Only owner.
     */
    function setBaseURI(string memory newBaseURI) external onlyOwner {
        _baseTokenURI = newBaseURI;
        emit BaseURIUpdated(newBaseURI);
    }

    /**
     * @dev Pauses minting and transfers. Only owner.
     */
    function pause() external onlyOwner {
        _pause();
    }

    /**
     * @dev Unpauses the contract. Only owner.
     */
    function unpause() external onlyOwner {
        _unpause();
    }

    // The following functions are overrides required by Solidity.
    // We hook into the _update function (OpenZeppelin v5) to enforce pause state on transfers.
    function _update(address to, uint256 tokenId, address auth)
        internal
        override
        whenNotPaused
        returns (address)
    {
        return super._update(to, tokenId, auth);
    }
}