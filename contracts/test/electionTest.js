const { expect } = require("chai");

describe("ElectionFactory", function () {
  it("deploys and creates an election", async function () {
    const Factory = await ethers.getContractFactory("ElectionFactory");
    const factory = await Factory.deploy();
    await factory.waitForDeployment();
    const tx = await factory.createElection("Test", "Desc", ["A","B"], Math.floor(Date.now()/1000), Math.floor(Date.now()/1000)+3600);
    await tx.wait();
    const addresses = await factory.getElections();
    expect(addresses.length).to.equal(1);
  });
});
