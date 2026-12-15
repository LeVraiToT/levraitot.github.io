// Affiche les seuls sauts de taux positif vers l'état cible x₁=C.
new p5((p) => {
    const names = ["A", "B", "C"];
    const target = 2;
    const sourceColor = "#708ca7";
    const targetColor = "#c76b4b";
    const runSeconds = 8;
    let time = 0;
    let lastFrame = 0;
    let endpointReachedAt = null;

    p.setup = () => {
        const host = document.getElementById("conditional-rate-sketch");
        p.pixelDensity(Math.min(3, Math.max(2, p.displayDensity())));
        p.createCanvas(Math.max(320, host.clientWidth), 320).parent(host);
        lastFrame = p.millis();

        // La boucle p5 s'arrête hors écran et reprend à l'arrivée de la figure.
        const observer = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) {
                lastFrame = p.millis();
                p.loop();
            } else {
                p.noLoop();
            }
        }, { threshold: 0 });
        observer.observe(host);
    };

    p.draw = () => {
        const now = p.millis();
        const dt = Math.min((now - lastFrame) / 1000, 0.1);
        lastFrame = now;

        if (endpointReachedAt !== null) {
            if ((now - endpointReachedAt) / 1000 >= 1) {
                time = 0;
                endpointReachedAt = null;
            }
        } else {
            time = Math.min(1, time + dt / runSeconds);
            if (time >= 1) endpointReachedAt = now;
        }

        p.background("#ffffff");
        const numericRate = time >= 1 ? "∞" : (1 / (1 - time)).toFixed(2);
        p.noStroke();
        p.fill("#77766f");
        p.textAlign(p.LEFT, p.CENTER);
        p.textSize(13);
        p.text("Temps t = " + time.toFixed(2), 22, 24);

        const points = [
            { x: p.width * 0.22, y: 212 },
            { x: p.width * 0.78, y: 212 },
            { x: p.width * 0.5, y: 112 }
        ];

        // vₜ(C,A|C)>0 et vₜ(C,B|C)>0 ; les autres taux sont nuls.
        drawArrow(points[0], points[target], numericRate, -18);
        drawArrow(points[1], points[target], numericRate, 18);
        points.forEach((point, index) => drawState(point, index));

        p.noStroke();
        p.fill("#77766f");
        p.textAlign(p.CENTER, p.CENTER);
        p.textSize(11);
        p.text("Seuls les sauts vers x₁ = C ont un taux positif", p.width / 2, 285);
    };

    function drawState(point, index) {
        const isTarget = index === target;
        p.stroke(isTarget ? targetColor : sourceColor);
        p.strokeWeight(isTarget ? 3 : 2);
        p.fill(isTarget ? targetColor : "#ffffff");
        p.circle(point.x, point.y, 58);
        p.noStroke();
        p.fill(isTarget ? "#ffffff" : sourceColor);
        p.textAlign(p.CENTER, p.CENTER);
        p.textSize(21);
        p.text(names[index], point.x, point.y);
        if (isTarget) {
            p.fill("#77766f");
            p.textSize(10);
            p.text("x₁", point.x, point.y + 42);
        }
    }

    function drawArrow(from, to, label, bend) {
        const dx = to.x - from.x;
        const dy = to.y - from.y;
        const length = Math.hypot(dx, dy);
        const ux = dx / length;
        const uy = dy / length;
        const x1 = from.x + ux * 31;
        const y1 = from.y + uy * 31;
        const x2 = to.x - ux * 31;
        const y2 = to.y - uy * 31;
        const cx = (x1 + x2) / 2 - uy * bend;
        const cy = (y1 + y2) / 2 + ux * bend;

        p.noFill();
        p.stroke(sourceColor);
        p.strokeWeight(2);
        p.bezier(x1, y1, cx, cy, cx, cy, x2, y2);
        const t = 0.94;
        const ax = p.bezierPoint(x1, cx, cx, x2, t);
        const ay = p.bezierPoint(y1, cy, cy, y2, t);
        const angle = Math.atan2(p.bezierTangent(y1, cy, cy, y2, t), p.bezierTangent(x1, cx, cx, x2, t));
        p.push();
        p.translate(ax, ay);
        p.rotate(angle);
        p.noStroke();
        p.fill(sourceColor);
        p.triangle(0, 0, -9, -4, -9, 4);
        p.pop();

        p.noStroke();
        p.fill("#252521");
        p.textAlign(p.CENTER, p.CENTER);
        p.textSize(10);
        const labelTime = 0.25;
        const labelX = p.bezierPoint(x1, cx, cx, x2, labelTime);
        const labelY = p.bezierPoint(y1, cy, cy, y2, labelTime);
        p.text("v=" + label, labelX, labelY - 13);
    }

    p.windowResized = () => {
        const host = document.getElementById("conditional-rate-sketch");
        p.resizeCanvas(Math.max(320, host.clientWidth), 320);
    };
}, "conditional-rate-sketch");
