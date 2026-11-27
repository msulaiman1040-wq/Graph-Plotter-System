const mongoose = require("mongoose");

const graphSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  a: { type: Number, required: true }, b: { type: Number, required: true }, c: { type: Number, required: true },
  equation: { type: String, required: true },
  discriminant: { type: Number, required: true },
  rootType: { type: String, enum: ["two-real", "one-real", "no-real"], required: true },
  roots: { type: [Number], default: [] },
  complexRoots: { type: [{ real: Number, imaginary: Number }], default: [] },
  vertex: { x: { type: Number, required: true }, y: { type: Number, required: true } },
  axisOfSymmetry: { type: Number, required: true },
  yIntercept: { type: Number, required: true },
  opens: { type: String, required: true },
  extremumType: { type: String, required: true },
  extremumValue: { type: Number, required: true },
  domain: { type: String, required: true },
  range: { type: String, required: true },
  increasing: { type: String, required: true },
  decreasing: { type: String, required: true },
  vertexForm: { type: String, required: true },
  factoredForm: { type: String, default: null },
  concavity: { type: String, required: true },
  focus: { x: { type: Number, required: true }, y: { type: Number, required: true } },
  directrix: { type: String, required: true }
}, { timestamps: true });

graphSchema.index({ userId: 1, createdAt: -1 });
module.exports = mongoose.model("Graph", graphSchema);
