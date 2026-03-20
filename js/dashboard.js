/**
 * dashboard.ts — Dashboard / Saved Parameters page
 * Displays stats, superimposed ellipses per eye, and simple parameter distribution charts.
 */
import { loadData, clearAllData } from "./storage.js";
const CANVAS_SIZE = 400;
const CENTER = CANVAS_SIZE / 2;
/**
 * Convert ellipse params to SVG ellipse attributes (rx, ry, rotation).
 * Same geometry as ellipse.ts: size = major axis, height = size/ellipticity.
 */
function testToSvgParams(t) {
    const size = Math.min(400, Math.max(20, t.size));
    const ellipticity = Math.min(3, Math.max(0.3, t.ellipticity));
    const rx = size;
    const ry = size / ellipticity;
    return {
        rx: Math.min(rx, CENTER - 2),
        ry: Math.min(ry, CENTER - 2),
        rotation: t.rotation % 360,
    };
}
/**
 * Render a single ellipse into an SVG container (for superimposed view).
 */
function renderEllipseInSvg(svg, test, index, total, colorBase) {
    const { rx, ry, rotation } = testToSvgParams(test);
    const hue = total > 0 ? (colorBase + (index * 360) / total) % 360 : 0;
    const color = `hsl(${hue}, 65%, 50%)`;
    const el = document.createElementNS("http://www.w3.org/2000/svg", "ellipse");
    el.setAttribute("cx", String(CENTER));
    el.setAttribute("cy", String(CENTER));
    el.setAttribute("rx", String(rx));
    el.setAttribute("ry", String(ry));
    el.setAttribute("fill", "none");
    el.setAttribute("stroke", color);
    el.setAttribute("stroke-width", "2");
    el.setAttribute("opacity", "0.6");
    el.setAttribute("transform", `rotate(${rotation} ${CENTER} ${CENTER})`);
    svg.appendChild(el);
}
function mean(arr) {
    if (arr.length === 0)
        return 0;
    return arr.reduce((a, b) => a + b, 0) / arr.length;
}
function std(arr) {
    if (arr.length <= 1)
        return 0;
    const m = mean(arr);
    const variance = arr.reduce((acc, v) => acc + Math.pow((v - m), 2), 0) / arr.length;
    return Math.sqrt(variance);
}
/** Hue from blue (240) to red (0) by index in [0, total-1] */
function indexToHue(globalIndex, total) {
    if (total <= 1)
        return 240;
    return 240 * (1 - globalIndex / (total - 1));
}
/**
 * Draw compare chart: x-axis = Left eye | Right eye, y-axis = value.
 * Markers colored by save ID (blue first → red last), opacity 0.8.
 * Horizontal line = mean per eye; label with std.
 */
