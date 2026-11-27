function formatNumber(value) {
  if (!Number.isFinite(value)) return "—";
  if (Object.is(value, -0)) return "0";
  if (Number.isInteger(value)) return String(value);
  return Number(value.toFixed(6)).toString();
}

function formatSigned(value, variable = "") {
  const abs = Math.abs(value);
  const body = variable ? (abs === 1 ? variable : `${formatNumber(abs)}${variable}`) : formatNumber(abs);
  return value < 0 ? `- ${body}` : `+ ${body}`;
}

function formatEquation(a, b, c) {
  const terms = [];
  if (a !== 0) terms.push(a < 0 ? `- ${Math.abs(a) === 1 ? "x²" : `${formatNumber(Math.abs(a))}x²`}` : `${Math.abs(a) === 1 ? "x²" : `${formatNumber(Math.abs(a))}x²`}`);
  if (b !== 0) terms.push(formatSigned(b, "x"));
  if (c !== 0) terms.push(formatSigned(c));
  const body = terms.join(" ").replace(/^\+ /, "").replace(/^\- /, "-");
  return `y = ${body || "0"}`;
}

function formatVertexForm(a, h, k) {
  const aPart = a === 1 ? "" : a === -1 ? "-" : formatNumber(a);
  const sign = k < 0 ? " - " : " + ";
  return `y = ${aPart}(x ${h < 0 ? "+" : "-"} ${formatNumber(Math.abs(h))})²${k === 0 ? "" : `${sign}${formatNumber(Math.abs(k))}`}`;
}

function calculateQuadratic(a, b, c) {
  a = Number(a); b = Number(b); c = Number(c);
  if (![a, b, c].every(Number.isFinite)) throw new Error("All coefficients must be valid numbers.");
  if (a === 0) throw new Error("Coefficient a cannot be zero for a quadratic equation.");

  const discriminant = b * b - 4 * a * c;
  const vertexX = -b / (2 * a);
  const vertexY = a * vertexX * vertexX + b * vertexX + c;
  const opens = a > 0 ? "upward" : "downward";
  const extremumType = a > 0 ? "minimum" : "maximum";
  const roots = [];
  let complexRoots = [];
  let rootType;

  if (discriminant > 0) {
    rootType = "two-real";
    roots.push((-b + Math.sqrt(discriminant)) / (2 * a), (-b - Math.sqrt(discriminant)) / (2 * a));
  } else if (discriminant === 0) {
    rootType = "one-real";
    roots.push(-b / (2 * a));
  } else {
    rootType = "no-real";
    const realPart = -b / (2 * a);
    const imaginaryPart = Math.sqrt(-discriminant) / Math.abs(2 * a);
    complexRoots = [
      { real: realPart, imaginary: imaginaryPart },
      { real: realPart, imaginary: -imaginaryPart }
    ];
  }

  const factoredForm = discriminant >= 0 && roots.length === 2
    ? `y = ${formatNumber(a)}(x ${roots[0] < 0 ? "+" : "-"} ${formatNumber(Math.abs(roots[0]))})(x ${roots[1] < 0 ? "+" : "-"} ${formatNumber(Math.abs(roots[1]))})`
    : null;

  return {
    equation: formatEquation(a, b, c),
    discriminant,
    rootType,
    roots,
    complexRoots,
    vertex: { x: vertexX, y: vertexY },
    axisOfSymmetry: vertexX,
    yIntercept: c,
    opens,
    extremumType,
    extremumValue: vertexY,
    domain: "all real numbers",
    range: a > 0 ? `y ≥ ${formatNumber(vertexY)}` : `y ≤ ${formatNumber(vertexY)}`,
    increasing: a > 0 ? `x > ${formatNumber(vertexX)}` : `x < ${formatNumber(vertexX)}`,
    decreasing: a > 0 ? `x < ${formatNumber(vertexX)}` : `x > ${formatNumber(vertexX)}`,
    vertexForm: formatVertexForm(a, vertexX, vertexY),
    factoredForm,
    concavity: a > 0 ? "concave up" : "concave down",
    focus: { x: vertexX, y: vertexY + 1 / (4 * a) },
    directrix: `y = ${formatNumber(vertexY - 1 / (4 * a))}`
  };
}

module.exports = { calculateQuadratic, formatEquation, formatNumber };
