// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {WorkshopNFT} from "../contracts/WorkshopNFT.sol";

interface Vm {
    function envUint(string calldata key) external returns (uint256);
    function startBroadcast(uint256 privateKey) external;
    function stopBroadcast() external;
}

contract DeployNFT {
    Vm private constant vm = Vm(address(uint160(uint256(keccak256("hevm cheat code")))));

    function run() external {
        vm.startBroadcast(vm.envUint("DEPLOYER_PRIVATE_KEY"));
        WorkshopNFT nft = new WorkshopNFT("Caraga Workshop NFT", "CWNFT", 100);
        vm.stopBroadcast();
        nft;
    }
}
