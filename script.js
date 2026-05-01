/* =========================================
   BLUE WATER - SISTEMA EMPRESARIAL PREMIUM
   LOGIN + RUTAS + BOTELLAS + SELLOS + TAPAS + PERSONAL
========================================= */

/* =========================
   CREDENCIALES
========================= */
const SYSTEM_USER = "BlueWaterA";
const SYSTEM_PASS = "BlueWaterAlexO_";
const SECURITY_CODE = "336522Alex";

/* =========================
   STORAGE
========================= */
const DB = {
    routes: "bluewater_routes",
    bottles: "bluewater_bottles",
    seals: "bluewater_seals",
    caps: "bluewater_caps",
    staff: "bluewater_staff"
};

let currentRoute = "";
let currentStaff = "";
let mainChart = null;

/* =========================
   INIT
========================= */
document.addEventListener("DOMContentLoaded", () => {
    initializeStorage();
    loadCurrentDate();
    updateDashboard();
});

/* =========================
   STORAGE INIT
========================= */
function initializeStorage() {
    Object.values(DB).forEach(key => {
        if (!localStorage.getItem(key)) {
            localStorage.setItem(key, JSON.stringify([]));
        }
    });
}

/* =========================
   LOGIN
========================= */
function loginSystem() {
    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value.trim();

    if (username === SYSTEM_USER && password === SYSTEM_PASS) {
        document.getElementById("loginSection").style.display = "none";
        document.getElementById("mainSystem").style.display = "flex";
        document.getElementById("loginError").innerText = "";
        updateDashboard();
    } else {
        document.getElementById("loginError").innerText =
            "Usuario o contraseña incorrectos.";
    }
}

function logoutSystem() {
    document.getElementById("mainSystem").style.display = "none";
    document.getElementById("loginSection").style.display = "flex";

    document.getElementById("username").value = "";
    document.getElementById("password").value = "";
}

/* =========================
   DATE
========================= */
function loadCurrentDate() {
    const now = new Date();

    document.getElementById("currentDate").innerText =
        now.toLocaleDateString("es-EC", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric"
        });
}

/* =========================
   SECTION CONTROL
========================= */
function showSection(sectionId) {
    document.querySelectorAll(".content-section").forEach(section => {
        section.classList.remove("active");
    });

    document.getElementById(sectionId).classList.add("active");

    const titles = {
        dashboard: "Panel Principal",
        routes: "Control de Rutas",
        bottles: "Control de Botellas",
        seals: "Control de Sellos",
        caps: "Control de Tapas",
        staff: "Control de Personal"
    };

    document.getElementById("sectionTitle").innerText =
        titles[sectionId] || "Panel Principal";
}

/* =========================
   HELPERS
========================= */
function getRecords(key) {
    return JSON.parse(localStorage.getItem(key)) || [];
}

function saveRecord(key, record) {
    const data = getRecords(key);

    data.push(record);

    localStorage.setItem(key, JSON.stringify(data));
}

function requestSecurityCode() {
    const code = prompt("Ingrese código de seguridad:");

    return code === SECURITY_CODE;
}

/* =========================
   RUTAS
========================= */
function showRoute(routeName) {
    currentRoute = routeName;

    const routeTitles = {
        ruta38: "Ruta 38",
        rutaPuente: "Ruta Puente de la A",
        vergeles: "Vergeles",
        pancho: "Pancho"
    };

    document.getElementById("routeTitle").innerText =
        routeTitles[routeName];

    renderRouteRecords();
}

function calculateRouteTotal() {
    const empty =
        Number(document.getElementById("pomasEmpty").value) || 0;

    const full =
        Number(document.getElementById("pomasFull").value) || 0;

    const total = full - empty;

    document.getElementById("routeTotal").value = total;
}

function saveRouteRecord() {
    if (!currentRoute) {
        alert("Seleccione una ruta.");
        return;
    }

    const record = {
        route: currentRoute,
        date: document.getElementById("routeDate").value,
        time: document.getElementById("routeTime").value,
        loaded: Number(document.getElementById("pomasLoaded").value),
        sold: Number(document.getElementById("pomasSold").value),
        empty: Number(document.getElementById("pomasEmpty").value),
        full: Number(document.getElementById("pomasFull").value),
        total: Number(document.getElementById("routeTotal").value)
    };

    saveRecord(DB.routes, record);

    renderRouteRecords();

    updateDashboard();
}

function renderRouteRecords() {
    const records = getRecords(DB.routes).filter(
        item => item.route === currentRoute
    );

    let html = `
        <table>
            <tr>
                <th>Fecha</th>
                <th>Hora</th>
                <th>Embarcadas</th>
                <th>Vendidas</th>
                <th>Vacías</th>
                <th>Llenas</th>
                <th>Total</th>
                <th>PDF</th>
                <th>Editar</th>
                <th>Eliminar</th>
            </tr>
    `;

    records.forEach((record, index) => {
        html += `
            <tr>
                <td>${record.date}</td>
                <td>${record.time}</td>
                <td>${record.loaded}</td>
                <td>${record.sold}</td>
                <td>${record.empty}</td>
                <td>${record.full}</td>
                <td>${record.total}</td>
                <td>
                    <button class="pdf-btn" onclick="generateSinglePDF('Ruta', ${index})">
                        PDF
                    </button>
                </td>
                <td>
                    <button class="edit-btn" onclick="editRouteRecord(${index})">
                        Editar
                    </button>
                </td>
                <td>
                    <button class="delete-btn" onclick="deleteRouteRecord(${index})">
                        Eliminar
                    </button>
                </td>
            </tr>
        `;
    });

    html += "</table>";

    document.getElementById("routeRecords").innerHTML = html;
}

