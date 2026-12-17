(() => {
    const host = document.getElementById("graph-padding-sketch");
    if (!host || !window.p5) return;

    const originalSize = 3;
    const paddedSize = 5;
    // The displayed upper-triangle values are (1, 1, 0): edges 1–2 and 1–3.
    const graphEdges = [[0, 1], [0, 2]];

    new p5((p) => {
        let canvasWidth = 720;
        const canvasHeight = 300;

        function graphPoints(cx) {
            const cy = 132;
            const radius = Math.min(canvasWidth * 0.14, 66);
            return Array.from({ length: originalSize }, (_, index) => {
                const angle = -Math.PI / 2 + index * (2 * Math.PI / originalSize);
                return { x: cx + Math.cos(angle) * radius, y: cy + Math.sin(angle) * radius };
            });
        }

        function drawNode(point, label, isPadding = false) {
            p.fill(isPadding ? "#e8e6df" : "#f4f1de");
            p.stroke(isPadding ? "#aaa89f" : "#252521");
            p.strokeWeight(1.4);
            p.circle(point.x, point.y, 26);
            p.noStroke();
            p.fill(isPadding ? "#77766f" : "#252521");
            p.textSize(11);
            p.textAlign(p.CENTER, p.CENTER);
            p.text(String(label), point.x, point.y + 0.5);
        }

        p.setup = () => {
            canvasWidth = Math.max(300, host.clientWidth);
            const canvas = p.createCanvas(canvasWidth, canvasHeight);
            canvas.parent(host);
            p.noLoop();
        };

        p.windowResized = () => {
            const nextWidth = Math.max(300, host.clientWidth);
            if (nextWidth !== canvasWidth) {
                canvasWidth = nextWidth;
                p.resizeCanvas(canvasWidth, canvasHeight);
                p.redraw();
            }
        };

        p.draw = () => {
            p.background("#ffffff");
            p.textFont("DM Sans, sans-serif");
            p.textAlign(p.CENTER, p.CENTER);
            p.noStroke();
            p.fill("#252521");
            p.textSize(13);
            p.text("Graphe initial · n = 3", canvasWidth * 0.25, 22);
            p.text("Après 0-padding · Nmax = 5", canvasWidth * 0.75, 22);

            const initialPoints = graphPoints(canvasWidth * 0.25);
            const paddedPoints = graphPoints(canvasWidth * 0.75);

            function drawGraph(points) {
                p.stroke("#708ca7");
                p.strokeWeight(2.8);
                graphEdges.forEach(([i, j]) => p.line(points[i].x, points[i].y, points[j].x, points[j].y));
                points.forEach((point, index) => drawNode(point, index + 1));
            }

            drawGraph(initialPoints);
            drawGraph(paddedPoints);

            const extraNodeX = [canvasWidth * 0.75 - 24, canvasWidth * 0.75 + 24];
            for (let index = 0; index < paddedSize - originalSize; index += 1) {
                drawNode({ x: extraNodeX[index], y: 230 }, originalSize + index + 1, true);
            }
            p.noStroke();
            p.fill("#77766f");
            p.textSize(11);
            p.text("sommets ajoutés, isolés", canvasWidth * 0.75, 267);
        };
    }, host);
})();
