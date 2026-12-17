// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {WorkshopNFT} from "../contracts/WorkshopNFT.sol";

contract NonOwner {
    function mint(WorkshopNFT nft, address recipient) external {
        nft.mint(recipient, "ipfs://metadata");
    }
}

contract WorkshopNFTTest {
    function testOwnerCanMintAndSupplyIncrements() external {
        WorkshopNFT nft = new WorkshopNFT("Workshop NFT", "WNFT", 2);
        address recipient = address(0xBEEF);
        uint256 tokenId = nft.mint(recipient, "ipfs://one");

        require(tokenId == 0, "first token ID must be zero");
        require(nft.ownerOf(tokenId) == recipient, "incorrect NFT owner");
        require(nft.totalSupply() == 1, "supply did not increment");
        require(nft.maxSupply() == 2, "incorrect max supply");
        require(
            keccak256(bytes(nft.tokenURI(tokenId))) == keccak256(bytes("ipfs://one")),
            "incorrect token URI"
        );
    }

    function testOnlyOwnerCanMint() external {
        WorkshopNFT nft = new WorkshopNFT("Workshop NFT", "WNFT", 2);
        NonOwner caller = new NonOwner();
        (bool success,) = address(caller).call(
            abi.encodeCall(caller.mint, (nft, address(this)))
        );
        require(!success, "non-owner mint should fail");
    }

    function testCannotExceedMaximumSupply() external {
        WorkshopNFT nft = new WorkshopNFT("Workshop NFT", "WNFT", 1);
        nft.mint(address(0xBEEF), "ipfs://one");
        (bool success,) = address(nft).call(
            abi.encodeCall(nft.mint, (address(0xCAFE), "ipfs://two"))
        );
        require(!success, "mint beyond max supply should fail");
        require(nft.totalSupply() == 1, "failed mint changed supply");
    }
}
