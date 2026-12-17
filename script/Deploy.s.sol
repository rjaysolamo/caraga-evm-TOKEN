// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {WorkshopToken} from "../contracts/WorkshopToken.sol";
import {WorkshopNFT} from "../contracts/WorkshopNFT.sol";

interface Vm {
    function envUint(string calldata key) external returns (uint256);
    function startBroadcast(uint256 privateKey) external;
    function stopBroadcast() external;
}

contract Deploy {
    Vm private constant vm = Vm(address(uint160(uint256(keccak256("hevm cheat code")))));

    function run() external {
        vm.startBroadcast(vm.envUint("DEPLOYER_PRIVATE_KEY"));

        WorkshopToken token = new WorkshopToken("Caraga Workshop Token", "CWT", 1_000_000);
        WorkshopNFT nft = new WorkshopNFT("Caraga Workshop NFT", "CWNFT", 100);

        vm.stopBroadcast();

        // forge script reports CREATE addresses in its execution output.
        token;
        nft;
    }
}
