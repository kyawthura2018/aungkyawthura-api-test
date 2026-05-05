const { ethers } = require("ethers");
const asyncErrorHandler = require("../middlewares/helpers/asyncErrorHandler");
const ErrorHandler = require("../utils/errorHandler");

const stakingDashboardAbi = require("../../lib/abis/stakingDashboard.json");
const sETHAbi = require("../../lib/abis/sETH.json");
const dETHAbi = require("../../lib/abis/dETH.json");

const getProvider = () => {
  const rpcUrl = process.env.RPC_URL || "https://eth-sepolia.g.alchemy.com/v2/demo";
  return new ethers.JsonRpcProvider(rpcUrl);
};

const formatEth = (value) => ethers.formatEther(value);

exports.getStakingOverview = asyncErrorHandler(async (req, res, next) => {
  const contractAddress = process.env.STAKING_DASHBOARD_ADDRESS;
  if (!contractAddress) {
    return next(new ErrorHandler("STAKING_DASHBOARD_ADDRESS is not set in environment", 500));
  }

  const provider = getProvider();
  const contract = new ethers.Contract(contractAddress, stakingDashboardAbi, provider);

  const [totalETHDeposited, totalETHStaked, totalStakers, averageStakeAmount] =
    await contract.getStakingOverview();

  const result = {
    totalETHDeposited: formatEth(totalETHDeposited),
    totalETHStaked: formatEth(totalETHStaked),
    totalStakers: totalStakers.toString(),
    averageStakeAmount: formatEth(averageStakeAmount),
  };

  console.log("\n[aungkyawthuraApitest] /staking-overview result:");
  console.table(result);

  res.status(200).json({ success: true, data: result });
});

exports.getLeaderboard = asyncErrorHandler(async (req, res, next) => {
  const contractAddress = process.env.STAKING_DASHBOARD_ADDRESS;
  if (!contractAddress) {
    return next(new ErrorHandler("STAKING_DASHBOARD_ADDRESS is not set in environment", 500));
  }

  const count = parseInt(req.query.count, 10) || 10;
  const provider = getProvider();
  const contract = new ethers.Contract(contractAddress, stakingDashboardAbi, provider);

  const [stakerAddresses, stakedAmounts, percentageOfTotal] =
    await contract.getLeaderboard(count);

  const leaderboard = stakerAddresses.map((address, i) => ({
    rank: i + 1,
    address,
    stakedAmount: formatEth(stakedAmounts[i]),
    percentageOfTotal: (Number(percentageOfTotal[i]) / 100).toFixed(2) + "%",
  }));

  console.log("\n[aungkyawthuraApitest] /leaderboard result:");
  console.table(leaderboard);

  res.status(200).json({ success: true, count: leaderboard.length, data: leaderboard });
});

exports.getTokenInfo = asyncErrorHandler(async (req, res, next) => {
  const sETHAddress = process.env.SETH_ADDRESS;
  const dETHAddress = process.env.DETH_ADDRESS;

  if (!sETHAddress || !dETHAddress) {
    return next(
      new ErrorHandler("SETH_ADDRESS or DETH_ADDRESS is not set in environment", 500)
    );
  }

  const provider = getProvider();
  const sETH = new ethers.Contract(sETHAddress, sETHAbi, provider);
  const dETH = new ethers.Contract(dETHAddress, dETHAbi, provider);

  const [sName, sSymbol, sTotalSupply, dName, dSymbol, dTotalSupply] = await Promise.all([
    sETH.name(),
    sETH.symbol(),
    sETH.totalSupply(),
    dETH.name(),
    dETH.symbol(),
    dETH.totalSupply(),
  ]);

  const result = {
    sETH: {
      address: sETHAddress,
      name: sName,
      symbol: sSymbol,
      totalSupply: formatEth(sTotalSupply),
    },
    dETH: {
      address: dETHAddress,
      name: dName,
      symbol: dSymbol,
      totalSupply: formatEth(dTotalSupply),
    },
  };

  console.log("\n[aungkyawthuraApitest] /token-info result:");
  console.log("sETH:", result.sETH);
  console.log("dETH:", result.dETH);

  res.status(200).json({ success: true, data: result });
});
