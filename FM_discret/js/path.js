// Évolution exacte de la loi d'une CTMC absorbante à huit états.
new p5((p) => {
    const initialMass = 1 / 8;
    const duration = 1;
    const animationDurationSeconds = 8;
    const transitions = [
        { from: 0, to: 1 },
        { from: 2, to: 4 },
        { from: 3, to: 4 },
        { from: 5, to: 7 },
        { from: 6, to: 1 }
    ];
    const targetStates = [1, 4, 7];
    const colorMoving = "#708ca7";
    const colorTarget = "#c76b4b";
    let time = 0;
    let paused = false;
    let lastFrame = 0;
    let canvasHeight = 430;

    function distributionAt(t) {
        t = Math.max(0, Math.min(1, t));
        const probabilities = Array(8).fill(0);
        for (const state of targetStates) probabilities[state] = initialMass;
        for (const transition of transitions) {
            const remaining = initialMass * (1 - t);
            probabilities[transition.from] = remaining;
            probabilities[transition.to] += initialMass - remaining;
        }
        return probabilities;
    }

    const terminal = distributionAt(duration);

    p.setup = () => {
        const host = document.getElementById("path-sketch");
        p.pixelDensity(Math.min(3, Math.max(2, p.displayDensity())));
        const canvas = p.createCanvas(Math.max(320, host.clientWidth), canvasHeight);
        canvas.parent(host);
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

        document.getElementById("path-pause").addEventListener("click", (event) => {
            if (time >= duration) {
                reset();
                return;
            }
            paused = !paused;
            event.currentTarget.textContent = paused ? "Reprendre" : "Pause";
            event.currentTarget.setAttribute("aria-pressed", String(paused));
            lastFrame = p.millis();
        });
        document.getElementById("path-reset").addEventListener("click", reset);
    };

    function reset() {
        time = 0;
        paused = false;
        lastFrame = p.millis();
        const button = document.getElementById("path-pause");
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
                const button = document.getElementById("path-pause");
                button.textContent = "Rejouer";
                button.setAttribute("aria-pressed", "true");
            }
        }

        p.background("#ffffff");
        const current = distributionAt(time);
        p.noStroke();
        p.fill("#77766f");
        p.textAlign(p.LEFT, p.CENTER);
        p.textSize(12);
        p.text("Chemin de probabilité  (t = " + time.toFixed(2) + ")", 22, 23);

        if (p.width < 600) {
            canvasHeight = 545;
            drawHistogram("Loi courante  μₜ", 18, 45, p.width - 36, 210, current);
            drawHistogram("Loi terminale  μ₁", 18, 285, p.width - 36, 210, terminal);
            drawTransitionNote(505);
        } else {
            canvasHeight = 430;
            const panelWidth = (p.width - 54) / 2;
            drawHistogram("Loi courante  μₜ", 18, 52, panelWidth, 275, current);
            drawHistogram("Loi terminale  μ₁", 36 + panelWidth, 52, panelWidth, 275, terminal);
            drawTransitionNote(340);
        }
        if (p.height !== canvasHeight) p.resizeCanvas(p.width, canvasHeight);
    };

    function drawHistogram(title, x, y, width, height, probabilities) {
        const left = x + 31;
        const right = x + width - 8;
        const top = y + 28;
        const bottom = y + height - 31;
        const maxProbability = 0.4;
        const plotWidth = right - left;
        const plotHeight = bottom - top;
        const slot = plotWidth / 8;

        p.noStroke();
        p.fill("#252521");
        p.textAlign(p.LEFT, p.CENTER);
        p.textSize(13);
        p.text(title, x + 4, y + 10);

        for (let tick = 0; tick <= 4; tick++) {
            const value = tick / 10;
            const yy = bottom - value / maxProbability * plotHeight;
            p.stroke("#e8e6df");
            p.strokeWeight(1);
            p.line(left, yy, right, yy);
            p.noStroke();
            p.fill("#77766f");
            p.textAlign(p.RIGHT, p.CENTER);
            p.text(value.toFixed(1), left - 6, yy);
        }

        for (let i = 0; i < probabilities.length; i++) {
            const barWidth = Math.min(24, slot * 0.62);
            const barHeight = probabilities[i] / maxProbability * plotHeight;
            const barX = left + i * slot + (slot - barWidth) / 2;
            const barY = bottom - barHeight;
            const isTarget = targetStates.includes(i);
            p.noStroke();
            p.fill(isTarget ? colorTarget : colorMoving);
            p.rect(barX, barY, barWidth, barHeight, 3, 3, 0, 0);
            p.fill("#55544f");
            p.textAlign(p.CENTER, p.TOP);
            p.textSize(10);
            p.text(String(i + 1), barX + barWidth / 2, bottom + 5);
        }

        p.noStroke();
        p.fill("#77766f");
        p.textAlign(p.CENTER, p.TOP);
        p.textSize(9);
        p.text("États 1 à 8", (left + right) / 2, bottom + 19);
    }

    function drawTransitionNote(y) {
        p.noStroke();
        p.fill("#55544f");
        p.textAlign(p.LEFT, p.CENTER);
        p.textSize(p.width < 600 ? 10 : 11);
        p.fill(colorMoving);
        p.rect(22, y + 18, 10, 10, 2);
        p.fill("#77766f");
        p.textSize(10);
        p.text("états supplémentaires", 38, y + 23);
        p.fill(colorTarget);
        p.rect(150, y + 18, 10, 10, 2);
        p.fill("#77766f");
        p.text("support terminal", 166, y + 23);
    }

    p.windowResized = () => {
        const host = document.getElementById("path-sketch");
        p.resizeCanvas(Math.max(320, host.clientWidth), host.clientWidth < 600 ? 545 : 430);
    };
}, "path-sketch");
