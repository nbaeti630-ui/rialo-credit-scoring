// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

contract CreditScoring is Ownable, ReentrancyGuard {
    
    constructor(address initialOwner) Ownable(initialOwner) {}
    
    struct CreditProfile {
        uint256 score;
        uint256 totalTransactions;
        uint256 successfulTransactions;
        uint256 totalVolume;
        uint256 lastUpdated;
        bool isActive;
    }
    
    struct ScoreUpdate {
        uint256 oldScore;
        uint256 newScore;
        uint256 timestamp;
        string reason;
    }
    
    // Mapping from address to credit profile
    mapping(address => CreditProfile) public creditProfiles;
    
    // Mapping to track score history
    mapping(address => ScoreUpdate[]) public scoreHistory;
    
    // Events for reactive triggers
    event CreditScoreUpdated(
        address indexed user,
        uint256 oldScore,
        uint256 newScore,
        string reason
    );
    
    event CreditProfileCreated(address indexed user);
    
    // Scoring weights
    uint256 public constant TRANSACTION_WEIGHT = 20;
    uint256 public constant SUCCESS_RATE_WEIGHT = 30;
    uint256 public constant VOLUME_WEIGHT = 25;
    uint256 public constant CONSISTENCY_WEIGHT = 25;
    
    uint256 public constant MIN_SCORE = 300;
    uint256 public constant MAX_SCORE = 850;
    
    // Modifier to check if profile exists
    modifier profileExists(address user) {
        require(creditProfiles[user].isActive, "Credit profile does not exist");
        _;
    }
    
    /**
     * @dev Initialize credit profile for a user
     * @param user Address of the user
     */
    function initializeProfile(address user) external onlyOwner {
        require(!creditProfiles[user].isActive, "Profile already exists");
        
        creditProfiles[user] = CreditProfile({
            score: 500, // Starting score
            totalTransactions: 0,
            successfulTransactions: 0,
            totalVolume: 0,
            lastUpdated: block.timestamp,
            isActive: true
        });
        
        emit CreditProfileCreated(user);
    }
    
    /**
     * @dev Update credit score based on transaction data
     * @param user Address of the user
     * @param success Whether transaction was successful
     * @param volume Transaction amount
     */
    function updateScore(
        address user,
        bool success,
        uint256 volume
    ) external onlyOwner profileExists(user) {
        CreditProfile storage profile = creditProfiles[user];
        
        uint256 oldScore = profile.score;
        
        // Update transaction counts
        profile.totalTransactions++;
        if (success) {
            profile.successfulTransactions++;
        }
        profile.totalVolume += volume;
        profile.lastUpdated = block.timestamp;
        
        // Calculate new score
        uint256 newScore = calculateScore(profile);
        profile.score = newScore;
        
        // Record history
        scoreHistory[user].push(ScoreUpdate({
            oldScore: oldScore,
            newScore: newScore,
            timestamp: block.timestamp,
            reason: success ? "Successful transaction" : "Failed transaction"
        }));
        
        // Emit event for reactive triggers
        emit CreditScoreUpdated(user, oldScore, newScore, success ? "success" : "failure");
    }
    
    /**
     * @dev Calculate credit score based on multiple factors
     * @param profile Credit profile of the user
     * @return Calculated score
     */
    function calculateScore(CreditProfile memory profile) internal view returns (uint256) {
        uint256 score = 0;
        
        // Factor 1: Transaction success rate (30%)
        if (profile.totalTransactions > 0) {
            uint256 successRate = (profile.successfulTransactions * 100) / profile.totalTransactions;
            score += (successRate * SUCCESS_RATE_WEIGHT) / 100;
        }
        
        // Factor 2: Volume (25%)
        uint256 volumeScore = profile.totalVolume > 0 ? 50 : 0;
        score += (volumeScore * VOLUME_WEIGHT) / 100;
        
        // Factor 3: Activity/Consistency (25%)
        uint256 daysSinceLastActivity = (block.timestamp - profile.lastUpdated) / 1 days;
        uint256 activityScore = daysSinceLastActivity < 30 ? 50 : 25;
        score += (activityScore * CONSISTENCY_WEIGHT) / 100;
        
        // Factor 4: Base score from transaction count (20%)
        uint256 txScore = profile.totalTransactions > 100 ? 50 : 
                         profile.totalTransactions > 10 ? 40 : 30;
        score += (txScore * TRANSACTION_WEIGHT) / 100;
        
        // Clamp score between min and max
        if (score < MIN_SCORE) score = MIN_SCORE;
        if (score > MAX_SCORE) score = MAX_SCORE;
        
        return score;
    }
    
    /**
     * @dev Get credit profile for a user
     * @param user Address of the user
     */
    function getProfile(address user) external view profileExists(user) returns (CreditProfile memory) {
        return creditProfiles[user];
    }
    
    /**
     * @dev Get score history for a user
     * @param user Address of the user
     * @param limit Maximum number of records to return
     */
    function getScoreHistory(address user, uint256 limit) 
        external 
        view 
        profileExists(user) 
        returns (ScoreUpdate[] memory) 
    {
        uint256 historyLength = scoreHistory[user].length;
        if (limit > historyLength) {
            limit = historyLength;
        }
        
        ScoreUpdate[] memory result = new ScoreUpdate[](limit);
        for (uint256 i = 0; i < limit; i++) {
            result[i] = scoreHistory[user][historyLength - 1 - i];
        }
        
        return result;
    }
    
    /**
     * @dev Batch update scores for multiple users
     * @param users Array of user addresses
     * @param successes Array of success status
     * @param volumes Array of transaction volumes
     */
    function batchUpdateScores(
        address[] calldata users,
        bool[] calldata successes,
        uint256[] calldata volumes
    ) external onlyOwner nonReentrant {
        require(users.length == successes.length && users.length == volumes.length, "Array length mismatch");
        
        for (uint256 i = 0; i < users.length; i++) {
            if (creditProfiles[users[i]].isActive) {
                this.updateScore(users[i], successes[i], volumes[i]);
            }
        }
    }
    
    /**
     * @dev Emergency function to deactivate a profile
     * @param user Address of the user
     */
    function deactivateProfile(address user) external onlyOwner profileExists(user) {
        creditProfiles[user].isActive = false;
    }
}
