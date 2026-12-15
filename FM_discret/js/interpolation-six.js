// Interpolation p5.js de deux séquences de six lettres sur {A, B, C}.
new p5((p) => {
    const palette = {
        ink: "#252521",
        muted: "#77766f",
        border: "#e8e6df",
        paper: "#ffffff",
        source: "#708ca7",
        target: "#c76b4b",
        track: "#f1f0eb"
    };
    const alphabet = ["A", "B", "C"];
    const host = document.getElementById("interpolation-six-sketch");
    const slider = document.getElementById("interpolation-six-time");
    const valueLabel = document.getElementById("interpolation-six-time-value");
    const resampleButton = document.getElementById("interpolation-six-resample");
    const dimensionCount = 6;
    let x0 = ["M", "M", "M", "M", "M", "M"];
    let x1 = ["C", "A", "B", "C", "C", "A"];
    let thresholds = [];
    let t = 0;

    function sampleThresholds() {
        thresholds = Array.from({ length: dimensionCount }, () => p.random());
    }

    function samplePair() {
        x1 = Array.from({ length: dimensionCount }, () => p.random(alphabet));
        if (x0.every((letter, i) => letter === x1[i])) {
            const i = Math.floor(p.random(dimensionCount));
            x1[i] = alphabet[(alphabet.indexOf(x1[i]) + 1) % alphabet.length];
        }
        sampleThresholds();
    }

    p.setup = () => {
        const width = Math.max(320, host.clientWidth);
        p.pixelDensity(Math.min(3, Math.max(2, p.displayDensity())));
        p.createCanvas(width, 410).parent(host);
        sampleThresholds();

        slider.addEventListener("input", (event) => {
            t = Number(event.target.value);
            valueLabel.textContent = t.toFixed(2);
            p.redraw();
        });
        resampleButton.addEventListener("click", () => {
            samplePair();
            t = 0;
            slider.value = "0";
            valueLabel.textContent = "0.00";
            p.redraw();
        });
    };

    p.draw = () => {
        p.background(palette.paper);
        const colWidth = (p.width - 44) / dimensionCount;
        const centers = Array.from({ length: dimensionCount }, (_, i) => 22 + colWidth * (i + 0.5));
        const visibleTarget = thresholds.map((threshold) => t >= threshold);
        const xt = x0.map((letter, i) => visibleTarget[i] ? x1[i] : letter);

        p.noStroke();
        p.fill(palette.ink);
        p.textAlign(p.CENTER, p.CENTER);
        p.textSize(13);
        p.text(`Interpolation coordonnée par coordonnée     t = ${t.toFixed(2)}`, p.width / 2, 28);

        drawRowLabel("SOURCE  x₀", 82, palette.source);
        drawRowLabel("CIBLE  x₁", 165, palette.target);
        drawRowLabel("INTERPOLÉ  xₜ", 256, palette.ink);

        centers.forEach((x, i) => {
            p.noStroke();
            p.fill(palette.muted);
            p.textAlign(p.CENTER, p.CENTER);
            p.textSize(10);
            p.text("i = " + String(i + 1), x, 55);

            drawLetter(x, 109, x0[i], palette.source, true);
            drawLetter(x, 194, x1[i], palette.target, true);

            const color = visibleTarget[i] ? palette.target : palette.source;
            drawLetter(x, 289, xt[i], color, true);

            p.noStroke();
            p.fill(color);
            p.textAlign(p.CENTER, p.CENTER);
            p.textSize(9);
            p.text(visibleTarget[i] ? "cible" : "source", x, 321);
        });

        p.noLoop();
    };

    function drawRowLabel(label, y, color) {
        p.noStroke();
        p.fill(color);
        p.textAlign(p.CENTER, p.CENTER);
        p.textStyle(p.BOLD);
        p.textSize(10);
        p.text(label, p.width / 2, y);
        p.textStyle(p.NORMAL);
    }

    function drawLetter(x, y, letter, color, emphasize) {
        const colWidth = (p.width - 44) / dimensionCount;
        const size = Math.min(42, colWidth - 7);
        p.stroke(emphasize ? color : palette.border);
        p.strokeWeight(emphasize ? 2 : 1);
        p.fill(emphasize ? color : palette.paper);
        p.rectMode(p.CENTER);
        p.rect(x, y, size, 42, 8);
        p.noStroke();
        p.fill(emphasize ? palette.paper : color);
        p.textAlign(p.CENTER, p.CENTER);
        p.textStyle(p.BOLD);
        p.textSize(20);
        p.text(letter, x, y + 0.5);
        p.textStyle(p.NORMAL);
        p.rectMode(p.CORNER);
    }

    p.windowResized = () => {
        p.resizeCanvas(Math.max(320, host.clientWidth), 410);
    };
}, "interpolation-six-sketch");