function deleteRouteRecord(index) {
    if (!requestSecurityCode()) {
        alert("Código incorrecto.");
        return;
    }

    let records = getRecords(DB.routes);

    const filteredIndexes = records
        .map((item, i) => ({ item, i }))
        .filter(obj => obj.item.route === currentRoute);

    records.splice(filteredIndexes[index].i, 1);

    localStorage.setItem(DB.routes, JSON.stringify(records));

    renderRouteRecords();

    updateDashboard();
}

/* =========================
   BOTELLAS
========================= */
function showBottleSection(sectionId) {
    document.getElementById("bottlePurchase").style.display =
        sectionId === "bottlePurchase" ? "block" : "none";

    document.getElementById("bottleUsage").style.display =
        sectionId === "bottleUsage" ? "block" : "none";
}

function saveBottlePurchase() {
    const record = {
        type: "Compra",
        date: document.getElementById("bottlePurchaseDate").value,
        supplier: document.getElementById("bottleSupplier").value,
        address: document.getElementById("bottleAddress").value,
        responsible:
            document.getElementById("bottleResponsible").value,
        quantity: Number(
            document.getElementById("bottleQuantity").value
        ),
        total: Number(
            document.getElementById("bottleTotal").value
        ),
        payment:
            document.getElementById("bottlePaymentMethod").value,
        paymentDays:
            document.getElementById("bottlePaymentDays").value
    };

    saveRecord(DB.bottles, record);

    renderBottleRecords();

    updateDashboard();
}

function saveBottleUsage() {
    const record = {
        type: "Utilización",
        date: document.getElementById("bottleUsageDate").value,
        quantity: Number(
            document.getElementById("bottleUsedQuantity").value
        ),
        responsible:
            document.getElementById(
                "bottleUsageResponsible"
            ).value
    };

    saveRecord(DB.bottles, record);

    renderBottleRecords();

    updateDashboard();
}

function renderBottleRecords() {
    renderGenericRecords("bottleRecords", DB.bottles);
}

/* =========================
   SELLOS
========================= */
function showSealSection(sectionId) {
    document.getElementById("sealPurchase").style.display =
        sectionId === "sealPurchase" ? "block" : "none";

    document.getElementById("sealUsage").style.display =
        sectionId === "sealUsage" ? "block" : "none";
}

function saveSealPurchase() {
    const record = {
        type: "Compra",
        date: document.getElementById("sealPurchaseDate").value,
        supplier: document.getElementById("sealSupplier").value,
        address: document.getElementById("sealAddress").value,
        responsible:
            document.getElementById("sealResponsible").value,
        quantity: Number(
            document.getElementById("sealQuantity").value
        ),
        total: Number(document.getElementById("sealTotal").value),
        payment:
            document.getElementById("sealPaymentMethod").value,
        paymentDays:
            document.getElementById("sealPaymentDays").value
    };

    saveRecord(DB.seals, record);

    renderSealRecords();

    updateDashboard();
}

function saveSealUsage() {
    const record = {
        type: "Utilización",
        date: document.getElementById("sealUsageDate").value,
        quantity: Number(
            document.getElementById("sealUsedQuantity").value
        ),
        responsible:
            document.getElementById("sealUsageResponsible").value
    };

    saveRecord(DB.seals, record);

    renderSealRecords();

    updateDashboard();
}

function renderSealRecords() {
    renderGenericRecords("sealRecords", DB.seals);
}

/* =========================
   TAPAS
========================= */
function showCapSection(sectionId) {
    document.getElementById("capPurchase").style.display =
        sectionId === "capPurchase" ? "block" : "none";

    document.getElementById("capUsage").style.display =
        sectionId === "capUsage" ? "block" : "none";
}

function saveCapPurchase() {
    const record = {
        type: "Compra",
        date: document.getElementById("capPurchaseDate").value,
        supplier: document.getElementById("capSupplier").value,
        address: document.getElementById("capAddress").value,
        responsible:
            document.getElementById("capResponsible").value,
        quantity: Number(
            document.getElementById("capQuantity").value
        ),
        total: Number(document.getElementById("capTotal").value),
        payment:
            document.getElementById("capPaymentMethod").value,
        paymentDays:
            document.getElementById("capPaymentDays").value
    };

    saveRecord(DB.caps, record);

    renderCapRecords();

    updateDashboard();
}

