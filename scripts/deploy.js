const hre = require("hardhat");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying contracts with account:", deployer.address);
  console.log("Account balance:", hre.ethers.formatEther(await deployer.provider.getBalance(deployer.address)), "ETH");

  // Deploy CreditScoring
  const CreditScoring = await hre.ethers.getContractFactory("CreditScoring");
  const creditScoring = await CreditScoring.deploy(deployer.address);
  await creditScoring.waitForDeployment();
  console.log("CreditScoring deployed to:", await creditScoring.getAddress());

  // Deploy LoanManager
  const LoanManager = await hre.ethers.getContractFactory("LoanManager");
  const loanManager = await LoanManager.deploy(
    deployer.address,
    await creditScoring.getAddress(),
    "0x0000000000000000000000000000000000000000" // Placeholder for collateral token
  );
  await loanManager.waitForDeployment();
  console.log("LoanManager deployed to:", await loanManager.getAddress());

  // Initialize demo profiles
  const demoUsers = [
    "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
    "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
    "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC"
  ];

  for (const user of demoUsers) {
    const tx = await creditScoring.initializeProfile(user);
    await tx.wait();
    console.log(`Profile initialized for ${user}`);
  }

  console.log("\n✅ Deployment complete!");
  console.log("CreditScoring:", await creditScoring.getAddress());
  console.log("LoanManager:", await loanManager.getAddress());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
