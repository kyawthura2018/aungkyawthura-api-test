const express = require("express");
const {
  getStakingOverview,
  getLeaderboard,
  getTokenInfo,
} = require("../controllers/aungkyawthuraApitest");

const router = express.Router();

router.get("/staking-overview", getStakingOverview);
router.get("/leaderboard", getLeaderboard);
router.get("/token-info", getTokenInfo);

module.exports = router;
