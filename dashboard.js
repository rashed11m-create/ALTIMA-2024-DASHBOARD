/* TOYOTA LAND CRUISER GX 1998
   FZJ80 - 1FZ-FE PETROL
   GCC - LEFT HAND DRIVE - MANUAL
*/

const SVG_NS = "http://www.w3.org/2000/svg";

function svgElement(tag, attrs = {}) {
    const el = document.createElementNS(SVG_NS, tag);

    Object.entries(attrs).forEach(([key, value]) => {
        el.setAttribute(key, value);
    });

    return el;
}

function polar(cx, cy, radius, angle) {
    const rad = (angle - 90) * Math.PI / 180;

    return {
        x: cx + radius * Math.cos(rad),
        y: cy + radius * Math.sin(rad)
    };
}

function addText(group, text, x, y, size, className = "") {
    const el = svgElement("text", {
        x,
        y,
        "text-anchor": "middle",
        "dominant-baseline": "middle",
        class: className,
        "font-size": size
    });

    el.textContent = text;
    group.appendChild(el);

    return el;
}

function createDial({
    groupId,
    cx,
    cy,
    radius,
    max,
    step,
    labelStep,
    unit,
    needleId,
    small = false
}) {
    const group = document.getElementById(groupId);

    if (!group) return;

    group.innerHTML = "";

    group.appendChild(svgElement("circle", {
        cx,
        cy,
        r: radius,
        class: "dial"
    }));

    const count = Math.round(max / step);

    for (let i = 0; i <= count; i++) {
        const value = i * step;
        const angle = -135 + (value / max) * 270;

        const major = Math.abs(value / labelStep -
            Math.round(value / labelStep)) < 0.001;

        const outer = polar(cx, cy, radius - 9, angle);
        const inner = polar(
            cx,
            cy,
            radius - (major ? 23 : 16),
            angle
        );

        group.appendChild(svgElement("line", {
            x1: inner.x,
            y1: inner.y,
            x2: outer.x,
            y2: outer.y,
            class: major ? "tick" : "minor"
        }));

        if (major) {
            const p = polar(cx, cy, radius - 38, angle);

            addText(
                group,
                Math.round(value),
                p.x,
                p.y,
                small ? 10 : 17,
                "dialnum"
            );
        }
    }

    addText(
        group,
        unit,
        cx,
        cy + radius * 0.48,
        small ? 9 : 13,
        "unit"
    );

    const needle = svgElement("line", {
        id: needleId,
        x1: cx,
        y1: cy,
        x2: cx,
        y2: cy - (small ? radius * 0.65 : radius * 0.70),
        class: "needle"
    });

    group.appendChild(needle);

    group.appendChild(svgElement("circle", {
        cx,
        cy,
        r: small ? 5 : 9,
        class: "hub"
    }));
}

function moveNeedle(id, value, max) {
    const needle = document.getElementById(id);

    if (!needle) return;

    const group = needle.parentElement;

    const circle = group.querySelector(".dial");

    if (!circle) return;

    const cx = Number(circle.getAttribute("cx"));
    const cy = Number(circle.getAttribute("cy"));
    const radius = Number(circle.getAttribute("r"));

    const angle = -135 + (value / max) * 270;

    const length = radius * 0.70;

    const point = polar(cx, cy, length, angle);

    needle.setAttribute("x2", point.x);
    needle.setAttribute("y2", point.y);
}

function buildDashboard() {

    createDial({
        groupId: "speed",
        cx: 300,
        cy: 230,
        radius: 145,
        max: 200,
        step: 10,
        labelStep: 20,
        unit: "km/h",
        needleId: "speedNeedle"
    });

    createDial({
        groupId: "tach",
        cx: 650,
        cy: 230,
        radius: 145,
        max: 7,
        step: 0.2,
        labelStep: 1,
        unit: "x1000 RPM",
        needleId: "tachNeedle"
    });

    createDial({
        groupId: "leftSmall",
        cx: 160,
        cy: 460,
        radius: 55,
        max: 18,
        step: 2,
        labelStep: 6,
        unit: "VOLT",
        needleId: "voltNeedle",
        small: true
    });

    createDial({
        groupId: "rightSmall",
        cx: 790,
        cy: 460,
        radius: 55,
        max: 120,
        step: 10,
        labelStep: 20,
        unit: "FUEL",
        needleId: "fuelNeedle",
        small: true
    });
}

window.renderDashboardGauges = function(state) {

    if (!state) return;

    moveNeedle("speedNeedle", state.speed || 0, 200);

    moveNeedle(
        "tachNeedle",
        (state.rpm || 0) / 1000,
        7
    );

    moveNeedle("fuelNeedle", state.fuel || 0, 120);

    moveNeedle("voltNeedle", 14, 18);
};

document.addEventListener("DOMContentLoaded", buildDashboard);
