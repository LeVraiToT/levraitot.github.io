// Démonstration événementielle d'une CTMC à trois états.
new p5((p) => {
    const names = ["A", "B", "C"];
    // rates[i][j] est le taux de saut de l'état i vers l'état j.
    const rates = [
        [0, 1.3, 0.6],
        [0.8, 0, 1.1],
        [0.7, 0.9, 0]
    ];
    const colors = ["#c76b4b", "#668d79", "#708ca7"];
    let current = 0;
    let elapsed = 0;
    let waitLeft = 0;
    let speed = 1;
    let paused = false;
    let jumps = [{ time: 0, state: 0 }];
    let lastStep = 0;
    const graphWindow = 8;

    function scheduleJump() {
        const totalRate = rates[current].reduce((sum, rate) => sum + rate, 0);
        // Si T suit une loi exponentielle de taux totalRate, P(T > t)=exp(-totalRate*t).
        waitLeft = -Math.log(1 - p.random()) / totalRate;
    }

    function jump() {
        const totalRate = rates[current].reduce((sum, rate) => sum + rate, 0);
        let draw = p.random() * totalRate;
        let next = current;
        for (let j = 0; j < names.length; j++) {
            draw -= rates[current][j];
            if (draw < 0) {
                next = j;
                break;
            }
        }
        current = next;
        jumps.push({ time: elapsed, state: current });
        if (jumps.length > 1000) jumps.shift();
        scheduleJump();
    }

    p.setup = () => {
        const host = document.getElementById("ctmc-sketch");
        p.pixelDensity(Math.min(3, Math.max(2, p.displayDensity())));
        p.createCanvas(Math.max(320, host.clientWidth), 480).parent(host);
        scheduleJump();

        // Suspend la boucle p5 quand la figure est hors écran.
        const visibilityObserver = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) {
                lastStep = p.millis();
                p.loop();
            } else {
                p.noLoop();
            }
        }, { threshold: 0 });
        visibilityObserver.observe(host);

        speed = 1;

        document.getElementById("ctmc-pause").addEventListener("click", (event) => {
            paused = !paused;
            event.currentTarget.textContent = paused ? "Reprendre" : "Pause";
            event.currentTarget.setAttribute("aria-pressed", String(paused));
            lastStep = p.millis();
        });
        document.getElementById("ctmc-reset").addEventListener("click", reset);
    };

    function reset() {
        current = 0;
        elapsed = 0;
        paused = false;
        jumps = [{ time: 0, state: 0 }];
        scheduleJump();
        lastStep = p.millis();
        const pauseButton = document.getElementById("ctmc-pause");
        pauseButton.textContent = "Pause";
        pauseButton.setAttribute("aria-pressed", "false");
    }

    p.draw = () => {
        p.background("#ffffff");
        const now = p.millis();
        if (!lastStep) lastStep = now;
        const dt = Math.min((now - lastStep) / 1000, 0.1);
        lastStep = now;

        if (!paused) {
            let remaining = dt * speed;
            while (remaining >= waitLeft) {
                elapsed += waitLeft;
                remaining -= waitLeft;
                jump();
            }
            elapsed += remaining;
            waitLeft -= remaining;
        }

        p.fill("#77766f");
        p.noStroke();
        p.textSize(12);
        p.textAlign(p.LEFT, p.CENTER);
        p.text("t = " + elapsed.toFixed(2) + " s   ·   " + (paused ? "en pause" : "attente : " + waitLeft.toFixed(2) + " s"), 22, 24);

        const points = [
            { x: p.width * 0.33, y: 195 },
            { x: p.width * 0.66, y: 195 },
            { x: p.width * 0.5, y: 72 }
        ];
        // Chaque paire de courbes montre les deux directions possibles.
        drawEdge(points[0], points[1], rates[0][1], "v(B,A)", -34);
        drawEdge(points[1], points[0], rates[1][0], "v(A,B)", -34);
        drawEdge(points[1], points[2], rates[1][2], "v(C,B)", -30);
        drawEdge(points[2], points[1], rates[2][1], "v(B,C)", -30);
        drawEdge(points[2], points[0], rates[2][0], "v(A,C)", -30);
        drawEdge(points[0], points[2], rates[0][2], "v(C,A)", -30);

        points.forEach((point, i) => {
            p.stroke(i === current ? colors[i] : "#e8e6df");
            p.strokeWeight(i === current ? 4 : 2);
            p.fill("#ffffff");
            p.circle(point.x, point.y, 62);
            p.noStroke();
            p.fill(i === current ? colors[i] : "#252521");
            p.textAlign(p.CENTER, p.CENTER);
            p.textSize(21);
            p.text(names[i], point.x, point.y);
        });

        drawTrajectory();
    };

    function drawTrajectory() {
        const left = 54;
        const right = p.width - 22;
        const top = 306;
        const bottom = 426;
        const startTime = Math.max(0, elapsed - graphWindow);
        const endTime = startTime + graphWindow;
        const xAt = (time) => left + ((time - startTime) / graphWindow) * (right - left);
        const yAt = [top + 18, (top + bottom) / 2, bottom - 18];

        p.noStroke();
        p.fill("#252521");
        p.textAlign(p.LEFT, p.CENTER);
        p.textSize(12);
        p.text("Sauts au cours du temps", 22, 286);

        for (let state = 0; state < names.length; state++) {
            p.stroke("#e8e6df");
            p.strokeWeight(1);
            p.line(left, yAt[state], right, yAt[state]);
            p.noStroke();
            p.fill("#77766f");
            p.textAlign(p.RIGHT, p.CENTER);
            p.text(names[state], left - 12, yAt[state]);
        }

        p.stroke("#a6a49b");
        p.line(left, bottom + 12, right, bottom + 12);
        p.noStroke();
        p.fill("#77766f");
        p.textAlign(p.LEFT, p.TOP);
        p.text(startTime.toFixed(1) + " s", left, bottom + 16);
        p.textAlign(p.RIGHT, p.TOP);
        p.text(endTime.toFixed(1) + " s", right, bottom + 16);

        let visibleState = jumps[0].state;
        for (const jumpEvent of jumps) {
            if (jumpEvent.time <= startTime) visibleState = jumpEvent.state;
            else break;
        }
        let previousX = left;
        let previousY = yAt[visibleState];
        p.strokeWeight(3);
        for (const jumpEvent of jumps) {
            if (jumpEvent.time <= startTime || jumpEvent.time > elapsed) continue;
            const jumpX = xAt(jumpEvent.time);
            const nextY = yAt[jumpEvent.state];
            p.stroke(colors[visibleState]);
            p.line(previousX, previousY, jumpX, previousY);
            p.stroke("#252521");
            p.line(jumpX, previousY, jumpX, nextY);
            visibleState = jumpEvent.state;
            previousX = jumpX;
            previousY = nextY;
        }
        const cursorX = Math.min(right, xAt(elapsed));
        p.stroke(colors[current]);
        p.line(previousX, previousY, cursorX, previousY);
        p.noStroke();
        p.fill(colors[current]);
        p.circle(cursorX, previousY, 8);
    }

    function drawEdge(from, to, rate, label, bend) {
        const dx = to.x - from.x;
        const dy = to.y - from.y;
        const length = Math.hypot(dx, dy);
        const ux = dx / length;
        const uy = dy / length;
        const sx = from.x + ux * 34;
        const sy = from.y + uy * 34;
        const ex = to.x - ux * 37;
        const ey = to.y - uy * 37;
        const cx = (sx + ex) / 2 - uy * bend;
        const cy = (sy + ey) / 2 + ux * bend;

        p.noFill();
        p.stroke("#a6a49b");
        p.strokeWeight(1.5);
        p.bezier(sx, sy, cx, cy, cx, cy, ex, ey);
        const t = 0.93;
        const ax = p.bezierPoint(sx, cx, cx, ex, t);
        const ay = p.bezierPoint(sy, cy, cy, ey, t);
        const angle = Math.atan2(p.bezierTangent(sy, cy, cy, ey, t), p.bezierTangent(sx, cx, cx, ex, t));
        p.push();
        p.translate(ax, ay);
        p.rotate(angle);
        p.noStroke();
        p.fill("#a6a49b");
        p.triangle(0, 0, -9, -4, -9, 4);
        p.pop();

        const lx = p.bezierPoint(sx, cx, cx, ex, 0.5);
        const ly = p.bezierPoint(sy, cy, cy, ey, 0.5);
        p.noStroke();
        p.fill("#77766f");
        p.textAlign(p.CENTER, p.CENTER);
        p.textSize(10);
        p.text(label + "=" + rate.toFixed(1), lx, ly);
    }

    p.windowResized = () => {
        const host = document.getElementById("ctmc-sketch");
        p.resizeCanvas(Math.max(320, host.clientWidth), 480);
    };
}, "ctmc-sketch");
