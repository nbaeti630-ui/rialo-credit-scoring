// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "./CreditScoring.sol";

contract LoanManager is Ownable, ReentrancyGuard {
    
    struct Loan {
        uint256 id;
        address borrower;
        uint256 principal;
        uint256 collateral;
        uint256 interestRate;
        uint256 startTime;
        uint256 dueDate;
        LoanStatus status;
        uint256 creditScoreAtCreation;
    }
    
    enum LoanStatus { PENDING, ACTIVE, REPAID, DEFAULTED, CANCELLED }
    
    // CreditScoring contract reference
    CreditScoring public creditScoring;
    
    // Loan counters and mappings
    uint256 public loanCounter;
    mapping(uint256 => Loan) public loans;
    mapping(address => uint256[]) public userLoans;
    
    // Collateral token (simplified - in production use proper token contract)
    address public collateralToken;
    
    // Events
    event LoanCreated(
        uint256 indexed loanId,
        address indexed borrower,
        uint256 principal,
        uint256 collateral,
        uint256 interestRate,
        uint256 dueDate
    );
    
    event LoanRepaid(uint256 indexed loanId, uint256 amount);
    event LoanDefaulted(uint256 indexed loanId);
    event CollateralLiquidated(uint256 indexed loanId, uint256 amount);
    
    // Modifiers
    modifier loanExists(uint256 loanId) {
        require(loans[loanId].borrower != address(0), "Loan does not exist");
        _;
    }
    
    /**
     * @dev Initialize LoanManager with CreditScoring contract
     * @param _creditScoring Address of CreditScoring contract
     */
    constructor(address initialOwner, address _creditScoring, address _collateralToken) Ownable(initialOwner) {
        creditScoring = CreditScoring(_creditScoring);
        collateralToken = _collateralToken;
    }
    
    /**
     * @dev Create a new loan request
     * @param principal Loan amount
     * @param collateral Collateral amount
     * @param duration Loan duration in seconds
     */
    function createLoan(
        uint256 principal,
        uint256 collateral,
        uint256 duration
    ) external nonReentrant returns (uint256) {
        require(principal > 0, "Principal must be > 0");
        require(collateral > 0, "Collateral must be > 0");
        require(duration > 0, "Duration must be > 0");
        
        // Get user's credit score
        CreditScoring.CreditProfile memory profile = creditScoring.getProfile(msg.sender);
        uint256 creditScore = profile.score;
        
        // Calculate interest rate based on credit score
        uint256 interestRate = calculateInterestRate(creditScore);
        
        // Create loan
        loanCounter++;
        uint256 loanId = loanCounter;
        
        loans[loanId] = Loan({
            id: loanId,
            borrower: msg.sender,
            principal: principal,
            collateral: collateral,
            interestRate: interestRate,
            startTime: block.timestamp,
            dueDate: block.timestamp + duration,
            status: LoanStatus.ACTIVE,
            creditScoreAtCreation: creditScore
        });
        
        userLoans[msg.sender].push(loanId);
        
        // Transfer collateral from borrower to this contract
        // In production: IERC20(collateralToken).transferFrom(msg.sender, address(this), collateral);
        
        emit LoanCreated(loanId, msg.sender, principal, collateral, interestRate, block.timestamp + duration);
        
        return loanId;
    }
    
    /**
     * @dev Repay a loan
     * @param loanId ID of the loan to repay
     */
    function repayLoan(uint256 loanId) external nonReentrant loanExists(loanId) {
        Loan storage loan = loans[loanId];
        require(loan.borrower == msg.sender, "Only borrower can repay");
        require(loan.status == LoanStatus.ACTIVE, "Loan is not active");
        
        // Calculate total repayment amount
        uint256 interest = (loan.principal * loan.interestRate * (block.timestamp - loan.startTime)) / (100 * 365 days);
        uint256 totalRepayment = loan.principal + interest;
        
        // In production: transfer tokens from borrower to lender
        // For demo: just mark as repaid
        
        loan.status = LoanStatus.REPAID;
        
        // Return collateral
        // In production: IERC20(collateralToken).transfer(loan.borrower, loan.collateral);
        
        emit LoanRepaid(loanId, totalRepayment);
    }
    
    /**
     * @dev Liquidate collateral for defaulted loan
     * @param loanId ID of the loan to liquidate
     */
    function liquidateCollateral(uint256 loanId) external nonReentrant loanExists(loanId) {
        Loan storage loan = loans[loanId];
        require(loan.status == LoanStatus.ACTIVE, "Loan is not active");
        require(block.timestamp > loan.dueDate, "Loan is not yet due");
        
        // Mark as defaulted
        loan.status = LoanStatus.DEFAULTED;
        
        // Transfer collateral to lender
        // In production: IERC20(collateralToken).transfer(lender, loan.collateral);
        
        emit CollateralLiquidated(loanId, loan.collateral);
    }
    
    /**
     * @dev Calculate interest rate based on credit score
     * @param creditScore User's credit score
     * @return Interest rate in basis points
     */
    function calculateInterestRate(uint256 creditScore) public pure returns (uint256) {
        if (creditScore >= 750) return 5;  // 5% for excellent score
        if (creditScore >= 650) return 10; // 10% for good score
        if (creditScore >= 550) return 15; // 15% for fair score
        if (creditScore >= 450) return 20; // 20% for poor score
        return 25; // 25% for very poor score
    }
    
    /**
     * @dev Get loan details
     * @param loanId ID of the loan
     */
    function getLoan(uint256 loanId) 
        external 
        view 
        loanExists(loanId) 
        returns (Loan memory) 
    {
        return loans[loanId];
    }
    
    /**
     * @dev Get all loans for a user
     * @param user Address of the user
     */
    function getUserLoans(address user) external view returns (uint256[] memory) {
        return userLoans[user];
    }
    
    /**
     * @dev Get active loans count
     */
    function getActiveLoansCount() external view returns (uint256) {
        uint256 count = 0;
        for (uint256 i = 1; i <= loanCounter; i++) {
            if (loans[i].status == LoanStatus.ACTIVE) {
                count++;
            }
        }
        return count;
    }
}