function drawCompareChart(container, leftData, rightData, yAxisLabel, yMax, totalSaves) {
    const width = 360;
    const height = 260;
    const padding = { top: 20, right: 32, bottom: 44, left: 44 };
    const plotWidth = width - padding.left - padding.right;
    const plotHeight = height - padding.top - padding.bottom;
    const yMin = 0;
    let svg = container.querySelector("svg");
    if (!svg) {
        svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("width", "100%");
        svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
        svg.setAttribute("class", "chart-svg");
        container.appendChild(svg);
    }
    svg.innerHTML = "";
    const allValues = [...leftData.map((d) => d.value), ...rightData.map((d) => d.value)];
    if (allValues.length === 0) {
        const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
        text.setAttribute("x", String(width / 2));
        text.setAttribute("y", String(height / 2));
        text.setAttribute("text-anchor", "middle");
        text.setAttribute("fill", "#717182");
        text.textContent = "No data";
        svg.appendChild(text);
        return;
    }
    const yScale = (v) => padding.top + plotHeight - ((v - yMin) / (yMax - yMin)) * plotHeight;
    const leftCenterX = padding.left + plotWidth * 0.25;
    const rightCenterX = padding.left + plotWidth * 0.75;
    const jitter = Math.min(12, (plotWidth * 0.4) / 2);
    // Y-axis line
    const yAxis = document.createElementNS("http://www.w3.org/2000/svg", "line");
    yAxis.setAttribute("x1", String(padding.left));
    yAxis.setAttribute("y1", String(padding.top));
    yAxis.setAttribute("x2", String(padding.left));
    yAxis.setAttribute("y2", String(padding.top + plotHeight));
    yAxis.setAttribute("stroke", "var(--border)");
    yAxis.setAttribute("stroke-width", "1");
    svg.appendChild(yAxis);
    // Y-axis ticks and label
    const yTicks = 4;
    for (let i = 0; i <= yTicks; i++) {
        const v = yMin + (i / yTicks) * (yMax - yMin);
        const y = yScale(v);
        const tick = document.createElementNS("http://www.w3.org/2000/svg", "line");
        tick.setAttribute("x1", String(padding.left));
        tick.setAttribute("y1", String(y));
        tick.setAttribute("x2", String(padding.left - 6));
        tick.setAttribute("y2", String(y));
        tick.setAttribute("stroke", "var(--foreground)");
        tick.setAttribute("stroke-width", "1");
        svg.appendChild(tick);
        const label = document.createElementNS("http://www.w3.org/2000/svg", "text");
        label.setAttribute("x", String(padding.left - 8));
        label.setAttribute("y", String(y + 4));
        label.setAttribute("text-anchor", "end");
        label.setAttribute("font-size", "11");
        label.setAttribute("fill", "var(--muted-foreground)");
        label.textContent = String(v.toFixed(1));
        svg.appendChild(label);
    }
    const yLabel = document.createElementNS("http://www.w3.org/2000/svg", "text");
    yLabel.setAttribute("x", String(padding.left - 22));
    yLabel.setAttribute("y", String(padding.top + plotHeight / 2));
    yLabel.setAttribute("text-anchor", "middle");
    yLabel.setAttribute("transform", `rotate(-90 ${padding.left - 22} ${padding.top + plotHeight / 2})`);
    yLabel.setAttribute("font-size", "11");
    yLabel.setAttribute("fill", "var(--muted-foreground)");
    yLabel.textContent = yAxisLabel;
    svg.appendChild(yLabel);
    // X-axis labels: Left eye, Right eye
    const leftLabel = document.createElementNS("http://www.w3.org/2000/svg", "text");
    leftLabel.setAttribute("x", String(leftCenterX));
    leftLabel.setAttribute("y", String(height - 12));
    leftLabel.setAttribute("text-anchor", "middle");
    leftLabel.setAttribute("font-size", "12");
    //leftLabel.setAttribute("fill", "var(--foreground)");
    leftLabel.setAttribute("fill", "var(--muted-foreground)");
    leftLabel.textContent = "Left eye";
    svg.appendChild(leftLabel);
    const rightLabel = document.createElementNS("http://www.w3.org/2000/svg", "text");
    rightLabel.setAttribute("x", String(rightCenterX));
    rightLabel.setAttribute("y", String(height - 12));
    rightLabel.setAttribute("text-anchor", "middle");
    rightLabel.setAttribute("font-size", "12");
    rightLabel.setAttribute("fill", "var(--muted-foreground)");
    rightLabel.textContent = "Right eye";
    svg.appendChild(rightLabel);
    // Left points + mean + std
    const leftValues = leftData.map((d) => d.value);
    const leftMean = mean(leftValues);
    const leftStd = std(leftValues);
    leftData.forEach((d, i) => {
        const x = leftCenterX + ((i % 7) - 3) * (jitter / 3);
        const y = yScale(d.value);
        const hue = indexToHue(d.globalIndex, totalSaves);
        const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        circle.setAttribute("cx", String(x));
        circle.setAttribute("cy", String(y));
        circle.setAttribute("r", "6");
        circle.setAttribute("fill", `hsl(${hue}, 75%, 50%)`);
        circle.setAttribute("opacity", "0.4");
        svg.appendChild(circle);
    });
    if (leftValues.length > 0) {
        const meanY = yScale(leftMean);
        const meanLine = document.createElementNS("http://www.w3.org/2000/svg", "line");
        meanLine.setAttribute("x1", String(padding.left));
        meanLine.setAttribute("y1", String(meanY));
        meanLine.setAttribute("x2", String(leftCenterX + jitter));
        meanLine.setAttribute("y2", String(meanY));
        meanLine.setAttribute("stroke", "#030213");
        meanLine.setAttribute("stroke-width", "2");
        meanLine.setAttribute("stroke-dasharray", "4 2");
        svg.appendChild(meanLine);
        const stdText = document.createElementNS("http://www.w3.org/2000/svg", "text");
        stdText.setAttribute("x", String(leftCenterX));
        stdText.setAttribute("y", String(meanY - 12));
        stdText.setAttribute("text-anchor", "middle");
        stdText.setAttribute("font-size", "10");
        stdText.setAttribute("fill", "var(--muted-foreground)");
        stdText.textContent = `mean = ${leftMean.toFixed(1)} / std = ${leftStd.toFixed(1)}`;
        svg.appendChild(stdText);
    }
    // Right points + mean + std
    const rightValues = rightData.map((d) => d.value);
    const rightMean = mean(rightValues);
    const rightStd = std(rightValues);
    rightData.forEach((d, i) => {
        const x = rightCenterX + ((i % 7) - 3) * (jitter / 3);
        const y = yScale(d.value);
        const hue = indexToHue(d.globalIndex, totalSaves);
        const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        circle.setAttribute("cx", String(x));
        circle.setAttribute("cy", String(y));
        circle.setAttribute("r", "6");
        circle.setAttribute("fill", `hsl(${hue}, 75%, 50%)`);
        circle.setAttribute("opacity", "0.4");
        svg.appendChild(circle);
    });
    if (rightValues.length > 0) {
        const meanY = yScale(rightMean);
        const meanLine = document.createElementNS("http://www.w3.org/2000/svg", "line");
        meanLine.setAttribute("x1", String(rightCenterX - jitter));
        meanLine.setAttribute("y1", String(meanY));
        meanLine.setAttribute("x2", String(padding.left + plotWidth));
        meanLine.setAttribute("y2", String(meanY));
        meanLine.setAttribute("stroke", "#030213");
        meanLine.setAttribute("stroke-width", "2");
        meanLine.setAttribute("stroke-dasharray", "4 2");
        svg.appendChild(meanLine);
        const stdText = document.createElementNS("http://www.w3.org/2000/svg", "text");
        stdText.setAttribute("x", String(rightCenterX));
        stdText.setAttribute("y", String(meanY - 12));
        stdText.setAttribute("text-anchor", "middle");
        stdText.setAttribute("font-size", "10");
        stdText.setAttribute("fill", "var(--muted-foreground)");
        stdText.textContent = `mean = ${rightMean.toFixed(1)} / std = ${rightStd.toFixed(1)}`;
        svg.appendChild(stdText);
    }
}
/**
 * Initialize dashboard: load data, render stats, superimposed SVGs, and charts.
 */
