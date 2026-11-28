
"use strict";

(() => {
    const $ = (id) => document.getElementById(id);

    const el = {
        a: $("a"),
        b: $("b"),
        c: $("c"),
        equation: $("equation"),
        discriminant: $("discriminant"),
        rootMeaning: $("rootMeaning"),
        roots: $("roots"),
        complexRoots: $("complexRoots"),
        vertex: $("vertex"),
        extremum: $("extremum"),
        yIntercept: $("yIntercept"),
        axis: $("axis"),
        opens: $("opens"),
        concavity: $("concavity"),
        focus: $("focus"),
        directrix: $("directrix"),
        domain: $("domain"),
        range: $("range"),
        increasing: $("increasing"),
        decreasing: $("decreasing"),
        standardForm: $("standardForm"),
        vertexForm: $("vertexForm"),
        factoredForm: $("factoredForm"),
        solution: $("solution"),
        graph: $("graph"),
        message: $("message"),
        saveState: $("saveState")
    };

    let currentResult = null;
    let loadedGraphId = new URLSearchParams(location.search).get("id");

    function fmt(value) {
        if (!Number.isFinite(value)) return "—";
        if (Object.is(value, -0)) return "0";
        if (Number.isInteger(value)) return String(value);
        return Number(value.toFixed(6)).toString();
    }

    function checkElements() {
        const missing = Object.entries(el)
            .filter(([, element]) => !element)
            .map(([name]) => name);

        if (missing.length) {
            throw new Error(
                "Missing HTML elements: " + missing.join(", ")
            );
        }
    }

    function readCoefficients() {
        return {
            a: el.a.value.trim() === "" ? NaN : Number(el.a.value),
            b: el.b.value.trim() === "" ? NaN : Number(el.b.value),
            c: el.c.value.trim() === "" ? NaN : Number(el.c.value)
        };
    }

    function validate({ a, b, c }) {
        if (![a, b, c].every(Number.isFinite)) {
            throw new Error("Enter valid values for a, b and c.");
        }

        if (a === 0) {
            throw new Error(
                "Coefficient a cannot be zero because this system plots quadratic equations."
            );
        }
    }

    function formatSigned(value, variable = "") {
        const abs = Math.abs(value);
        const body = variable
            ? (abs === 1 ? variable : `${fmt(abs)}${variable}`)
            : fmt(abs);

        return value < 0 ? `- ${body}` : `+ ${body}`;
    }

    function formatEquation(a, b, c) {
        const terms = [];

        if (a !== 0) {
            const body = Math.abs(a) === 1
                ? "x²"
                : `${fmt(Math.abs(a))}x²`;

            terms.push(a < 0 ? `- ${body}` : body);
        }

        if (b !== 0) terms.push(formatSigned(b, "x"));
        if (c !== 0) terms.push(formatSigned(c));

        const body = terms.join(" ")
            .replace(/^\+ /, "")
            .replace(/^- /, "-");

        return `y = ${body || "0"}`;
    }

    function formatVertexForm(a, h, k) {
        const aPart = a === 1
            ? ""
            : a === -1
                ? "-"
                : fmt(a);

        const sign = k < 0 ? " - " : " + ";

        return `y = ${aPart}(x ${h < 0 ? "+" : "-"} ${fmt(Math.abs(h))})²${
            k === 0 ? "" : `${sign}${fmt(Math.abs(k))}`
        }`;
    }

    function calculateQuadratic(a, b, c) {
        const discriminant = b * b - 4 * a * c;
        const h = -b / (2 * a);
        const k = a * h * h + b * h + c;

        const roots = [];
        let complexRoots = [];
        let rootType;

        if (discriminant > 0) {
            rootType = "two-real";

            roots.push(
                (-b + Math.sqrt(discriminant)) / (2 * a),
                (-b - Math.sqrt(discriminant)) / (2 * a)
            );
        } else if (discriminant === 0) {
            rootType = "one-real";
            roots.push(-b / (2 * a));
        } else {
            rootType = "no-real";

            const realPart = -b / (2 * a);
            const imaginaryPart =
                Math.sqrt(-discriminant) / Math.abs(2 * a);

            complexRoots = [
                { real: realPart, imaginary: imaginaryPart },
                { real: realPart, imaginary: -imaginaryPart }
            ];
        }

        const factoredForm =
            discriminant >= 0 && roots.length === 2
                ? `y = ${fmt(a)}(x ${
                    roots[0] < 0 ? "+" : "-"
                } ${fmt(Math.abs(roots[0]))})(x ${
                    roots[1] < 0 ? "+" : "-"
                } ${fmt(Math.abs(roots[1]))})`
                : null;

        return {
            equation: formatEquation(a, b, c),
            discriminant,
            rootType,
            roots,
            complexRoots,
            vertex: { x: h, y: k },
            axisOfSymmetry: h,
            yIntercept: c,
            opens: a > 0 ? "upward" : "downward",
            extremumType: a > 0 ? "minimum" : "maximum",
            extremumValue: k,
            domain: "all real numbers",
            range: a > 0
                ? `y ≥ ${fmt(k)}`
                : `y ≤ ${fmt(k)}`,
            increasing: a > 0
                ? `x > ${fmt(h)}`
                : `x < ${fmt(h)}`,
            decreasing: a > 0
                ? `x < ${fmt(h)}`
                : `x > ${fmt(h)}`,
            vertexForm: formatVertexForm(a, h, k),
            factoredForm,
            concavity: a > 0 ? "concave up" : "concave down",
            focus: {
                x: h,
                y: k + 1 / (4 * a)
            },
            directrix: `y = ${fmt(k - 1 / (4 * a))}`
        };
    }

    function renderResult(r) {
        currentResult = r;

        el.equation.textContent = r.equation;
        el.discriminant.textContent = fmt(r.discriminant);

        el.rootMeaning.textContent =
            r.rootType === "two-real"
                ? "Two distinct real roots"
                : r.rootType === "one-real"
                    ? "One repeated real root"
                    : "No real roots";

        el.roots.textContent = r.roots.length
            ? r.roots.map(fmt).join(", ")
            : "None";

        el.complexRoots.textContent = r.complexRoots.length
            ? `Complex: ${fmt(r.complexRoots[0].real)} ± ${fmt(
                r.complexRoots[0].imaginary
            )}i`
            : "Real roots available";

        el.vertex.textContent =
            `(${fmt(r.vertex.x)}, ${fmt(r.vertex.y)})`;

        el.extremum.textContent =
            `${r.extremumType} = ${fmt(r.extremumValue)}`;

        el.yIntercept.textContent = fmt(r.yIntercept);
        el.axis.textContent = `x = ${fmt(r.axisOfSymmetry)}`;
        el.opens.textContent = r.opens;
        el.concavity.textContent = r.concavity;

        el.focus.textContent = r.focus
            ? `(${fmt(r.focus.x)}, ${fmt(r.focus.y)})`
            : "—";

        el.directrix.textContent = r.directrix || "—";
        el.domain.textContent = r.domain;
        el.range.textContent = r.range;
        el.increasing.textContent = r.increasing;
        el.decreasing.textContent = r.decreasing;
        el.standardForm.textContent = r.equation;
        el.vertexForm.textContent = r.vertexForm;
        el.factoredForm.textContent =
            r.factoredForm || "Not real-factorable";
    }

    async function drawGraph(a, b, c, r) {
        if (typeof Plotly === "undefined" ||
            typeof Plotly.newPlot !== "function") {
            throw new Error(
                "Plotly could not load. Check your internet connection and reload the page."
            );
        }

        const h = r.vertex.x;
        const span = Math.max(10, Math.min(50, Math.abs(h) + 10));

        const xs = [];
        const ys = [];

        for (let i = 0; i <= 500; i++) {
            const x = -span + (2 * span * i / 500);
            xs.push(x);
            ys.push(a * x * x + b * x + c);
        }

        const traces = [
            {
                x: xs,
                y: ys,
                mode: "lines",
                name: "f(x)",
                line: { width: 4 }
            },
            {
                x: [h],
                y: [r.vertex.y],
                mode: "markers+text",
                name: "Vertex",
                text: [`V (${fmt(h)}, ${fmt(r.vertex.y)})`],
                textposition: "top center",
                marker: { size: 11 }
            },
            {
                x: [0],
                y: [c],
                mode: "markers+text",
                name: "Y-intercept",
                text: [`Y (${fmt(c)})`],
                textposition: "bottom right",
                marker: { size: 9 }
            }
        ];

        if (r.roots.length) {
            traces.push({
                x: r.roots,
                y: r.roots.map(() => 0),
                mode: "markers+text",
                name: "Roots",
                text: r.roots.map(x => `(${fmt(x)}, 0)`),
                textposition: "bottom center",
                marker: { size: 9 }
            });
        }

        await Plotly.newPlot(
            el.graph,
            traces,
            {
                margin: { l: 55, r: 25, t: 25, b: 50 },
                paper_bgcolor: "transparent",
                plot_bgcolor: "transparent",
                font: { family: "Inter, sans-serif" },
                hovermode: "x unified",
                xaxis: {
                    title: "x",
                    zeroline: true,
                    gridcolor: "#e7ebf3"
                },
                yaxis: {
                    title: "y",
                    zeroline: true,
                    gridcolor: "#e7ebf3"
                },
                legend: {
                    orientation: "h",
                    y: 1.02,
                    x: 0
                }
            },
            {
                responsive: true,
                displaylogo: false,
                modeBarButtonsToRemove: ["lasso2d", "select2d"]
            }
        );
    }

    async function plotGraph(options = { save: false }) {
        try {
            checkElements();

            const values = readCoefficients();
            validate(values);

            const result = calculateQuadratic(
                values.a,
                values.b,
                values.c
            );

            await drawGraph(
                values.a,
                values.b,
                values.c,
                result
            );

            renderResult(result);

            el.saveState.textContent = "Unsaved changes";
            el.message.textContent =
                "Graph plotted. Review the analysis below.";

            if (options.save) {
                const data = await apiRequest("/graphs", {
                    method: "POST",
                    body: JSON.stringify(values)
                });

                loadedGraphId = data.graph._id;
                el.saveState.textContent = "Saved";
                el.message.textContent = "Graph saved to your history.";
            }

            return result;

        } catch (error) {
            console.error("Graph plotting error:", error);

            if (el.message) {
                el.message.textContent =
                    error.message || "Unable to plot graph.";
            }

            if (el.saveState) {
                el.saveState.textContent = "Needs attention";
            }

            return null;
        }
    }

    async function saveCurrentGraph() {
        try {
            const result = await plotGraph();

            if (!result) return;

            const values = readCoefficients();

            const data = await apiRequest("/graphs", {
                method: "POST",
                body: JSON.stringify(values)
            });

            loadedGraphId = data.graph._id;

            el.saveState.textContent = "Saved";
            el.message.textContent = "Saved to your history.";

        } catch (error) {
            console.error("Save graph error:", error);
            el.message.textContent = error.message;
        }
    }

    async function loadSavedGraph() {
        try {
            if (!loadedGraphId) {
                await plotGraph();
                return;
            }

            const { graph } = await apiRequest(
                `/graphs/${loadedGraphId}`
            );

            el.a.value = graph.a;
            el.b.value = graph.b;
            el.c.value = graph.c;

            const result = calculateQuadratic(
                graph.a,
                graph.b,
                graph.c
            );

            await drawGraph(
                graph.a,
                graph.b,
                graph.c,
                result
            );

            renderResult(result);

            el.saveState.textContent = "Saved work loaded";
            el.message.textContent =
                "Previous work restored. You can continue editing it.";

            solveEquation();

        } catch (error) {
            console.error("Load graph error:", error);
            el.message.textContent = error.message;
        }
    }

    function solveEquation() {
        try {
            const values = readCoefficients();
            validate(values);

            const { a, b, c } = values;
            const r = calculateQuadratic(a, b, c);

            let html = `
                <div class="step">
                    <b>1. Identify coefficients</b>
                    <p>a = ${a}, b = ${b}, c = ${c}</p>
                </div>

                <div class="step">
                    <b>2. Calculate the discriminant</b>
                    <p>
                        D = b² − 4ac =
                        ${fmt(b)}² − 4(${fmt(a)})(${fmt(c)})
                        = <strong>${fmt(r.discriminant)}</strong>
                    </p>
                </div>

                <div class="step">
                    <b>3. Interpret D</b>
                    <p>
                        ${
                            r.rootType === "two-real"
                                ? "D > 0, so there are two distinct real roots."
                                : r.rootType === "one-real"
                                    ? "D = 0, so there is one repeated real root."
                                    : "D < 0, so there are no real roots; the roots are complex."
                        }
                    </p>
                </div>
            `;

            if (r.roots.length) {
                html += `
                    <div class="step">
                        <b>4. Roots</b>
                        <p>
                            ${r.roots.map((x, i) =>
                                `x${i + 1} = ${fmt(x)}`
                            ).join("<br>")}
                        </p>
                    </div>
                `;
            } else {
                html += `
                    <div class="step">
                        <b>4. Complex roots</b>
                        <p>
                            x₁ = ${fmt(r.complexRoots[0].real)}
                            + ${fmt(r.complexRoots[0].imaginary)}i
                            <br>
                            x₂ = ${fmt(r.complexRoots[1].real)}
                            − ${fmt(Math.abs(r.complexRoots[1].imaginary))}i
                        </p>
                    </div>
                `;
            }

            html += `
                <div class="step">
                    <b>5. Turning point</b>
                    <p>
                        Vertex = (${fmt(r.vertex.x)}, ${fmt(r.vertex.y)}),
                        therefore the parabola has a
                        ${r.extremumType} at y = ${fmt(r.extremumValue)}.
                    </p>
                </div>
            `;

            el.solution.innerHTML = html;

        } catch (error) {
            console.error("Equation solving error:", error);
            el.message.textContent = error.message;
        }
    }

    function resetGraph() {
        el.a.value = 1;
        el.b.value = 0;
        el.c.value = 0;

        loadedGraphId = null;
        currentResult = null;

        el.solution.innerHTML =
            "<p>Plot an equation, then open the worked solution here.</p>";

        plotGraph();
    }

    function toggleTheme() {
        document.body.classList.toggle("dark");

        localStorage.setItem(
            "gpTheme",
            document.body.classList.contains("dark")
                ? "dark"
                : "light"
        );
    }

    function logoutUser() {
        clearAuth();
        location.href = "index.html";
    }

    // Make functions available to the HTML inline button handlers.
    window.plotGraph = plotGraph;
    window.saveCurrentGraph = saveCurrentGraph;
    window.loadSavedGraph = loadSavedGraph;
    window.solveEquation = solveEquation;
    window.resetGraph = resetGraph;
    window.toggleTheme = toggleTheme;
    window.logoutUser = logoutUser;

    // Initialize the page.
    if (localStorage.getItem("gpTheme") === "dark") {
        document.body.classList.add("dark");
    }

    if (typeof requireAuth === "function" && requireAuth()) {
        checkElements();
        loadSavedGraph();
    }
})();
