(() => {
    const host = document.getElementById("planar-graphs-sketch");
    if (!host || !window.p5) return;

    const examples = [
        { n: 4, name: "Chemin", type: "path" },
        { n: 5, name: "Cycle", type: "cycle" },
        { n: 6, name: "Roue", type: "wheel" },
        { n: 7, name: "Étoile", type: "star" },
        { n: 9, name: "Roue", type: "wheel" },
    ];

    function makeEdges(example) {
        if (example.type === "path") return [[0, 1], [1, 2], [2, 3]];
        if (example.type === "cycle") return Array.from({ length: example.n }, (_, i) => [i, (i + 1) % example.n]);

        const outerCount = example.n - 1;
        const edges = Array.from({ length: outerCount }, (_, i) => [i + 1, (i + 1) % outerCount + 1]);
        for (let i = 1; i <= outerCount; i += 1) edges.push([0, i]);
        if (example.type === "star") return edges.slice(outerCount);
        return edges;
    }

    new p5((p) => {
        let canvasWidth = 720;
        let columns = 3;
        let rows = 2;
        const tileHeight = 210;

        function resizeSketch() {
            canvasWidth = Math.max(300, host.clientWidth);
            columns = canvasWidth < 560 ? 2 : 3;
            rows = Math.ceil(examples.length / columns);
            p.resizeCanvas(canvasWidth, rows * tileHeight + 10);
            p.redraw();
        }

        p.setup = () => {
            canvasWidth = Math.max(300, host.clientWidth);
            columns = canvasWidth < 560 ? 2 : 3;
            rows = Math.ceil(examples.length / columns);
            const canvas = p.createCanvas(canvasWidth, rows * tileHeight + 10);
            canvas.parent(host);
            p.noLoop();
        };

        p.windowResized = () => {
            const nextWidth = Math.max(300, host.clientWidth);
            if (nextWidth !== canvasWidth) resizeSketch();
        };

        p.draw = () => {
            p.background("#ffffff");
            const tileWidth = canvasWidth / columns;

            examples.forEach((example, index) => {
                const row = Math.floor(index / columns);
                const col = index % columns;
                const itemsInRow = Math.min(columns, examples.length - row * columns);
                const rowOffset = (columns - itemsInRow) * tileWidth / 2;
                const x = col * tileWidth + rowOffset;
                const y = 5 + row * tileHeight;
                const centerX = x + tileWidth / 2;
                const centerY = y + 122;
                const radius = Math.min(tileWidth * 0.27, 68);
                const nodeDiameter = Math.max(13, Math.min(20, tileWidth * 0.075));

                p.noFill();
                p.stroke("#e8e6df");
                p.strokeWeight(1);
                p.rect(x + 5, y + 5, tileWidth - 10, tileHeight - 10, 6);

                p.noStroke();
                p.fill("#252521");
                p.textFont("DM Sans, sans-serif");
                p.textAlign(p.CENTER, p.CENTER);
                p.textSize(12);
                p.text(`${example.n} sommets`, centerX, y + 27);

                const points = example.type === "path" || example.type === "cycle"
                    ? Array.from({ length: example.n }, (_, i) => {
                        const angle = -Math.PI / 2 + i * (2 * Math.PI / example.n);
                        return { x: centerX + Math.cos(angle) * radius, y: centerY + Math.sin(angle) * radius };
                    })
                    : [{ x: centerX, y: centerY }, ...Array.from({ length: example.n - 1 }, (_, i) => {
                        const angle = -Math.PI / 2 + i * (2 * Math.PI / (example.n - 1));
                        return { x: centerX + Math.cos(angle) * radius, y: centerY + Math.sin(angle) * radius };
                    })];

                p.stroke("#708ca7");
                p.strokeWeight(2.2);
                makeEdges(example).forEach(([a, b]) => p.line(points[a].x, points[a].y, points[b].x, points[b].y));

                points.forEach((point) => {
                    p.fill("#f4f1de");
                    p.stroke("#252521");
                    p.strokeWeight(1.2);
                    p.circle(point.x, point.y, nodeDiameter);
                });
            });
        };
    }, host);
})();
