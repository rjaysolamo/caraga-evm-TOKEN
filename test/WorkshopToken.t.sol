// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {WorkshopToken} from "../contracts/WorkshopToken.sol";

contract WorkshopTokenTest {
    function testMintsFixedInitialSupplyToDeployer() external {
        WorkshopToken token = new WorkshopToken("Workshop Token", "WT", 1_000_000);
        require(token.totalSupply() == 1_000_000 ether, "incorrect total supply");
        require(token.balanceOf(address(this)) == 1_000_000 ether, "incorrect deployer balance");
    }

    function testRejectsZeroInitialSupply() external {
        (bool success,) = address(this).call(
            abi.encodeWithSelector(this.deployZeroSupply.selector)
        );
        require(!success, "zero supply deployment should fail");
    }

    function deployZeroSupply() external {
        new WorkshopToken("Workshop Token", "WT", 0);
    }
}
