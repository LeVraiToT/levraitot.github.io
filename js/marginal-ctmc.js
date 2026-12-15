// Deux CTMC conditionnelles (cibles B/C) et la CTMC dont les taux sont marginalisés.
new p5((p) => {
    const colorBTarget = "#708ca7";
    const colorCTarget = "#c76b4b";
    const colorMarginal = "#668d79";
    const stateNames = ["A", "B", "C"];

    p.setup = () => {
        const host = document.getElementById("marginal-ctmc-sketch");
        const width = Math.max(320, host.clientWidth);
        p.pixelDensity(Math.min(3, Math.max(2, p.displayDensity())));
        p.createCanvas(width, width < 640 ? 660 : 330).parent(host);
    };

    p.draw = () => {
        const compact = p.width < 640;
        p.background("#ffffff");
        drawPanel(0, "Conditionnée", "cible X₁ = B", colorBTarget, compact, "B");
        drawPanel(1, "Conditionnée", "cible X₁ = C", colorCTarget, compact, "C");
        drawMarginalPanel(2, compact);
        p.noLoop();
    };

    function geometry(index, compact) {
        if (compact) return { x: 12, y: 8 + index * 218, width: p.width - 24 };
        const gap = 8;
        const width = (p.width - 20 - 2 * gap) / 3;
        return { x: 10 + index * (width + gap), y: 8, width };
    }

    function pointsFor(panel, compact) {
        const aY = compact ? panel.y + 120 : panel.y + 150;
        const sideY = compact ? panel.y + 73 : panel.y + 103;
        return [
            { x: panel.x + panel.width * 0.22, y: aY },
            { x: panel.x + panel.width * 0.76, y: sideY },
            { x: panel.x + panel.width * 0.76, y: compact ? panel.y + 166 : panel.y + 197 }
        ];
    }

    function drawPanel(index, title, subtitle, color, compact, target) {
        const panel = geometry(index, compact);
        const height = compact ? 208 : 310;
        drawFrame(panel, height);
        drawTitle(title, subtitle, panel);
        const points = pointsFor(panel, compact);
        const targetIndex = target === "B" ? 1 : 2;

        if (target === "B") {
            drawEdge(points[0], points[1], color, "1/(1-t)", -8); // A → B
            drawEdge(points[2], points[1], color, "1/(1-t)", -12); // C → B
        } else {
            drawEdge(points[0], points[2], color, "1/(1-t)", 8);  // A → C
            drawEdge(points[1], points[2], color, "1/(1-t)", -12); // B → C
        }
        points.forEach((point, i) => drawNode(point, stateNames[i], i === targetIndex, color));
    }

    function drawMarginalPanel(index, compact) {
        const panel = geometry(index, compact);
        drawFrame(panel, compact ? 208 : 310);
        drawTitle("Marginale", "moyenne par la postérieure", panel);
        const points = pointsFor(panel, compact);
        drawEdge(points[0], points[1], colorMarginal, { numerator: "μ(B|A)", denominator: "1-t" }, -8); // A → B
        drawEdge(points[0], points[2], colorMarginal, { numerator: "μ(C|A)", denominator: "1-t" }, 8);  // A → C
        drawEdge(points[1], points[2], colorMarginal, { numerator: "μ(C|B)", denominator: "1-t" }, -12); // B → C
        drawEdge(points[2], points[1], colorMarginal, { numerator: "μ(B|C)", denominator: "1-t" }, -12);  // C → B
        points.forEach((point, i) => drawNode(point, stateNames[i], false, colorMarginal));
    }

    function drawFrame(panel, height) {
        p.noFill();
        p.stroke("#e8e6df");
        p.strokeWeight(1);
        p.rect(panel.x + 2, panel.y + 2, panel.width - 4, height, 7);
    }

    function drawTitle(title, subtitle, panel) {
        p.noStroke();
        p.fill("#252521");
        p.textAlign(p.CENTER, p.CENTER);
        p.textSize(11);
        p.text(title, panel.x + panel.width / 2, panel.y + 15);
        p.fill("#77766f");
        p.textSize(9);
        p.text(subtitle, panel.x + panel.width / 2, panel.y + 31);
    }

    function drawNode(point, label, isTarget, color) {
        p.stroke(isTarget ? color : "#252521");
        p.strokeWeight(isTarget ? 3 : 1.5);
        p.fill(isTarget ? color : "#ffffff");
        p.circle(point.x, point.y, 34);
        p.noStroke();
        p.fill(isTarget ? "#ffffff" : (isTarget ? color : "#252521"));
        p.textAlign(p.CENTER, p.CENTER);
        p.textSize(13);
        p.text(label, point.x, point.y);
    }

    function drawEdge(from, to, color, label, bend) {
        const dx = to.x - from.x;
        const dy = to.y - from.y;
        const length = Math.hypot(dx, dy);
        const ux = dx / length;
        const uy = dy / length;
        const x1 = from.x + ux * 19;
        const y1 = from.y + uy * 19;
        const x2 = to.x - ux * 19;
        const y2 = to.y - uy * 19;
        const cx = (x1 + x2) / 2 - uy * bend;
        const cy = (y1 + y2) / 2 + ux * bend;

        p.noFill();
        p.stroke(color);
        p.strokeWeight(1.8);
        p.bezier(x1, y1, cx, cy, cx, cy, x2, y2);
        const t = 0.92;
        const ax = p.bezierPoint(x1, cx, cx, x2, t);
        const ay = p.bezierPoint(y1, cy, cy, y2, t);
        const angle = Math.atan2(p.bezierTangent(y1, cy, cy, y2, t), p.bezierTangent(x1, cx, cx, x2, t));
        p.push();
        p.translate(ax, ay);
        p.rotate(angle);
        p.noStroke();
        p.fill(color);
        p.triangle(0, 0, -8, -4, -8, 4);
        p.pop();

        const horizontal = Math.abs(dx) >= Math.abs(dy);
        const labelX = horizontal ? cx : cx + (dy > 0 ? 20 : -20);
        const labelY = horizontal ? cy + (bend > 0 ? 15 : -15) : cy;
        if (typeof label === "object") {
            drawFractionLabel(labelX, labelY, label, color);
        } else {
            p.noStroke();
            p.fill(color);
            p.textAlign(p.CENTER, p.CENTER);
            p.textSize(12);
            p.text(label, labelX, labelY);
        }
    }

    function drawFractionLabel(x, y, fraction, color) {
        p.noStroke();
        p.fill(color);
        p.textAlign(p.CENTER, p.CENTER);
        p.textSize(10);
        p.text(fraction.numerator, x, y - 7);
        p.stroke(color);
        p.strokeWeight(1);
        p.line(x - 15, y, x + 15, y);
        p.noStroke();
        p.text(fraction.denominator, x, y + 7);
    }

    p.windowResized = () => {
        const host = document.getElementById("marginal-ctmc-sketch");
        const width = Math.max(320, host.clientWidth);
        p.resizeCanvas(width, width < 640 ? 660 : 330);
        p.redraw();
    };
}, "marginal-ctmc-sketch");
