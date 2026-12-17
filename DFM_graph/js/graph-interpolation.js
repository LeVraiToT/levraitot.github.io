(() => {
    const host = document.getElementById("graph-interpolation-sketch");
    const slider = document.getElementById("graph-interpolation-time");
    const timeLabel = document.getElementById("graph-interpolation-time-value");
    const playButton = document.getElementById("graph-interpolation-play");
    const resetButton = document.getElementById("graph-interpolation-reset");
    if (!host || !slider || !timeLabel || !playButton || !resetButton || !window.p5) return;

    const nodeCount = 7;
    // A wheel graph: planar target with one hub and a cycle around it.
    const targetEdges = new Set();
    for (let i = 1; i < nodeCount; i += 1) {
        targetEdges.add(`${0}-${i}`);
        const next = i === nodeCount - 1 ? 1 : i + 1;
        targetEdges.add(i < next ? `${i}-${next}` : `${next}-${i}`);
    }
    const edges = [];
    for (let i = 0; i < nodeCount; i += 1) {
        for (let j = i + 1; j < nodeCount; j += 1) {
            const key = `${i}-${j}`;
            edges.push({ i, j, target: targetEdges.has(key), noise: false, revealAt: 0 });
        }
    }

    let t = 0;
    let playing = false;
    let inView = false;
    let reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function updateControls() {
        slider.value = String(t);
        timeLabel.value = t.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        timeLabel.textContent = timeLabel.value;
        playButton.textContent = playing ? "Pause" : "Lire";
        playButton.setAttribute("aria-pressed", String(playing));
    }

    function resetNoise() {
        edges.forEach((edge) => {
            edge.noise = Math.random() < 0.5;
            edge.revealAt = Math.random();
        });
        t = 0;
        playing = !reducedMotion && inView;
        updateControls();
    }

    slider.addEventListener("input", () => {
        t = Number(slider.value);
        if (t >= 1) playing = false;
        updateControls();
    });

    playButton.addEventListener("click", () => {
        if (t >= 1) t = 0;
        playing = !playing;
        updateControls();
    });

    resetButton.addEventListener("click", resetNoise);

    new p5((p) => {
        let canvasWidth = 720;
        let canvasHeight = 430;
        let currentPoints = [];
        let targetPoints = [];

        function graphPoints(cx) {
            const cy = canvasHeight * 0.54;
            const radius = Math.min(canvasWidth * 0.16, canvasHeight * 0.32);
            const points = [{ x: cx, y: cy }];
            for (let i = 0; i < nodeCount - 1; i += 1) {
                const angle = -Math.PI / 2 + i * (2 * Math.PI / (nodeCount - 1));
                points.push({ x: cx + Math.cos(angle) * radius, y: cy + Math.sin(angle) * radius });
            }
            return points;
        }

        function layout() {
            currentPoints = graphPoints(canvasWidth * 0.25);
            targetPoints = graphPoints(canvasWidth * 0.75);
        }

        p.setup = () => {
            canvasWidth = Math.max(300, host.clientWidth);
            const canvas = p.createCanvas(canvasWidth, canvasHeight);
            canvas.parent(host);
            p.frameRate(30);
            layout();
            resetNoise();
        };

        p.windowResized = () => {
            const nextWidth = Math.max(300, host.clientWidth);
            if (nextWidth !== canvasWidth) {
                canvasWidth = nextWidth;
                p.resizeCanvas(canvasWidth, canvasHeight);
                layout();
            }
        };

        p.draw = () => {
            if (playing && inView) {
                t = Math.min(1, t + 0.0035);
                if (t >= 1) playing = false;
                updateControls();
            }

            p.background("#ffffff");
            p.noStroke();
            p.fill("#77766f");
            p.textFont("DM Mono, monospace");
            p.textSize(12);
            p.textAlign(p.CENTER, p.TOP);
            p.fill("#252521");
            p.text("Graphe en évolution", canvasWidth * 0.25, 16);
            p.text("Graphe final", canvasWidth * 0.75, 16);
            p.fill("#77766f");
            p.text(`t = ${t.toFixed(2)}`, canvasWidth * 0.25, 38);

            function drawGraph(points, isTarget) {
                edges.forEach((edge) => {
                    const hasEdge = isTarget ? edge.target : (t >= edge.revealAt ? edge.target : edge.noise);
                    if (!hasEdge) return;
                    p.stroke("#708ca7");
                    p.strokeWeight(2.5);
                    p.line(points[edge.i].x, points[edge.i].y, points[edge.j].x, points[edge.j].y);
                });

                points.forEach((point, index) => {
                    p.fill(index === 0 ? "#c76b4b" : "#f4f1de");
                    p.stroke("#252521");
                    p.strokeWeight(1.5);
                    p.circle(point.x, point.y, 27);
                    p.noStroke();
                    p.fill("#252521");
                    p.textAlign(p.CENTER, p.CENTER);
                    p.textSize(11);
                    p.text(String(index + 1), point.x, point.y + 1);
                });
            }

            drawGraph(currentPoints, false);
            drawGraph(targetPoints, true);
        };
    }, host);

    if ("IntersectionObserver" in window) {
        const observer = new IntersectionObserver(([entry]) => {
            inView = entry.isIntersecting;
            if (inView && !reducedMotion && t < 1) playing = true;
            if (!inView) playing = false;
            updateControls();
        }, { threshold: 0.15 });
        observer.observe(host);
    }

    window.matchMedia("(prefers-reduced-motion: reduce)").addEventListener?.("change", (event) => {
        reducedMotion = event.matches;
        if (reducedMotion) playing = false;
        updateControls();
    });
    updateControls();
})();
