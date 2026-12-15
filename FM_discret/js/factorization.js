// Quatre sous-figures : deux chaînes 1D, leur somme, puis le cas non factorisé.
new p5((p) => {
    const colorFirst = "#708ca7";
    const colorSecond = "#c76b4b";
    const colorDirect = "#668d79";
    const states = ["AA", "AB", "BA", "BB"];

    p.setup = () => {
        const host = document.getElementById("factorization-sketch");
        const width = Math.max(320, host.clientWidth);
        p.pixelDensity(Math.min(3, Math.max(2, p.displayDensity())));
        p.createCanvas(width, width < 640 ? 735 : 470).parent(host);
    };

    p.draw = () => {
        const compact = p.width < 640;
        p.background("#ffffff");
        drawTwoStatePanel(0, "Dimension 1", "première lettre", colorFirst, compact);
        drawTwoStatePanel(1, "Dimension 2", "deuxième lettre", colorSecond, compact);
        drawFactorizedPanel(2, compact);
        drawDirectPanel(3, compact);
        p.noLoop();
    };

    function panelGeometry(index, compact) {
        if (compact) return { x: 12, y: 8 + index * 180, width: p.width - 24 };
        const gap = 10;
        const width = (p.width - 30) / 2;
        return { x: 10 + (index % 2) * (width + gap), y: 8 + Math.floor(index / 2) * 225, width };
    }

    function drawTwoStatePanel(index, title, subtitle, color, compact) {
        const { x, y, width } = panelGeometry(index, compact);
        drawFrame(x, y, width, compact ? 164 : 218);
        drawTitle(title, subtitle, x, y, width);
        const centerY = compact ? y + 105 : y + 135;
        const a = { x: x + width * 0.25, y: centerY };
        const b = { x: x + width * 0.75, y: centerY };
        drawArrow(a, b, color, "1/(1-t)");
        drawLetter(a, "A", color);
        drawLetter(b, "B", color, true);
    }

    function drawFactorizedPanel(index, compact) {
        const { x, y, width } = panelGeometry(index, compact);
        drawFrame(x, y, width, compact ? 174 : 218);
        drawTitle("Somme factorisée", "taux sur les états complets", x, y, width);
        const points = fourStatePoints(x, y, width, compact);
        drawArrow(points[0], points[2], colorFirst, "1/(1-t)");
        drawArrow(points[1], points[3], colorFirst, "1/(1-t)");
        drawArrow(points[0], points[1], colorSecond, "1/(1-t)");
        drawArrow(points[2], points[3], colorSecond, "1/(1-t)");
        points.forEach((point, i) => drawState(point, states[i]));
    }

    function drawDirectPanel(index, compact) {
        const { x, y, width } = panelGeometry(index, compact);
        drawFrame(x, y, width, compact ? 174 : 218);
        drawTitle("Sans factorisation", "trois sauts directs vers BB", x, y, width);
        const points = fourStatePoints(x, y, width, compact);
        drawArrow(points[0], points[3], colorDirect, "1/(1-t)"); // AA → BB
        drawArrow(points[1], points[3], colorDirect, "1/(1-t)"); // AB → BB
        drawArrow(points[2], points[3], colorDirect, "1/(1-t)"); // BA → BB
        points.forEach((point, i) => drawState(point, states[i], i === 3));
    }

    function fourStatePoints(x, y, width, compact) {
        const left = x + width * 0.30;
        const right = x + width * 0.70;
        const top = compact ? y + 65 : y + 75;
        const bottom = compact ? y + 136 : y + 148;
        return [
            { x: left, y: top },
            { x: right, y: top },
            { x: left, y: bottom },
            { x: right, y: bottom }
        ];
    }

    function drawFrame(x, y, width, height) {
        p.noFill();
        p.stroke("#e8e6df");
        p.strokeWeight(1);
        p.rect(x + 2, y + 2, width - 4, height, 7);
    }

    function drawTitle(title, subtitle, x, y, width) {
        p.noStroke();
        p.fill("#252521");
        p.textAlign(p.CENTER, p.CENTER);
        p.textSize(12);
        p.text(title, x + width / 2, y + 15);
        p.fill("#77766f");
        p.textSize(9);
        p.text(subtitle, x + width / 2, y + 31);
    }

    function drawLetter(point, label, color, isTarget = false) {
        p.stroke(color);
        p.strokeWeight(isTarget ? 3 : 2);
        p.fill(isTarget ? color : "#ffffff");
        p.circle(point.x, point.y, 36);
        p.noStroke();
        p.fill(isTarget ? "#ffffff" : color);
        p.textAlign(p.CENTER, p.CENTER);
        p.textSize(15);
        p.text(label, point.x, point.y);
    }

    function drawState(point, label, isTarget = false) {
        p.stroke(isTarget ? colorDirect : "#252521");
        p.strokeWeight(isTarget ? 3 : 1.5);
        p.fill(isTarget ? colorDirect : "#ffffff");
        p.circle(point.x, point.y, 30);
        p.noStroke();
        p.fill(isTarget ? "#ffffff" : "#252521");
        p.textAlign(p.CENTER, p.CENTER);
        p.textSize(9);
        p.text(label, point.x, point.y);
    }

    function drawArrow(from, to, color, label) {
        const dx = to.x - from.x;
        const dy = to.y - from.y;
        const length = Math.hypot(dx, dy);
        const ux = dx / length;
        const uy = dy / length;
        const x1 = from.x + ux * 17;
        const y1 = from.y + uy * 17;
        const x2 = to.x - ux * 17;
        const y2 = to.y - uy * 17;
        const angle = Math.atan2(dy, dx);

        p.stroke(color);
        p.strokeWeight(2);
        p.line(x1, y1, x2, y2);
        p.push();
        p.translate(x2 - Math.cos(angle) * 2, y2 - Math.sin(angle) * 2);
        p.rotate(angle);
        p.noStroke();
        p.fill(color);
        p.triangle(5, 0, -8, -4, -8, 4);
        p.pop();

        p.noStroke();
        p.fill(color);
        p.textAlign(p.CENTER, p.CENTER);
        p.textSize(12);
        const horizontal = Math.abs(dx) >= Math.abs(dy);
        const labelX = (x1 + x2) / 2 + (horizontal ? 0 : 20);
        const labelY = (y1 + y2) / 2 + (horizontal ? -15 : 0);
        p.text(label, labelX, labelY);
    }

    p.windowResized = () => {
        const host = document.getElementById("factorization-sketch");
        const width = Math.max(320, host.clientWidth);
        p.resizeCanvas(width, width < 640 ? 735 : 470);
        p.redraw();
    };
}, "factorization-sketch");
