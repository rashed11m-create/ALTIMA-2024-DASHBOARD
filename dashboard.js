/* ==========================================
   TOYOTA LAND CRUISER GX 1998
   ANALOG INSTRUMENT CLUSTER
========================================== */
const SVG = "http://www.w3.org/2000/svg";
function createSVG(parent, tag, attributes = {}, text = "") {
    const element = document.createElementNS(SVG, tag);
    Object.entries(attributes).forEach(([key, value]) => {
        element.setAttribute(key, value);
    });
    if (text !== "") element.textContent = text;
    parent.appendChild(element);
    return element;
}
function polar(cx, cy, radius, angle) {
    const radians = (angle - 90) * Math.PI / 180;
    return {
        x: cx + radius * Math.cos(radians),
        y: cy + radius * Math.sin(radians)
    };
}
/* ==========================================
   MAIN DIAL GENERATOR
========================================== */
function createMainDial(config) {
    const {
        id, cx, cy, radius,
        max, step, labelStep, unit
    } = config;
    const group = document.getElementById(id);
    createSVG(group, "circle", {
        cx, cy, r: radius,
        class: "dial"
    });
    createSVG(group, "circle", {
        cx, cy, r: radius - 12,
        fill: "none",
        stroke: "#222824",
        "stroke-width": 1
    });
    const count = Math.round(max / step);
    for (let i = 0; i <= count; i++) {
        const value = i * step;
        const angle = -135 + (270 * value / max);
        const major = Math.abs(value / labelStep - Math.round(value / labelStep)) < 0.001;
        const outer = polar(cx, cy, radius - 5, angle);
        const inner = polar(
            cx, cy,
            radius - (major ? 17 : 10),
            angle
        );
        createSVG(group, "line", {
            x1: outer.x,
            y1: outer.y,
            x2: inner.x,
            y2: inner.y,
            class: major ? "tick" : "tick minor"
        });
        if (major) {
            const p = polar(cx, cy, radius - 31, angle);
            createSVG(group, "text", {
                x: p.x,
                y: p.y,
                class: "dialnum"
            }, String(value));
        }
    }
    createSVG(group, "text", {
        x: cx,
        y: cy + 49,
        class: "unit"
    }, unit);
    createSVG(group, "line", {
        id: id + "Needle",
        x1: cx,
        y1: cy + 7,
        x2: cx,
        y2: cy - radius + 35,
        class: "needle"
    });
    createSVG(group, "circle", {
        cx, cy, r: 7,
        class: "hub"
    });
}
/* ==========================================
   SPEEDOMETER
   0 - 200 KM/H
========================================== */
createMainDial({
    id: "speed",
    cx: 290,
    cy: 166,
    radius: 132,
    max: 200,
    step: 5,
    labelStep: 10,
    unit: "km/h"
});
/* ==========================================
   TACHOMETER
   0 - 7000 RPM
========================================== */
createMainDial({
    id: "tach",
    cx: 610,
    cy: 166,
    radius: 132,
    max: 7,
    step: 0.2,
    labelStep: 1,
    unit: "x1000 r/min"
});
/* ==========================================
   SMALL GAUGES
========================================== */
function createSmallGauge(config) {
    const {
        parent,
        id,
        cx,
        cy,
        radius,
        title,
        leftLabel,
        rightLabel
    } = config;
    const group = document.getElementById(parent);
    createSVG(group, "circle", {
        cx, cy, r: radius,
        class: "dial"
    });
    createSVG(group, "circle", {
        cx, cy, r: radius - 5,
        fill: "none",
        stroke: "#222824",
        "stroke-width": 1
    });
    for (let i = 0; i <= 8; i++) {
        const angle = -130 + i * 32.5;
        const p1 = polar(cx, cy, radius - 4, angle);
        const p2 = polar(cx, cy, radius - 11, angle);
        createSVG(group, "line", {
            x1: p1.x,
            y1: p1.y,
            x2: p2.x,
            y2: p2.y,
            class: "tick minor"
        });
    }
    createSVG(group, "text", {
        x: cx - radius + 12,
        y: cy + 3,
        class: "small-label"
    }, leftLabel);
    createSVG(group, "text", {
        x: cx + radius - 12,
        y: cy + 3,
        class: "small-label"
    }, rightLabel);
    createSVG(group, "text", {
        x: cx,
        y: cy + radius - 9,
        class: "small-label"
    }, title);
    createSVG(group, "line", {
        id,
        x1: cx,
        y1: cy + 3,
        x2: cx,
        y2: cy - radius + 17,
        class: "needle"
    });
    createSVG(group, "circle", {
        cx, cy, r: 4,
        class: "hub"
    });
}
/* LEFT SIDE */
createSmallGauge({
    parent: "leftSmall",
    id: "voltNeedle",
    cx: 83,
    cy: 116,
    radius: 42,
    title: "VOLT",
    leftLabel: "8",
    rightLabel: "18"
});
createSmallGauge({
    parent: "leftSmall",
    id: "fuelNeedle",
    cx: 83,
    cy: 244,
    radius: 42,
    title: "FUEL",
    leftLabel: "E",
    rightLabel: "F"
});
/* RIGHT SIDE */
createSmallGauge({
    parent: "rightSmall",
    id: "oilNeedle",
    cx: 817,
    cy: 116,
    radius: 42,
    title: "OIL",
    leftLabel: "L",
    rightLabel: "H"
});
createSmallGauge({
    parent: "rightSmall",
    id: "tempNeedle",
    cx: 817,
    cy: 244,
    radius: 42,
    title: "TEMP",
    leftLabel: "C",
    rightLabel: "H"
});
/* ==========================================
   NEEDLE MOVEMENT
========================================== */
function moveNeedle(id, cx, cy, radius, value, max) {
    const percentage = Math.max(0, Math.min(1, value / max));
    const angle = -135 + percentage * 270;
    const end = polar(cx, cy, radius - 35, angle);
    const needle = document.getElementById(id);
    if (!needle) return;
    needle.setAttribute("x2", end.x);
    needle.setAttribute("y2", end.y);
}
/* ==========================================
   UPDATE ALL GAUGES
========================================== */
window.renderDashboardGauges = function(state) {
    moveNeedle(
        "speedNeedle",
        290, 166, 132,
        state.speed, 200
    );
    moveNeedle(
        "tachNeedle",
        610, 166, 132,
        state.rpm, 7000
    );
    moveNeedle(
        "voltNeedle",
        83, 116, 42,
        state.on ? 13.8 : 0, 18
    );
    moveNeedle(
        "fuelNeedle",
        83, 244, 42,
        state.fuel, 100
    );
    moveNeedle(
        "oilNeedle",
        817, 116, 42,
        state.on ? 55 : 0, 100
    );
    moveNeedle(
        "tempNeedle",
        817, 244, 42,
        state.temp, 100
    );
};
console.log("Land Cruiser GX 1998 dashboard loaded.");
