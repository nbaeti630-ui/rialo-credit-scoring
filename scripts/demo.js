require("dotenv").config();
const hre = require("hardhat");
const { ethers } = require("hardhat");

async function main() {
  const [deployer, user1, user2] = await hre.ethers.getSigners();
  const creditScoringAddress = process.env.CREDIT_SCORING_ADDRESS;
  const loanManagerAddress = process.env.LOAN_MANAGER_ADDRESS;

  console.log("Using deployer:", deployer.address);
  console.log("CreditScoring:", creditScoringAddress);
  console.log("LoanManager:", loanManagerAddress);

  const creditScoring = await hre.ethers.getContractAt("CreditScoring", creditScoringAddress);
  const loanManager = await hre.ethers.getContractAt("LoanManager", loanManagerAddress);

  console.log("\n--- Simulating credit activity for user1 ---");
  const tx1 = await creditScoring.connect(deployer).updateScore(user1.address, true, ethers.parseEther("5.0"));
  await tx1.wait();
  console.log("✓ Successful transaction: 5 ETH");

  const tx2 = await creditScoring.connect(deployer).updateScore(user1.address, true, ethers.parseEther("10.0"));
  await tx2.wait();
  console.log("✓ Successful transaction: 10 ETH");

  const tx3 = await creditScoring.connect(deployer).updateScore(user1.address, true, ethers.parseEther("15.0"));
  await tx3.wait();
  console.log("✓ Successful transaction: 15 ETH");

  const tx4 = await creditScoring.connect(deployer).updateScore(user1.address, false, ethers.parseEther("2.0"));
  await tx4.wait();
  console.log("✓ Failed transaction: 2 ETH");

  const profile = await creditScoring.creditProfiles(user1.address);
  console.log("\nFinal score for user1:", profile.score.toString());
  console.log("Total transactions:", profile.totalTransactions.toString());
  console.log("Successful:", profile.successfulTransactions.toString());

  console.log("\n--- Creating loan for user1 ---");
  const loanTx = await loanManager.connect(user1).createLoan(
    ethers.parseEther("2.0"),
    ethers.parseEther("4.0"),
    30 * 24 * 60 * 60
  );
  await loanTx.wait();
  console.log("✓ Loan created");

  const loanCount = await loanManager.loanCounter();
  const loan = await loanManager.getLoan(loanCount);
  console.log("Loan ID:", loan.id.toString());
  console.log("Interest rate:", loan.interestRate.toString(), "%");
  console.log("Credit score at creation:", loan.creditScoreAtCreation.toString());

  console.log("\n--- Simulating activity for user2 ---");
  const tx5 = await creditScoring.connect(deployer).updateScore(user2.address, true, ethers.parseEther("3.0"));
  await tx5.wait();
  console.log("✓ Successful transaction: 3 ETH");

  const profile2 = await creditScoring.creditProfiles(user2.address);
  console.log("Final score for user2:", profile2.score.toString());

  console.log("\n✅ Demo simulation complete!");
  console.log("\nDeployed addresses:");
  console.log("CreditScoring:", creditScoringAddress);
  console.log("LoanManager:", loanManagerAddress);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
