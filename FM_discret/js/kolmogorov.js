// Illustration de l'équation de Kolmogorov pour une CTMC à deux états.
new p5((p) => {
    const qAB = 0.8;
    const qBA = 0.7;
    const lambda = qAB + qBA;
    const equilibriumA = qBA / lambda;
    const duration = 8;
    const colorA = "#c76b4b";
    const colorB = "#668d79";
    let time = 0;
    let paused = false;
    let lastFrame = 0;

    function probabilityA(t) {
        // Solution de dP(A)/dt = qBA(1-P(A)) - qAB P(A), avec P(A,0)=1.
        return equilibriumA + (1 - equilibriumA) * Math.exp(-lambda * t);
    }

    p.setup = () => {
        const host = document.getElementById("kolmogorov-sketch");
        p.pixelDensity(Math.min(3, Math.max(2, p.displayDensity())));
        p.createCanvas(Math.max(320, host.clientWidth), 470).parent(host);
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

        document.getElementById("kolmogorov-pause").addEventListener("click", (event) => {
            if (time >= duration) {
                reset();
                return;
            }
            paused = !paused;
            event.currentTarget.textContent = paused ? "Reprendre" : "Pause";
            event.currentTarget.setAttribute("aria-pressed", String(paused));
            lastFrame = p.millis();
        });
        document.getElementById("kolmogorov-reset").addEventListener("click", reset);
    };

    function reset() {
        time = 0;
        paused = false;
        lastFrame = p.millis();
        const button = document.getElementById("kolmogorov-pause");
        button.textContent = "Pause";
        button.setAttribute("aria-pressed", "false");
    }

    p.draw = () => {
        const now = p.millis();
        const dt = Math.min((now - lastFrame) / 1000, 0.1);
        lastFrame = now;
        if (!paused && time < duration) {
            time = Math.min(duration, time + dt);
            if (time >= duration) {
                paused = true;
                const button = document.getElementById("kolmogorov-pause");
                button.textContent = "Rejouer";
                button.setAttribute("aria-pressed", "true");
            }
        }

        p.background("#ffffff");
        const pa = probabilityA(time);
        const pb = 1 - pa;
        const fluxAB = qAB * pa;
        const fluxBA = qBA * pb;
        const derivativeA = fluxBA - fluxAB;

        p.noStroke();
        p.fill("#77766f");
        p.textSize(12);
        p.textAlign(p.LEFT, p.CENTER);
        p.text("Évolution du temps : t = " + time.toFixed(2) + " s", 22, 22);

        const xA = p.width * 0.27;
        const xB = p.width * 0.73;
        const y = 93;
        drawFlowArrow(xA + 34, y - 14, xB - 34, y - 14, -42, colorA, "A → B  v(B,A)=" + qAB.toFixed(1), fluxAB);
        drawFlowArrow(xB - 34, y + 14, xA + 34, y + 14, 42, colorB, "B → A  v(A,B)=" + qBA.toFixed(1), fluxBA);

        drawState(xA, y, "A", pa, colorA);
        drawState(xB, y, "B", pb, colorB);

        drawProbabilityGraph();
    };

    function drawState(x, y, name, probability, color) {
        p.stroke(color);
        p.strokeWeight(3);
        p.fill("#ffffff");
        p.circle(x, y, 56);
        p.noStroke();
        p.fill(color);
        p.textAlign(p.CENTER, p.CENTER);
        p.textSize(20);
        p.text(name, x, y);

        const barWidth = Math.min(115, p.width * 0.32);
        const barX = x - barWidth / 2;
        const barY = 177;
        p.noStroke();
        p.fill("#e8e6df");
        p.rect(barX, barY, barWidth, 10, 5);
        p.fill(color);
        p.rect(barX, barY, barWidth * probability, 10, 5);
        p.fill("#55544f");
        p.textAlign(p.CENTER, p.CENTER);
        p.textSize(11);
        p.text("μ(" + name + ") = " + probability.toFixed(2), x, 203);
    }

    function drawFlowArrow(x1, y1, x2, y2, bend, color, label, flux) {
        const controlX = (x1 + x2) / 2;
        const controlY = (y1 + y2) / 2 + bend;
        p.noFill();
        p.stroke(color);
        p.strokeWeight(1.5 + flux * 3);
        p.bezier(x1, y1, controlX, controlY, controlX, controlY, x2, y2);

        const t = 0.94;
        const ax = p.bezierPoint(x1, controlX, controlX, x2, t);
        const ay = p.bezierPoint(y1, controlY, controlY, y2, t);
        const angle = Math.atan2(p.bezierTangent(y1, controlY, controlY, y2, t), p.bezierTangent(x1, controlX, controlX, x2, t));
        p.push();
        p.translate(ax, ay);
        p.rotate(angle);
        p.noStroke();
        p.fill(color);
        p.triangle(0, 0, -9, -4, -9, 4);
        p.pop();

        p.noStroke();
        p.fill("#252521");
        p.textAlign(p.CENTER, p.CENTER);
        p.textSize(10);
        p.text(label + " · flux=" + flux.toFixed(2), controlX, controlY + (bend < 0 ? -2 : 2));
    }

    function drawProbabilityGraph() {
        const left = 48;
        const right = p.width - 22;
        const top = 298;
        const bottom = 414;
        const xAt = (t) => left + (t / duration) * (right - left);
        const yAt = (probability) => bottom - probability * (bottom - top);

        p.noStroke();
        p.fill("#252521");
        p.textAlign(p.LEFT, p.CENTER);
        p.textSize(12);
        p.text("Probabilité au cours du temps", 22, 280);

        for (let level = 0; level <= 1.001; level += 0.25) {
            p.stroke("#e8e6df");
            p.strokeWeight(1);
            p.line(left, yAt(level), right, yAt(level));
            p.noStroke();
            p.fill("#77766f");
            p.textAlign(p.RIGHT, p.CENTER);
            p.text(level.toFixed(2), left - 8, yAt(level));
        }

        p.noFill();
        p.strokeWeight(3);
        p.stroke(colorA);
        p.beginShape();
        for (let i = 0; i <= 100; i++) {
            const t = duration * i / 100;
            p.vertex(xAt(t), yAt(probabilityA(t)));
        }
        p.endShape();
        p.stroke(colorB);
        p.beginShape();
        for (let i = 0; i <= 100; i++) {
            const t = duration * i / 100;
            p.vertex(xAt(t), yAt(1 - probabilityA(t)));
        }
        p.endShape();

        p.stroke("#252521");
        p.strokeWeight(1);
        p.line(xAt(time), top, xAt(time), bottom);
        p.noStroke();
        p.fill(colorA);
        p.circle(xAt(time), yAt(probabilityA(time)), 8);
        p.fill(colorB);
        p.circle(xAt(time), yAt(1 - probabilityA(time)), 8);

        p.textAlign(p.LEFT, p.TOP);
        p.textSize(10);
        p.fill(colorA);
        p.text("μ(A)", left, bottom + 7);
        p.fill(colorB);
        p.text("μ(B)", left + 40, bottom + 7);
        p.fill("#77766f");
        p.textAlign(p.RIGHT, p.TOP);
        p.text(duration.toFixed(0) + " s", right, bottom + 7);
    }

    function signed(value) {
        return (value >= 0 ? "+" : "") + value.toFixed(2);
    }

    p.windowResized = () => {
        const host = document.getElementById("kolmogorov-sketch");
        p.resizeCanvas(Math.max(320, host.clientWidth), 470);
    };
}, "kolmogorov-sketch");
