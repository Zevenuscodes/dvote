// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "./Election.sol";

contract ElectionFactory {
    address public owner;
    address[] public elections;

    event ElectionCreated(address indexed election, string title);

    modifier onlyOwner() {
        require(msg.sender == owner, "Not owner");
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    function createElection(
        string memory _title,
        string memory _description,
        string[] memory _candidates,
        uint256 _startTime,
        uint256 _endTime
    ) external returns (address) {
        Election election = new Election(
            _title,
            _description,
            _candidates,
            _startTime,
            _endTime,
            msg.sender
        );
        elections.push(address(election));
        emit ElectionCreated(address(election), _title);
        return address(election);
    }

    function getElections() external view returns (address[] memory) {
        return elections;
    }
}
