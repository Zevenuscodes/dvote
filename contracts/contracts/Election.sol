// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract Election {
    address public owner;
    string public title;
    string public description;
    uint256 public startTime;
    uint256 public endTime;

    // Whitelist of eligible voters, managed off-chain and synced on-chain by admin
    mapping(address => bool) public whitelist;

    struct Candidate {
        string name;
        uint256 voteCount;
    }

    Candidate[] public candidates;
    mapping(address => bool) public hasVoted;

    event Voted(address indexed voter, uint256 indexed candidateId);
    event ElectionEnded(uint256 timestamp);
    event Whitelisted(address indexed voter, bool allowed);

    modifier onlyOwner() {
        require(msg.sender == owner, "Not owner");
        _;
    }

    modifier onlyDuringElection() {
        require(block.timestamp >= startTime && block.timestamp <= endTime, "Election not live");
        _;
    }

    constructor(
        string memory _title,
        string memory _description,
        string[] memory _candidates,
        uint256 _startTime,
        uint256 _endTime,
        address _owner
    ) {
        require(_candidates.length >= 2, "Need at least 2 candidates");
        require(_endTime > _startTime, "End must be after start");
        title = _title;
        description = _description;
        startTime = _startTime;
        endTime = _endTime;
        owner = _owner;

        for (uint256 i = 0; i < _candidates.length; i++) {
            candidates.push(Candidate({name: _candidates[i], voteCount: 0}));
        }
    }

    // Whitelist management
    function addWhitelisted(address[] calldata voters) external onlyOwner {
        for (uint256 i = 0; i < voters.length; i++) {
            address v = voters[i];
            whitelist[v] = true;
            emit Whitelisted(v, true);
        }
    }

    function removeWhitelisted(address[] calldata voters) external onlyOwner {
        for (uint256 i = 0; i < voters.length; i++) {
            address v = voters[i];
            whitelist[v] = false;
            emit Whitelisted(v, false);
        }
    }

    // Single-address whitelist helpers (for frontend/backward-compat convenience)
    function addToWhitelist(address voter) external onlyOwner {
        require(!whitelist[voter], "Voter already whitelisted");
        whitelist[voter] = true;
        emit Whitelisted(voter, true);
    }

    function removeFromWhitelist(address voter) external onlyOwner {
        require(whitelist[voter], "Voter not whitelisted");
        whitelist[voter] = false;
        emit Whitelisted(voter, false);
    }

    function checkWhitelist(address voter) external view returns (bool) {
        return whitelist[voter];
    }

    function vote(uint256 candidateId) external onlyDuringElection {
        require(!hasVoted[msg.sender], "Already voted");
        require(whitelist[msg.sender], "Not whitelisted");
        require(candidateId < candidates.length, "Invalid candidate");
        hasVoted[msg.sender] = true;
        candidates[candidateId].voteCount += 1;
        emit Voted(msg.sender, candidateId);
    }

    function getCandidates() external view returns (Candidate[] memory) {
        return candidates;
    }

    function getCandidate(uint256 candidateId) external view returns (string memory, uint256) {
        require(candidateId < candidates.length, "Invalid candidate");
        Candidate memory c = candidates[candidateId];
        return (c.name, c.voteCount);
    }

    function endElection() external {
        require(block.timestamp < endTime, "Already ended");
        endTime = block.timestamp;
        emit ElectionEnded(block.timestamp);
    }
}
