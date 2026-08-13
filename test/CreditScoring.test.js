const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("CreditScoring", function () {
  let creditScoring;
  let owner, user1, user2;

  beforeEach(async function () {
    [owner, user1, user2] = await ethers.getSigners();
    
    const CreditScoring = await ethers.getContractFactory("CreditScoring");
    creditScoring = await CreditScoring.deploy(owner.address);
    await creditScoring.waitForDeployment();
  });

  it("Should initialize profile correctly", async function () {
    await creditScoring.initializeProfile(user1.address);
    const profile = await creditScoring.creditProfiles(user1.address);
    
    expect(profile.score).to.equal(500);
    expect(profile.totalTransactions).to.equal(0);
    expect(profile.isActive).to.be.true;
  });

  it("Should update score on successful transaction", async function () {
    await creditScoring.initializeProfile(user1.address);
    
    await creditScoring.updateScore(user1.address, true, ethers.parseEther("1.0"));
    
    const profile = await creditScoring.creditProfiles(user1.address);
    expect(profile.totalTransactions).to.equal(1);
    expect(profile.successfulTransactions).to.equal(1);
    expect(profile.totalVolume).to.equal(ethers.parseEther("1.0"));
  });

  it("Should emit CreditScoreUpdated event", async function () {
    await creditScoring.initializeProfile(user1.address);
    
    const tx = await creditScoring.updateScore(user1.address, true, ethers.parseEther("1.0"));
    const receipt = await tx.wait();
    
    const event = receipt.logs.find(
      log => log.fragment && log.fragment.name === "CreditScoreUpdated"
    );
    
    expect(event).to.not.be.undefined;
    expect(event.args.user).to.equal(user1.address);
    expect(event.args.reason).to.equal("success");
  });

  it("Should return score history", async function () {
    await creditScoring.initializeProfile(user1.address);
    await creditScoring.updateScore(user1.address, true, ethers.parseEther("1.0"));
    
    const history = await creditScoring.getScoreHistory(user1.address, 1);
    expect(history.length).to.equal(1);
    expect(history[0].reason).to.equal("Successful transaction");
  });
});