function saveCapUsage() {
    const record = {
        type: "Utilización",
        date: document.getElementById("capUsageDate").value,
        quantity: Number(
            document.getElementById("capUsedQuantity").value
        ),
        responsible:
            document.getElementById("capUsageResponsible").value
    };

    saveRecord(DB.caps, record);

    renderCapRecords();

    updateDashboard();
}

function renderCapRecords() {
    renderGenericRecords("capRecords", DB.caps);
}

/* =========================
   PERSONAL
========================= */
function selectStaff(name) {
    currentStaff = name;

    document.getElementById(
        "staffTitle"
    ).innerText = `Control de ${name}`;

    renderStaffRecords();
}

function calculateStaffTotal() {
    const salary =
        Number(document.getElementById("staffSalary").value) || 0;

    const loan =
        Number(document.getElementById("staffLoan").value) || 0;

    const percentage =
        Number(
            document.getElementById("staffPercentage").value
        ) || 0;

    const total =
        salary - loan - salary * (percentage / 100);

    document.getElementById("staffTotal").value = total;
}

function saveStaffRecord() {
    if (!currentStaff) {
        alert("Seleccione personal.");
        return;
    }

    const record = {
        name: currentStaff,
        date: document.getElementById("staffDate").value,
        days: Number(document.getElementById("staffDays").value),
        salary: Number(
            document.getElementById("staffSalary").value
        ),
        loan: Number(document.getElementById("staffLoan").value),
        percentage: Number(
            document.getElementById("staffPercentage").value
        ),
        total: Number(document.getElementById("staffTotal").value)
    };

    saveRecord(DB.staff, record);

    renderStaffRecords();

    updateDashboard();
}

function renderStaffRecords() {
    const records = getRecords(DB.staff).filter(
        item => item.name === currentStaff
    );

    renderSpecificTable("staffRecords", records);
}

/* =========================
   GENERIC TABLES
========================= */
function renderGenericRecords(containerId, dbKey) {
    const records = getRecords(dbKey);

    renderSpecificTable(containerId, records);
}

function renderSpecificTable(containerId, records) {
    if (!records.length) {
        document.getElementById(containerId).innerHTML =
            "<p>No hay registros.</p>";
        return;
    }

    let html = "<table><tr>";

    Object.keys(records[0]).forEach(key => {
        html += `<th>${key}</th>`;
    });

    html += "</tr>";

    records.forEach(record => {
        html += "<tr>";

        Object.values(record).forEach(value => {
            html += `<td>${value}</td>`;
        });

        html += "</tr>";
    });

    html += "</table>";

    document.getElementById(containerId).innerHTML = html;
}

/* =========================
   DASHBOARD
========================= */
function updateDashboard() {
    const routes = getRecords(DB.routes);
    const bottles = getRecords(DB.bottles);
    const seals = getRecords(DB.seals);
    const caps = getRecords(DB.caps);
    const staff = getRecords(DB.staff);

    document.getElementById("routesTotal").innerText =
        routes.length;

    document.getElementById("bottlesTotal").innerText =
        bottles.length;

    document.getElementById("sealsTotal").innerText =
        seals.length;

    document.getElementById("capsTotal").innerText =
        caps.length;

    document.getElementById("staffTotal").innerText =
        staff.length;

    updateChart(
        routes.length,
        bottles.length,
        seals.length,
        caps.length,
        staff.length
    );
}

/* =========================
   CHART
========================= */
function updateChart(routes, bottles, seals, caps, staff) {
    const ctx = document.getElementById("mainChart");

    if (!ctx) return;

    if (mainChart) {
        mainChart.destroy();
    }

    mainChart = new Chart(ctx, {
        type: "bar",
        data: {
            labels: [
                "Rutas",
                "Botellas",
                "Sellos",
                "Tapas",
                "Personal"
            ],
            datasets: [
                {
                    label: "Control General",
                    data: [
                        routes,
                        bottles,
                        seals,
                        caps,
                        staff
                    ]
                }
            ]
        }
    });
}

/* =========================
   PDF
========================= */
function generateGeneralPDF() {
    const { jsPDF } = window.jspdf;

    const doc = new jsPDF();

    let y = 20;

    doc.setFontSize(18);

    doc.text(
        "BLUE WATER - REPORTE GENERAL",
        20,
        y
    );

    y += 20;

    Object.keys(DB).forEach(section => {
        doc.setFontSize(14);

        doc.text(section.toUpperCase(), 20, y);

        y += 10;

        const records = getRecords(DB[section]);

        if (!records.length) {
            doc.text("Sin registros", 25, y);

            y += 8;
        } else {
            records.forEach(record => {
                const line = Object.values(record).join(" | ");

                doc.setFontSize(9);

                doc.text(line.substring(0, 180), 25, y);

                y += 7;

                if (y > 270) {
                    doc.addPage();
                    y = 20;
                }
            });
        }

        y += 10;
    });

    doc.save("BLUE_WATER_REPORTE_GENERAL.pdf");
}

function generateSinglePDF(type, index) {
    const { jsPDF } = window.jspdf;

    const doc = new jsPDF();

    doc.setFontSize(18);

    doc.text(`BLUE WATER - ${type}`, 20, 20);

    doc.save(`BLUE_WATER_${type}_${index}.pdf`);
}