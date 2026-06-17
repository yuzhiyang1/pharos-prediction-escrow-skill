// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @title PredictionEscrowMarket
/// @notice Agent-native prediction escrow for objective outcomes on Pharos.
/// @dev This reference contract uses native PHRS/PROS stakes for a simple MVP.
contract PredictionEscrowMarket {
    enum Outcome {
        Unresolved,
        Yes,
        No,
        Invalid
    }

    struct Market {
        address creator;
        address resolver;
        uint64 closeTime;
        uint64 resolvedAt;
        Outcome outcome;
        string question;
        string evidenceSpec;
        string evidenceURI;
        uint256 yesPool;
        uint256 noPool;
        bool exists;
    }

    struct Position {
        uint256 yesStake;
        uint256 noStake;
        bool claimed;
    }

    struct Reputation {
        uint64 resolvedMarkets;
        uint64 correctPredictions;
        uint256 totalStaked;
        uint256 totalWon;
    }

    uint256 public nextMarketId = 1;
    bool private locked;

    mapping(uint256 => Market) public markets;
    mapping(uint256 => mapping(address => Position)) public positions;
    mapping(address => Reputation) public reputations;

    event MarketCreated(
        uint256 indexed marketId,
        address indexed creator,
        address indexed resolver,
        uint64 closeTime,
        string question,
        string evidenceSpec
    );

    event Staked(
        uint256 indexed marketId,
        address indexed forecaster,
        bool indexed yesSide,
        uint256 amount
    );

    event EvidenceSubmitted(
        uint256 indexed marketId,
        address indexed submitter,
        string evidenceURI
    );

    event MarketResolved(
        uint256 indexed marketId,
        Outcome outcome,
        string evidenceURI
    );

    event PayoutClaimed(
        uint256 indexed marketId,
        address indexed forecaster,
        uint256 payout
    );

    modifier marketExists(uint256 marketId) {
        require(markets[marketId].exists, "market not found");
        _;
    }

    modifier nonReentrant() {
        require(!locked, "reentrant call");
        locked = true;
        _;
        locked = false;
    }

    /// @notice Disable direct payments so funds are always tied to a market.
    receive() external payable {
        revert("use stake");
    }

    /// @notice Create a market with a human-readable question and evidence rule.
    function createMarket(
        string calldata question,
        uint64 closeTime,
        address resolver,
        string calldata evidenceSpec
    ) external returns (uint256 marketId) {
        require(bytes(question).length > 0, "question required");
        require(bytes(evidenceSpec).length > 0, "evidence required");
        require(closeTime > block.timestamp, "close time in past");
        require(resolver != address(0), "resolver required");

        marketId = nextMarketId++;
        markets[marketId] = Market({
            creator: msg.sender,
            resolver: resolver,
            closeTime: closeTime,
            resolvedAt: 0,
            outcome: Outcome.Unresolved,
            question: question,
            evidenceSpec: evidenceSpec,
            evidenceURI: "",
            yesPool: 0,
            noPool: 0,
            exists: true
        });

        emit MarketCreated(
            marketId,
            msg.sender,
            resolver,
            closeTime,
            question,
            evidenceSpec
        );
    }

    /// @notice Stake native token on YES or NO before the market closes.
    function stake(
        uint256 marketId,
        bool yesSide
    ) external payable marketExists(marketId) {
        Market storage market = markets[marketId];
        require(block.timestamp < market.closeTime, "market closed");
        require(market.outcome == Outcome.Unresolved, "already resolved");
        require(msg.value > 0, "stake required");

        Position storage position = positions[marketId][msg.sender];

        if (yesSide) {
            position.yesStake += msg.value;
            market.yesPool += msg.value;
        } else {
            position.noStake += msg.value;
            market.noPool += msg.value;
        }

        reputations[msg.sender].totalStaked += msg.value;
        emit Staked(marketId, msg.sender, yesSide, msg.value);
    }

    /// @notice Submit an evidence URI before or during resolution.
    /// @dev The URI can be an HTTPS URL, IPFS CID, GitHub URL, or chain proof.
    function submitEvidence(
        uint256 marketId,
        string calldata evidenceURI
    ) external marketExists(marketId) {
        Market storage market = markets[marketId];
        require(
            msg.sender == market.creator || msg.sender == market.resolver,
            "not evidence submitter"
        );
        require(bytes(evidenceURI).length > 0, "evidence URI required");
        require(market.outcome == Outcome.Unresolved, "already resolved");

        market.evidenceURI = evidenceURI;
        emit EvidenceSubmitted(marketId, msg.sender, evidenceURI);
    }

    /// @notice Resolve the market after close time with YES, NO, or INVALID.
    function resolve(
        uint256 marketId,
        Outcome outcome,
        string calldata finalEvidenceURI
    ) external marketExists(marketId) {
        Market storage market = markets[marketId];
        require(msg.sender == market.resolver, "not resolver");
        require(block.timestamp >= market.closeTime, "not closed");
        require(market.outcome == Outcome.Unresolved, "already resolved");
        require(outcome != Outcome.Unresolved, "bad outcome");
        require(bytes(finalEvidenceURI).length > 0, "final evidence required");

        market.outcome = outcome;
        market.resolvedAt = uint64(block.timestamp);
        market.evidenceURI = finalEvidenceURI;

        emit MarketResolved(marketId, outcome, finalEvidenceURI);
    }

    /// @notice Claim the payout after the resolver has finalized the outcome.
    function claim(
        uint256 marketId
    ) external marketExists(marketId) nonReentrant returns (uint256 payout) {
        Market storage market = markets[marketId];
        Position storage position = positions[marketId][msg.sender];

        require(market.outcome != Outcome.Unresolved, "not resolved");
        require(!position.claimed, "already claimed");

        uint256 yesStake = position.yesStake;
        uint256 noStake = position.noStake;
        require(yesStake + noStake > 0, "no position");

        position.claimed = true;

        if (market.outcome == Outcome.Invalid) {
            payout = yesStake + noStake;
        } else {
            bool wonYes = market.outcome == Outcome.Yes;
            uint256 winningStake = wonYes ? yesStake : noStake;
            uint256 winningPool = wonYes ? market.yesPool : market.noPool;
            uint256 losingPool = wonYes ? market.noPool : market.yesPool;

            if (winningPool == 0) {
                // 如果结算侧无人下注，避免资金永久滞留，按原始仓位退款。
                payout = yesStake + noStake;
            } else if (winningStake > 0) {
                payout = winningStake + ((losingPool * winningStake) / winningPool);
            }
        }

        _updateReputation(msg.sender, yesStake, noStake, market.outcome, payout);

        if (payout > 0) {
            (bool ok, ) = msg.sender.call{value: payout}("");
            require(ok, "payout failed");
        }

        emit PayoutClaimed(marketId, msg.sender, payout);
    }

    /// @notice Compute a pending payout without changing state.
    function previewPayout(
        uint256 marketId,
        address forecaster
    ) external view marketExists(marketId) returns (uint256 payout) {
        Market storage market = markets[marketId];
        Position storage position = positions[marketId][forecaster];

        if (market.outcome == Outcome.Unresolved || position.claimed) {
            return 0;
        }

        uint256 yesStake = position.yesStake;
        uint256 noStake = position.noStake;

        if (market.outcome == Outcome.Invalid) {
            return yesStake + noStake;
        }

        bool wonYes = market.outcome == Outcome.Yes;
        uint256 winningStake = wonYes ? yesStake : noStake;
        uint256 winningPool = wonYes ? market.yesPool : market.noPool;
        uint256 losingPool = wonYes ? market.noPool : market.yesPool;

        if (winningPool == 0) {
            return yesStake + noStake;
        }

        if (winningStake == 0) {
            return 0;
        }

        return winningStake + ((losingPool * winningStake) / winningPool);
    }

    function _updateReputation(
        address forecaster,
        uint256 yesStake,
        uint256 noStake,
        Outcome outcome,
        uint256 payout
    ) private {
        Reputation storage reputation = reputations[forecaster];
        reputation.resolvedMarkets += 1;
        reputation.totalWon += payout;

        // A forecaster is counted as correct when they had positive stake on
        // the resolved side. INVALID markets do not increase accuracy.
        if (
            (outcome == Outcome.Yes && yesStake > 0) ||
            (outcome == Outcome.No && noStake > 0)
        ) {
            reputation.correctPredictions += 1;
        }
    }
}
