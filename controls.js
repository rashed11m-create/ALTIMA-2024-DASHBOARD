/* =====================================
   LAND CRUISER GX 1998
   SIMULATION CONTROL SYSTEM
===================================== */
const vehicle = {
    on: false,
    started: false,
    speed: 0,
    rpm: 0,
    fuel: 75,
    temp: 55,
    lamps: new Set()
};
const get = id => document.getElementById(id);
/* UPDATE DISPLAY */
function updateDashboard() {
    renderDashboardGauges(vehicle);
    get("speedValue").textContent =
        vehicle.speed + " km/h";
    get("rpmValue").textContent =
        vehicle.rpm + " rpm";
    get("fuelValue").textContent =
        vehicle.fuel + "%";
    get("tempValue").textContent =
        vehicle.temp < 35 ? "COLD" :
        vehicle.temp < 75 ? "NORMAL" :
        vehicle.temp < 90 ? "HOT" : "OVERHEAT";
    get("ignitionState").textContent =
        vehicle.on ? "IGNITION ON" : "IGNITION OFF";
    get("ignition").textContent =
        vehicle.on ? "IGNITION ON" : "IGNITION OFF";
    get("ignition").classList.toggle("on", vehicle.on);
    document.querySelectorAll(".lamp").forEach(lamp => {
        const active =
            vehicle.lamps.has(lamp.id) ||
            (vehicle.on && !vehicle.started &&
            ["oil", "battery"].includes(lamp.id));
        lamp.classList.toggle("active", active);
    });
    document.querySelectorAll("[data-lamp]").forEach(button => {
        button.classList.toggle(
            "on",
            vehicle.lamps.has(button.dataset.lamp)
        );
    });
}
/* IGNITION */
get("ignition").addEventListener("click", () => {
    vehicle.on = !vehicle.on;
    vehicle.started = false;
    if (vehicle.on) {
        vehicle.rpm = 0;
        setTimeout(() => {
            if (vehicle.on) {
                vehicle.started = true;
                vehicle.rpm = 800;
                updateDashboard();
            }
        }, 1200);
    } else {
        vehicle.rpm = 0;
    }
    updateDashboard();
});
/* SLIDERS */
const sliders = {
    speedInput: "speed",
    rpmInput: "rpm",
    fuelInput: "fuel",
    tempInput: "temp"
};
Object.entries(sliders).forEach(([element, property]) => {
    get(element).addEventListener("input", event => {
        vehicle[property] = Number(event.target.value);
        updateDashboard();
    });
});
/* WARNING LIGHTS */
document.querySelectorAll("[data-lamp]").forEach(button => {
    button.addEventListener("click", () => {
        const lamp = button.dataset.lamp;
        if (vehicle.lamps.has(lamp)) {
            vehicle.lamps.delete(lamp);
        } else {
            vehicle.lamps.add(lamp);
        }
        updateDashboard();
    });
});
/* WARNING LIGHT TEST */
get("lampTest").addEventListener("click", () => {
    const lights = [
        "brake",
        "oil",
        "battery",
        "highbeam"
    ];
    lights.forEach(light => vehicle.lamps.add(light));
    updateDashboard();
    setTimeout(() => {
        lights.forEach(light => vehicle.lamps.delete(light));
        updateDashboard();
    }, 2500);
});
/* RESET */
get("reset").addEventListener("click", () => {
    vehicle.speed = 0;
    vehicle.rpm = vehicle.on ? 800 : 0;
    vehicle.fuel = 75;
    vehicle.temp = 55;
    vehicle.lamps.clear();
    get("speedInput").value = 0;
    get("rpmInput").value = vehicle.rpm;
    get("fuelInput").value = 75;
    get("tempInput").value = 55;
    updateDashboard();
});
/* INITIALIZE */
updateDashboard();
console.log("GX 1998 simulator controls initialized.");
