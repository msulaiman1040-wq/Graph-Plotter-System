const Graph = require("../models/Graph");
const { calculateQuadratic } = require("../utils/quadratic");

async function createGraph(req, res) {
  const { a, b, c } = req.body;
  const result = calculateQuadratic(a, b, c);
  const graph = await Graph.create({ userId: req.user._id, a: Number(a), b: Number(b), c: Number(c), ...result });
  res.status(201).json({ graph });
}

async function listGraphs(req, res) {
  const graphs = await Graph.find({ userId: req.user._id }).sort({ createdAt: -1 });
  res.json({ graphs });
}

async function getGraph(req, res) {
  const graph = await Graph.findOne({ _id: req.params.id, userId: req.user._id });
  if (!graph) return res.status(404).json({ message: "Graph not found." });
  res.json({ graph });
}

async function deleteGraph(req, res) {
  const graph = await Graph.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
  if (!graph) return res.status(404).json({ message: "Graph not found." });
  res.json({ message: "Graph deleted successfully." });
}

async function clearGraphs(req, res) {
  await Graph.deleteMany({ userId: req.user._id });
  res.json({ message: "Graph history cleared." });
}

async function stats(req, res) {
  const graphs = await Graph.find({ userId: req.user._id }).sort({ createdAt: -1 }).select("equation rootType createdAt");
  res.json({
    totalGraphs: graphs.length,
    twoRealRoots: graphs.filter(g => g.rootType === "two-real").length,
    oneRealRoot: graphs.filter(g => g.rootType === "one-real").length,
    noRealRoots: graphs.filter(g => g.rootType === "no-real").length,
    lastEquation: graphs[0]?.equation || "None",
    recent: graphs.slice(0, 5)
  });
}

module.exports = { createGraph, listGraphs, getGraph, deleteGraph, clearGraphs, stats };
