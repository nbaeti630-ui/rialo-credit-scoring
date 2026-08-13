const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("LoanManager", function () {
  let loanManager;
  let creditScoring;
  let owner, borrower;

  beforeEach(async function () {
    [owner, borrower] = await ethers.getSigners();
    
    const CreditScoring = await ethers.getContractFactory("CreditScoring");
    creditScoring = await CreditScoring.deploy(owner.address);
    await creditScoring.waitForDeployment();
    
    const LoanManager = await ethers.getContractFactory("LoanManager");
    loanManager = await LoanManager.deploy(
      owner.address,
      await creditScoring.getAddress(),
      "0x0000000000000000000000000000000000000000"
    );
    await loanManager.waitForDeployment();
    
    await creditScoring.initializeProfile(borrower.address);
  });

  it("Should create a loan correctly", async function () {
    await creditScoring.updateScore(borrower.address, true, ethers.parseEther("10.0"));
    
    await expect(loanManager.connect(borrower).createLoan(
      ethers.parseEther("1.0"),
      ethers.parseEther("2.0"),
      30 * 24 * 60 * 60
    )).to.emit(loanManager, "LoanCreated");
  });

  it("Should calculate interest rate based on credit score", async function () {
    const rate = await loanManager.calculateInterestRate(750);
    expect(rate).to.equal(5);
  });

  it("Should return correct loan status enum", async function () {
    expect(await loanManager.getActiveLoansCount()).to.equal(0);
  });
});