export function initDashboardPage() {
    const data = loadData();
    const tests = data.tests;
    const emptyEl = document.getElementById("dashboard-empty");
    const statsEl = document.getElementById("dashboard-stats");
    const superimposedEl = document.getElementById("dashboard-superimposed");
    const chartsSection = document.getElementById("dashboard-charts");
    if (tests.length === 0) {
        if (emptyEl)
            emptyEl.style.display = "block";
        if (statsEl)
            statsEl.style.display = "none";
        if (superimposedEl)
            superimposedEl.style.display = "none";
        if (chartsSection)
            chartsSection.style.display = "none";
        const clearBtn = document.getElementById("btn-clear-all");
        if (clearBtn)
            clearBtn.style.display = "none";
        return;
    }
    if (emptyEl)
        emptyEl.style.display = "none";
    if (statsEl)
        statsEl.style.display = "";
    if (superimposedEl)
        superimposedEl.style.display = "";
    if (chartsSection)
        chartsSection.style.display = "";
    const leftList = tests.filter((t) => t.eye === "left");
    const rightList = tests.filter((t) => t.eye === "right");
    const withoutEye = tests.filter((t) => t.eye == null);
    const leftDisplay = leftList.length ? leftList : withoutEye.filter((_, i) => i % 2 === 0);
    const rightDisplay = rightList.length ? rightList : withoutEye.filter((_, i) => i % 2 === 1);
    const totalEl = document.getElementById("stat-total");
    const leftEl = document.getElementById("stat-left");
    const rightEl = document.getElementById("stat-right");
    if (totalEl)
        totalEl.textContent = String(tests.length);
    if (leftEl)
        leftEl.textContent = String(leftDisplay.length);
    if (rightEl)
        rightEl.textContent = String(rightDisplay.length);
    const leftSvg = document.getElementById("superimposed-left");
    const rightSvg = document.getElementById("superimposed-right");
    if (leftSvg && leftSvg instanceof SVGSVGElement) {
        leftSvg.innerHTML = "";
        if (leftDisplay.length === 0) {
            const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
            text.setAttribute("x", String(CENTER));
            text.setAttribute("y", String(CENTER));
            text.setAttribute("text-anchor", "middle");
            text.setAttribute("fill", "#717182");
            text.setAttribute("font-size", "14");
            text.textContent = "No saved data for left eye";
            leftSvg.appendChild(text);
        }
        else {
            leftDisplay.forEach((t, i) => renderEllipseInSvg(leftSvg, t, i, leftDisplay.length, 180));
        }
    }
    if (rightSvg && rightSvg instanceof SVGSVGElement) {
        rightSvg.innerHTML = "";
        if (rightDisplay.length === 0) {
            const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
            text.setAttribute("x", String(CENTER));
            text.setAttribute("y", String(CENTER));
            text.setAttribute("text-anchor", "middle");
            text.setAttribute("fill", "#717182");
            text.setAttribute("font-size", "14");
            text.textContent = "No saved data for right eye";
            rightSvg.appendChild(text);
        }
        else {
            rightDisplay.forEach((t, i) => renderEllipseInSvg(rightSvg, t, i, rightDisplay.length, 280));
        }
    }
    const leftDataEllip = tests
        .map((t, i) => (t.eye === "left" ? { value: t.ellipticity, globalIndex: i } : null))
        .filter((x) => x != null);
    const rightDataEllip = tests
        .map((t, i) => (t.eye === "right" ? { value: t.ellipticity, globalIndex: i } : null))
        .filter((x) => x != null);
    const leftDataRot = tests
        .map((t, i) => (t.eye === "left" ? { value: t.rotation, globalIndex: i } : null))
        .filter((x) => x != null);
    const rightDataRot = tests
        .map((t, i) => (t.eye === "right" ? { value: t.rotation, globalIndex: i } : null))
        .filter((x) => x != null);
    const allEllip = [...leftDataEllip.map((d) => d.value), ...rightDataEllip.map((d) => d.value)];
    const allRot = [...leftDataRot.map((d) => d.value), ...rightDataRot.map((d) => d.value)];
    const maxEllip = allEllip.length ? Math.max(...allEllip, 1) : 1;
    const maxRot = allRot.length ? Math.max(...allRot, 360) : 360;
    const chartEllip = document.getElementById("chart-ellipticity");
    const chartRotation = document.getElementById("chart-rotation");
    if (chartEllip) {
        drawCompareChart(chartEllip, leftDataEllip, rightDataEllip, "", 
        //"Ellipticity",
        maxEllip, tests.length);
    }
    if (chartRotation) {
        drawCompareChart(chartRotation, leftDataRot, rightDataRot, "", 
        // "Rotation (°)",
        maxRot, tests.length);
    }
    const clearBtn = document.getElementById("btn-clear-all");
    clearBtn === null || clearBtn === void 0 ? void 0 : clearBtn.addEventListener("click", () => {
        if (confirm("Clear all saved data? This cannot be undone.")) {
            clearAllData();
            window.location.reload();
        }
    });
}
initDashboardPage();
