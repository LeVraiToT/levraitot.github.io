// Évolution d'une CTMC de l'état initial MASK vers une loi cible sur 8 états.
new p5((p) => {
    const duration = 1;
    const animationDurationSeconds = 8;
    const stateCount = 9; // MASK + les huit états binaires
    const maskState = 0;
    const targetStates = [2, 5, 8]; // mêmes états cibles que dans la figure 03
    const colorMask = "#708ca7";
    const colorTarget = "#c76b4b";
    const colorOther = "#d8d6cf";
    let time = 0;
    let paused = false;
    let lastFrame = 0;
    let canvasHeight = 430;
    let host;

    function heightFor(width) {
        return width < 600 ? 545 : 430;
    }

    function distributionAt(t) {
        t = Math.max(0, Math.min(1, t));
        const probabilities = Array(stateCount).fill(0);
        probabilities[maskState] = 1 - t;
        for (const state of targetStates) probabilities[state] = t / targetStates.length;
        return probabilities;
    }

    const terminal = distributionAt(duration);

    p.setup = () => {
        host = document.getElementById("mask-path-sketch");
        const width = Math.max(320, host.clientWidth);
        canvasHeight = heightFor(width);
        p.pixelDensity(Math.min(3, Math.max(2, p.displayDensity())));
        p.createCanvas(width, canvasHeight).parent(host);
        lastFrame = p.millis();

        const observer = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) {
                lastFrame = p.millis();
                p.loop();
            } else {
                p.noLoop();
            }
        }, { threshold: 0 });
        observer.observe(host);

        document.getElementById("mask-path-pause").addEventListener("click", (event) => {
            if (time >= duration) {
                reset();
                return;
            }
            paused = !paused;
            event.currentTarget.textContent = paused ? "Reprendre" : "Pause";
            event.currentTarget.setAttribute("aria-pressed", String(paused));
            lastFrame = p.millis();
        });
        document.getElementById("mask-path-reset").addEventListener("click", reset);
    };

    function reset() {
        time = 0;
        paused = false;
        lastFrame = p.millis();
        const button = document.getElementById("mask-path-pause");
        button.textContent = "Pause";
        button.setAttribute("aria-pressed", "false");
        p.loop();
    }

    p.draw = () => {
        const now = p.millis();
        const dt = Math.min((now - lastFrame) / 1000, 0.1);
        lastFrame = now;
        if (!paused && time < duration) {
            time = Math.min(duration, time + dt / animationDurationSeconds);
            if (time >= duration) {
                paused = true;
                const button = document.getElementById("mask-path-pause");
                button.textContent = "Rejouer";
                button.setAttribute("aria-pressed", "true");
            }
        }

        const desiredHeight = heightFor(p.width);
        if (p.height !== desiredHeight) {
            canvasHeight = desiredHeight;
            p.resizeCanvas(p.width, canvasHeight);
        }

        p.background("#ffffff");
        const current = distributionAt(time);
        p.noStroke();
        p.fill("#77766f");
        p.textAlign(p.LEFT, p.CENTER);
        p.textSize(12);
        p.text(`Chemin depuis MASK  (t = ${time.toFixed(2)})`, 22, 23);

        if (p.width < 600) {
            drawHistogram("Loi courante  μₜ", 18, 45, p.width - 36, 210, current);
            drawHistogram("Loi terminale  μ₁", 18, 285, p.width - 36, 210, terminal);
            drawLegend(505);
        } else {
            const panelWidth = (p.width - 54) / 2;
            drawHistogram("Loi courante  μₜ", 18, 52, panelWidth, 275, current);
            drawHistogram("Loi terminale  μ₁", 36 + panelWidth, 52, panelWidth, 275, terminal);
            drawLegend(340);
        }
    };

    function drawHistogram(title, x, y, width, height, probabilities) {
        const left = x + 31;
        const right = x + width - 8;
        const top = y + 28;
        const bottom = y + height - 31;
        const maxProbability = 1;
        const plotWidth = right - left;
        const plotHeight = bottom - top;
        const slot = plotWidth / stateCount;
        const ticks = [0, 0.25, 0.5, 0.75, 1];

        p.noStroke();
        p.fill("#252521");
        p.textAlign(p.LEFT, p.CENTER);
        p.textSize(13);
        p.text(title, x + 4, y + 10);

        ticks.forEach((value) => {
            const yy = bottom - value / maxProbability * plotHeight;
            p.stroke("#e8e6df");
            p.strokeWeight(1);
            p.line(left, yy, right, yy);
            p.noStroke();
            p.fill("#77766f");
            p.textAlign(p.RIGHT, p.CENTER);
            p.text(value === 1 ? "1.0" : value.toFixed(2).replace(/0$/, ""), left - 6, yy);
        });

        probabilities.forEach((probability, i) => {
            const barWidth = Math.min(24, slot * 0.62);
            const barHeight = probability / maxProbability * plotHeight;
            const barX = left + i * slot + (slot - barWidth) / 2;
            const barY = bottom - barHeight;
            const color = i === maskState ? colorMask : (targetStates.includes(i) ? colorTarget : colorOther);
            p.noStroke();
            p.fill(color);
            p.rect(barX, barY, barWidth, barHeight, 3, 3, 0, 0);
            p.fill("#55544f");
            p.textAlign(p.CENTER, p.TOP);
            p.textSize(10);
            p.text(i === maskState ? "M" : String(i), barX + barWidth / 2, bottom + 5);
        });

        p.noStroke();
        p.fill("#77766f");
        p.textAlign(p.CENTER, p.TOP);
        p.textSize(9);
        p.text("État (M = MASK, 1–8 = états de données)", (left + right) / 2, bottom + 19);
    }

    function drawLegend(y) {
        p.noStroke();
        p.fill(colorMask);
        p.rect(22, y + 18, 10, 10, 2);
        p.fill("#77766f");
        p.textAlign(p.LEFT, p.CENTER);
        p.textSize(10);
        p.text("état initial MASK", 38, y + 23);
        p.fill(colorTarget);
        p.rect(172, y + 18, 10, 10, 2);
        p.fill("#77766f");
        p.text("support terminal", 188, y + 23);
    }

    p.windowResized = () => {
        const width = Math.max(320, host.clientWidth);
        canvasHeight = heightFor(width);
        p.resizeCanvas(width, canvasHeight);
    };
}, "mask-path-sketch");
