// Compare les lois exactes de deux CTMC initialisées uniformément sur {AA,AB,BA,BB}.
new p5((p) => {
    const duration = 1;
    const animationSeconds = 8;
    const states = ["AA", "AB", "BA", "BB"];
    const colorFactorized = "#708ca7";
    const colorDirect = "#668d79";
    const colorTarget = "#c76b4b";
    let time = 0;
    let paused = false;
    let lastFrame = 0;

    function factorizedDistribution(t) {
        const stay = 1 - t;
        const move = 1 + t;
        return [stay * stay / 4, (1 - t * t) / 4, (1 - t * t) / 4, move * move / 4];
    }

    function directDistribution(t) {
        const transient = (1 - t) / 4;
        return [transient, transient, transient, (1 + 3 * t) / 4];
    }

    p.setup = () => {
        const host = document.getElementById("factorization-path-sketch");
        const width = Math.max(320, host.clientWidth);
        p.pixelDensity(Math.min(3, Math.max(2, p.displayDensity())));
        p.createCanvas(width, width < 620 ? 490 : 410).parent(host);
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

        document.getElementById("factorization-path-pause").addEventListener("click", (event) => {
            if (time >= duration) {
                reset();
                return;
            }
            paused = !paused;
            event.currentTarget.textContent = paused ? "Reprendre" : "Pause";
            event.currentTarget.setAttribute("aria-pressed", String(paused));
            lastFrame = p.millis();
        });
        document.getElementById("factorization-path-reset").addEventListener("click", reset);
    };

    function reset() {
        time = 0;
        paused = false;
        lastFrame = p.millis();
        const button = document.getElementById("factorization-path-pause");
        button.textContent = "Pause";
        button.setAttribute("aria-pressed", "false");
        p.loop();
    }

    p.draw = () => {
        const now = p.millis();
        const dt = Math.min((now - lastFrame) / 1000, 0.1);
        lastFrame = now;
        if (!paused && time < duration) {
            time = Math.min(duration, time + dt / animationSeconds);
            if (time >= duration) {
                paused = true;
                const button = document.getElementById("factorization-path-pause");
                button.textContent = "Rejouer";
                button.setAttribute("aria-pressed", "true");
            }
        }

        p.background("#ffffff");
        p.noStroke();
        p.fill("#77766f");
        p.textAlign(p.LEFT, p.CENTER);
        p.textSize(12);
        p.text("Temps commun : t = " + time.toFixed(2), 22, 22);

        if (p.width < 620) {
            drawHistogram("CTMC factorisée", 18, 42, p.width - 36, 190, factorizedDistribution(time), colorFactorized);
            drawHistogram("CTMC sans factorisation", 18, 252, p.width - 36, 190, directDistribution(time), colorDirect);
        } else {
            const panelWidth = (p.width - 54) / 2;
            drawHistogram("CTMC factorisée (somme)", 18, 48, panelWidth, 310, factorizedDistribution(time), colorFactorized);
            drawHistogram("CTMC sans factorisation", 36 + panelWidth, 48, panelWidth, 310, directDistribution(time), colorDirect);
        }
    };

    function drawHistogram(title, x, y, width, height, probabilities, color) {
        const left = x + 31;
        const right = x + width - 8;
        const top = y + 30;
        const bottom = y + height - 27;
        const plotHeight = bottom - top;
        const slot = (right - left) / states.length;

        p.noStroke();
        p.fill("#252521");
        p.textAlign(p.LEFT, p.CENTER);
        p.textSize(12);
        p.text(title, x + 3, y + 11);

        for (let tick = 0; tick <= 4; tick++) {
            const value = tick / 4;
            const yy = bottom - value * plotHeight;
            p.stroke("#e8e6df");
            p.strokeWeight(1);
            p.line(left, yy, right, yy);
            p.noStroke();
            p.fill("#77766f");
            p.textAlign(p.RIGHT, p.CENTER);
            p.text(value.toFixed(2), left - 5, yy);
        }

        for (let i = 0; i < states.length; i++) {
            const barWidth = Math.min(34, slot * 0.58);
            const barHeight = probabilities[i] * plotHeight;
            const barX = left + i * slot + (slot - barWidth) / 2;
            const barY = bottom - barHeight;
            p.noStroke();
            p.fill(i === 3 ? colorTarget : color);
            p.rect(barX, barY, barWidth, barHeight, 4, 4, 0, 0);
            p.fill("#55544f");
            p.textAlign(p.CENTER, p.TOP);
            p.textSize(10);
            p.text(states[i], barX + barWidth / 2, bottom + 5);
        }
    }

    p.windowResized = () => {
        const host = document.getElementById("factorization-path-sketch");
        const width = Math.max(320, host.clientWidth);
        p.resizeCanvas(width, width < 620 ? 490 : 410);
        p.redraw();
    };
}, "factorization-path-sketch");
