/**
 * ellipse.ts — Ellipse interaction page logic
 * Handles keyboard controls, DOM updates, eye toggle, and save.
 * Constraints: size 20–400px, ellipticity 0.3–3, rotation 0–360°.
 */
import { loadData, saveData, saveEye, saveTest } from "./storage.js";
const SIZE_MIN = 2;
const SIZE_MAX = 400;
const ELLIP_MIN = 1;
const ELLIP_MAX = 3;
const ROTATION_MIN = 0;
const ROTATION_MAX = 180;
const SIZE_STEP = 1;
const ELLIP_STEP = 0.05;
const ROTATION_STEP = 2.5;
/** Get initial state from storage or defaults */
function getInitialState() {
    return {
        size: 40,
        ellipticity: 1,
        rotation: 135,
    };
}
/**
 * Clamp value between min and max.
 */
function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
}
/**
 * Compute CSS width and height in px from size and ellipticity.
 * Ellipticity = ratio of horizontal to vertical; we use size as the "major" dimension.
 * width = size, height = size / ellipticity (clamped to SIZE_MIN..SIZE_MAX).
 */
function toDimensions(size, ellipticity) {
    const w = clamp(size, SIZE_MIN, SIZE_MAX);
    const h = clamp(size / ellipticity, SIZE_MIN, SIZE_MAX);
    return { w, h };
}
/**
 * Update the DOM ellipse element with current state.
 */
function renderEllipse(el, state) {
    if (!el)
        return;
    const { w, h } = toDimensions(state.size, state.ellipticity);
    el.style.width = `${w}px`;
    el.style.height = `${h}px`;
    el.style.transform = `rotate(${state.rotation}deg)`;
}
/**
 * Show a brief toast message (e.g. "Parameters saved for left eye!").
 */
function showToast(message, type = "success") {
    const existing = document.getElementById("toast");
    if (existing)
        existing.remove();
    const toast = document.createElement("div");
    toast.id = "toast";
    toast.className = `toast toast--${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}
/**
 * Update the "current parameters" display and optional key pills.
 */
function updateParamsDisplay(state, eye, activeKey) {
    const sizeEl = document.getElementById("param-size");
    const ellipticityEl = document.getElementById("param-ellipticity");
    const rotationEl = document.getElementById("param-rotation");
    const eyeEl = document.getElementById("param-eye");
    if (sizeEl)
        sizeEl.textContent = String(state.size);
    if (ellipticityEl)
        ellipticityEl.textContent = state.ellipticity.toFixed(2);
    if (rotationEl)
        rotationEl.textContent = `${state.rotation}°`;
    if (eyeEl)
        eyeEl.textContent = eye === "left" ? "Left" : "Right";
    ["+", "-", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].forEach((key) => {
        const pill = document.querySelector(`[data-key="${key}"]`);
        if (pill) {
            const isActive = activeKey === key ||
                (key === "+" && (activeKey === "=" || activeKey === "+")) ||
                (key === "-" && (activeKey === "-" || activeKey === "_"));
            pill.classList.toggle("kbd--active", !!isActive);
        }
    });
}
/**
 * Initialize the ellipse page: bind keyboard, eye toggle, save, and layout button.
 */
export function initEllipsePage() {
    const ellipseEl = document.getElementById("ellipse");
    const state = Object.assign({}, getInitialState());
    let currentEye = loadData().eye;
    let activeKey = null;
    // Restore saved eye and optionally last params from storage (optional enhancement: could restore last)
    const data = loadData();
    currentEye = data.eye;
    // Initial render
    renderEllipse(ellipseEl, state);
    updateParamsDisplay(state, currentEye, null);
    // Keyboard handler (per dev_documentation table)
    function handleKeyDown(e) {
        // Ignore when typing in an input
        if (e.target.tagName === "INPUT" ||
            e.target.tagName === "TEXTAREA") {
            return;
        }
        activeKey = e.key;
        setTimeout(() => {
            activeKey = null;
            updateParamsDisplay(state, currentEye, null);
        }, 200);
        switch (e.key) {
            case "+":
            case "=":
                state.size = clamp(state.size + SIZE_STEP, SIZE_MIN, SIZE_MAX);
                break;
            case "-":
            case "_":
                state.size = clamp(state.size - SIZE_STEP, SIZE_MIN, SIZE_MAX);
                break;
            case "ArrowUp":
                state.ellipticity = clamp(state.ellipticity + ELLIP_STEP, ELLIP_MIN, ELLIP_MAX);
                break;
            case "ArrowDown":
                state.ellipticity = clamp(state.ellipticity - ELLIP_STEP, ELLIP_MIN, ELLIP_MAX);
                break;
            case "ArrowLeft":
                state.rotation = (state.rotation - ROTATION_STEP + ROTATION_MAX) % (ROTATION_MAX + 1);
                if (state.rotation < 0)
                    state.rotation += ROTATION_MAX + 1;
                break;
            case "ArrowRight":
                state.rotation = (state.rotation + ROTATION_STEP) % (ROTATION_MAX + 1);
                break;
            default:
                return;
        }
        e.preventDefault();
        renderEllipse(ellipseEl, state);
        updateParamsDisplay(state, currentEye, activeKey);
    }
    document.addEventListener("keydown", handleKeyDown);
    // Eye toggle
    const leftEyeBtn = document.getElementById("eye-left");
    const rightEyeBtn = document.getElementById("eye-right");
    function updateEyeButtons() {
        leftEyeBtn === null || leftEyeBtn === void 0 ? void 0 : leftEyeBtn.classList.toggle("eye-toggle__option--selected", currentEye === "left");
        rightEyeBtn === null || rightEyeBtn === void 0 ? void 0 : rightEyeBtn.classList.toggle("eye-toggle__option--selected", currentEye === "right");
    }
    updateEyeButtons();
    leftEyeBtn === null || leftEyeBtn === void 0 ? void 0 : leftEyeBtn.addEventListener("click", () => {
        currentEye = "left";
        saveEye("left");
        updateEyeButtons();
        updateParamsDisplay(state, currentEye, activeKey);
    });
    rightEyeBtn === null || rightEyeBtn === void 0 ? void 0 : rightEyeBtn.addEventListener("click", () => {
        currentEye = "right";
        saveEye("right");
        updateEyeButtons();
        updateParamsDisplay(state, currentEye, activeKey);
    });
    // Save current settings
    const saveBtn = document.getElementById("btn-save");
    saveBtn === null || saveBtn === void 0 ? void 0 : saveBtn.addEventListener("click", () => {
        const test = {
            size: state.size,
            ellipticity: state.ellipticity,
            rotation: state.rotation,
            eye: currentEye,
            timestamp: Date.now(),
        };
        const data = loadData();
        data.eye = currentEye;
        saveData(data);
        saveTest(test);
        showToast(`Parameters saved for ${currentEye} eye!`, "success");
    });
    // Layout toggle: 2 modes only — outline (transparent + black border) or filled (plain black)
    const layoutBtn = document.getElementById("btn-layout");
    const canvasWrap = document.getElementById("ellipse-canvas-wrap");
    let layoutMode = "outline";
    layoutBtn === null || layoutBtn === void 0 ? void 0 : layoutBtn.addEventListener("click", () => {
        if (!canvasWrap)
            return;
        layoutMode = layoutMode === "outline" ? "filled" : "outline";
        canvasWrap.classList.toggle("ellipse-canvas--filled", layoutMode === "filled");
    });
}
// Run when script loads (ellipse.html)
initEllipsePage();
