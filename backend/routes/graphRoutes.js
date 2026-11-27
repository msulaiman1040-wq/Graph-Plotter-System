const express = require("express");
const protect = require("../middleware/auth");
const {
  createGraph,
  listGraphs,
  getGraph,
  deleteGraph,
  clearGraphs,
  stats
} = require("../controllers/graphController");

const router = express.Router();

router.use(protect);

router.post("/", createGraph);
router.get("/", listGraphs);
router.get("/stats", stats);
router.delete("/", clearGraphs);
router.get("/:id", getGraph);
router.delete("/:id", deleteGraph);

module.exports = router;
