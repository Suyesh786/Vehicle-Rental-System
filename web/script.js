/* ============================================================
   DriveEase — Application Logic
   Agents: Frontend Engineer (5) + Integration Engineer (7)
   ============================================================ */

"use strict";

// ──────────────────────────────────────────────────────────────
// 1. Vehicle Catalog (shared with backend)
// ──────────────────────────────────────────────────────────────
const CATALOG = {
  car: [
    { name: "Maruti Swift",    rent: 1000, tag: "Economy" },
    { name: "Hyundai Creta",   rent: 1500, tag: "SUV" },
    { name: "Toyota Innova",   rent: 2000, tag: "MPV" },
    { name: "Toyota Fortuner", rent: 3000, tag: "Premium SUV" }
  ],
  bike: [
    { name: "Yamaha R15",      rent: 400, tag: "Sport" },
    { name: "KTM Duke 390",    rent: 600, tag: "Naked" },
    { name: "Apache RR 310",   rent: 500, tag: "Sport" },
    { name: "Bajaj Pulsar",    rent: 350, tag: "Commuter" }
  ],
  truck: [
    { name: "Tata Ace",        rent: 1800, tag: "Mini" },
    { name: "Mahindra Bolero", rent: 2200, tag: "Pickup" },
    { name: "Ashok Leyland",   rent: 3500, tag: "Heavy" },
    { name: "Eicher Pro",      rent: 4000, tag: "Heavy" }
  ]
};

// Service fee per type — mirrors backend formula
const SERVICE_FEE = { car: 200, bike: 0, truck: 500 };

// Vehicle image mapping (Unsplash URLs)
const VEHICLE_IMAGES = {
  "Maruti Swift": "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=600&q=80",
  "Hyundai Creta": "https://upload.wikimedia.org/wikipedia/commons/2/21/2024_Hyundai_Creta_1.5_MPi_SX%28O%29_%28India%29_front_view.png",
  "Toyota Innova": "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=600&q=80",
  "Toyota Fortuner": "https://cdn.motor1.com/images/mgl/02EE3/s1/toyota-fortuner-gr-sport-indonesia.webp",
  "Yamaha R15": "https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=600&q=80",
  "KTM Duke 390": "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8d/Ktm_duke_390.jpg/500px-Ktm_duke_390.jpg",
  "Apache RR 310": "https://images.unsplash.com/photo-1599819811279-d5ad9cccf838?auto=format&fit=crop&w=600&q=80",
  "Bajaj Pulsar": "https://cdn-s3.autocarindia.com/Bajaj/Pulsar-150/DSC_0803.JPG?w=640",
  "Tata Ace": "https://cmv360.s3.ap-southeast-1.amazonaws.com/Tata_Ace_HT_Plus_48b986f4f7.webp",
  "Mahindra Bolero": "https://images.timesdrive.in/photo/msid-151020799,thumbsize-453104/151020799.jpg",
  "Ashok Leyland": "https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?auto=format&fit=crop&w=600&q=80",
  "Eicher Pro": "https://truckcdn.cardekho.com/in/eicher/pro-2049/eicher-pro-2049-47454.jpg"
};

// ──────────────────────────────────────────────────────────────
// 2. Application State
// ──────────────────────────────────────────────────────────────
const state = {
  vehicleType:     "car",
  selectedVehicle: null,
  bookings:        [],          // Local mirror of backend bookings
  activeFilter:    "all"
};

// ──────────────────────────────────────────────────────────────
// 3. Element Cache
// ──────────────────────────────────────────────────────────────
const el = {
  // Navigation
  navItems:         () => document.querySelectorAll(".nav-item"),
  tabPanels:        () => document.querySelectorAll(".tab-panel"),
  navBooking:       document.getElementById("navBooking"),
  navHistory:       document.getElementById("navHistory"),
  navFleet:         document.getElementById("navFleet"),
  activeBadge:      document.getElementById("activeBadge"),
  sidebarActive:    document.getElementById("sidebarActiveCount"),
  sidebarTotal:     document.getElementById("sidebarTotalCount"),

  // Booking tab
  typeTiles:        () => document.querySelectorAll(".type-tile"),
  vehicleList:      document.getElementById("vehicleList"),
  rentInput:        document.getElementById("rentInput"),
  daysInput:        document.getElementById("daysInput"),
  daysHint:         document.getElementById("daysHint"),
  daysDown:         document.getElementById("daysDown"),
  daysUp:           document.getElementById("daysUp"),
  previewBtn:       document.getElementById("previewBtn"),
  confirmBtn:       document.getElementById("confirmBtn"),
  resultPanel:      document.getElementById("resultPanel"),

  // Price breakdown
  breakBase:        document.getElementById("breakBase"),
  breakFee:         document.getElementById("breakFee"),
  breakTotal:       document.getElementById("breakTotal"),
  feeRow:           document.getElementById("feeRow"),
  feeName:          document.getElementById("feeName"),

  // Selected info
  infoPlaceholder:  document.getElementById("infoPlaceholder"),
  infoDetails:      document.getElementById("infoDetails"),
  infoName:         document.getElementById("infoName"),
  infoRate:         document.getElementById("infoRate"),

  // History tab
  bookingsBody:     document.getElementById("bookingsBody"),
  emptyRow:         document.getElementById("emptyRow"),
  filterPills:      () => document.querySelectorAll(".filter-pill"),
  refreshBtn:       document.getElementById("refreshBookingsBtn"),

  // Fleet tab
  fleetGrid:        document.getElementById("fleetGrid"),

  // Toast
  toastContainer:   document.getElementById("toastContainer"),

  // Modal
  modalOverlay:     document.getElementById("modalOverlay"),
  modalBody:        document.getElementById("modalBody"),
  modalCloseBtn:    document.getElementById("modalCloseBtn"),
  modalHistoryBtn:  document.getElementById("modalHistoryBtn")
};

// ──────────────────────────────────────────────────────────────
// 4. Helpers
// ──────────────────────────────────────────────────────────────
const formatINR = (v) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency", currency: "INR", maximumFractionDigits: 0
  }).format(v);

function getDays() {
  return Math.max(1, Math.trunc(Number(el.daysInput.value) || 1));
}

function computeRent(vehicleType, rentPerDay, days) {
  const fee = SERVICE_FEE[vehicleType] ?? 0;
  return (rentPerDay * days) + fee;
}

// ──────────────────────────────────────────────────────────────
// 5. Tab Navigation
// ──────────────────────────────────────────────────────────────
function switchTab(tabId) {
  el.navItems().forEach(n => n.classList.remove("is-active"));
  el.tabPanels().forEach(p => p.classList.remove("is-active"));

  const navMap = { booking: el.navBooking, history: el.navHistory, fleet: el.navFleet };
  const panelMap = {
    booking: document.getElementById("tabBooking"),
    history: document.getElementById("tabHistory"),
    fleet:   document.getElementById("tabFleet")
  };

  if (navMap[tabId])   navMap[tabId].classList.add("is-active");
  if (panelMap[tabId]) {
    panelMap[tabId].classList.add("is-active");
    // Re-trigger animation
    void panelMap[tabId].offsetWidth;
  }

  if (tabId === "history") renderBookingsTable();
  if (tabId === "fleet")   renderFleetGrid();
}

// ──────────────────────────────────────────────────────────────
// 6. Vehicle Type Selection
// ──────────────────────────────────────────────────────────────
function selectType(type) {
  state.vehicleType     = type;
  state.selectedVehicle = null;

  el.typeTiles().forEach(t =>
    t.classList.toggle("is-active", t.dataset.type === type)
  );

  clearSelection();
  renderVehicleList();
  updatePriceBreakdown();
}

function clearSelection() {
  state.selectedVehicle = null;
  el.rentInput.value    = "";
  el.infoPlaceholder.classList.remove("hidden");
  el.infoDetails.classList.add("hidden");
  updatePriceBreakdown();
}

// ──────────────────────────────────────────────────────────────
// 7. Vehicle List (left panel)
// ──────────────────────────────────────────────────────────────
function renderVehicleList() {
  el.vehicleList.innerHTML = "";

  CATALOG[state.vehicleType].forEach((vehicle) => {
    const item = document.createElement("button");
    item.className = "vehicle-option";
    item.type = "button";
    item.setAttribute("role", "option");
    item.innerHTML = `
      <div>
        <div class="vo-name">${vehicle.name}</div>
        <div class="vo-rate">${formatINR(vehicle.rent)} / day</div>
      </div>
      <span class="vo-badge">${vehicle.tag}</span>
    `;

    item.addEventListener("click", () => selectVehicle(vehicle, item));
    el.vehicleList.appendChild(item);
  });
}

function selectVehicle(vehicle, itemEl) {
  state.selectedVehicle = vehicle;

  // Highlight selected item
  document.querySelectorAll(".vehicle-option").forEach(o =>
    o.classList.remove("is-selected")
  );
  itemEl.classList.add("is-selected");

  // Fill price panel
  el.rentInput.value = String(vehicle.rent);
  el.infoPlaceholder.classList.add("hidden");
  el.infoDetails.classList.remove("hidden");
  el.infoName.textContent = vehicle.name;
  el.infoRate.textContent  = `${formatINR(vehicle.rent)} / day`;

  updatePriceBreakdown();
  hideResult();
}

// ──────────────────────────────────────────────────────────────
// 8. Price Breakdown (live)
// ──────────────────────────────────────────────────────────────
function updatePriceBreakdown() {
  const v    = state.selectedVehicle;
  const days = getDays();

  if (!v) {
    el.breakBase.textContent  = "₹0";
    el.breakFee.textContent   = "₹0";
    el.breakTotal.textContent = "₹0";
    el.feeRow.style.display   = "none";
    return;
  }

  const base = v.rent * days;
  const fee  = SERVICE_FEE[state.vehicleType] ?? 0;
  const total = base + fee;

  el.breakBase.textContent  = formatINR(base);
  el.breakTotal.textContent = formatINR(total);

  if (fee > 0) {
    el.feeRow.style.display  = "flex";
    el.feeName.textContent   =
      state.vehicleType === "car"   ? "Car service fee" :
      state.vehicleType === "truck" ? "Truck service fee" : "Fee";
    el.breakFee.textContent  = `+ ${formatINR(fee)}`;
  } else {
    el.feeRow.style.display  = "none";
  }
}

// ──────────────────────────────────────────────────────────────
// 9. Days Stepper
// ──────────────────────────────────────────────────────────────
function setDays(delta) {
  const current = getDays();
  const newVal  = Math.max(1, current + delta);
  el.daysInput.value = String(newVal);
  updateDaysHint(newVal);
  updatePriceBreakdown();
}

function updateDaysHint(days) {
  el.daysHint.textContent = `${days} ${days === 1 ? "day" : "days"} selected`;
}

// ──────────────────────────────────────────────────────────────
// 10. Result Display
// ──────────────────────────────────────────────────────────────
function showResult(msg, isError = false) {
  el.resultPanel.textContent = msg;
  el.resultPanel.classList.toggle("is-error", isError);
  el.resultPanel.classList.add("is-visible");
}

function hideResult() {
  el.resultPanel.classList.remove("is-visible", "is-error");
}

// ──────────────────────────────────────────────────────────────
// 11. Preview (Calculate via bridge)
// ──────────────────────────────────────────────────────────────
async function handlePreview() {
  if (!state.selectedVehicle) {
    showResult("Please select a vehicle first.", true);
    return;
  }

  const rentPerDay = Number(el.rentInput.value);
  const days       = getDays();

  try {
    let total;
    if (typeof window.calculateRent === "function") {
      // ── Integration: call C++ backend via WebView bridge ──
      total = await window.calculateRent(state.vehicleType, rentPerDay, days);
    } else {
      // Fallback for browser preview
      total = computeRent(state.vehicleType, rentPerDay, days);
    }

    // Update breakdown with confirmed total
    el.breakTotal.textContent = formatINR(total);
    showResult(`Estimated total: ${formatINR(total)}`);
  } catch (err) {
    console.error("calculateRent bridge error:", err);
    showResult("Calculation failed. Please try again.", true);
  }
}

// ──────────────────────────────────────────────────────────────
// 12. Confirm Booking (bridge → C++ BookingManager)
// ──────────────────────────────────────────────────────────────
async function handleConfirm() {
  if (!state.selectedVehicle) {
    showResult("Please select a vehicle to book.", true);
    return;
  }

  const rentPerDay = Number(el.rentInput.value);
  const days       = getDays();

  let total;
  try {
    if (typeof window.calculateRent === "function") {
      total = await window.calculateRent(state.vehicleType, rentPerDay, days);
    } else {
      total = computeRent(state.vehicleType, rentPerDay, days);
    }
  } catch {
    total = computeRent(state.vehicleType, rentPerDay, days);
  }

  try {
    let bookingId;

    if (typeof window.confirmBooking === "function") {
      // ── Integration: persist booking in C++ BookingManager ──
      bookingId = await window.confirmBooking(
        state.vehicleType,
        state.selectedVehicle.name,
        rentPerDay,
        days,
        total
      );
    } else {
      // Fallback in-memory booking
      bookingId = Date.now();
    }

    // Mirror to local state
    const booking = {
      id:          bookingId,
      vehicleType: state.vehicleType,
      vehicleName: state.selectedVehicle.name,
      rentPerDay,
      days,
      totalRent:   total,
      status:      "active"
    };
    state.bookings.push(booking);

    updateSidebarStats();
    openSuccessModal(booking);
    showToast(`Booking #${bookingId} confirmed for ${state.selectedVehicle.name}`, "success");

  } catch (err) {
    console.error("confirmBooking bridge error:", err);
    showResult("Booking failed. Please try again.", true);
  }
}

// ──────────────────────────────────────────────────────────────
// 13. Cancel Booking (bridge → C++ BookingManager)
// ──────────────────────────────────────────────────────────────
async function cancelBooking(bookingId) {
  try {
    let success = true;

    if (typeof window.cancelBooking === "function") {
      // ── Integration: cancel via C++ backend ──
      success = await window.cancelBooking(bookingId);
    } else {
      // Fallback: local cancel
      const b = state.bookings.find(x => x.id === bookingId);
      if (b && b.status === "active") b.status = "cancelled";
    }

    if (success) {
      const b = state.bookings.find(x => x.id === bookingId);
      if (b) b.status = "cancelled";

      updateSidebarStats();
      renderBookingsTable();
      showToast(`Booking #${bookingId} cancelled`, "error");
    }
  } catch (err) {
    console.error("cancelBooking bridge error:", err);
    showToast("Failed to cancel booking.", "error");
  }
}

// ──────────────────────────────────────────────────────────────
// 14. Refresh bookings from backend
// ──────────────────────────────────────────────────────────────
async function refreshBookingsFromBackend() {
  if (typeof window.getBookings !== "function") return;

  try {
    const jsonStr = await window.getBookings();
    state.bookings = JSON.parse(jsonStr);
    updateSidebarStats();
    renderBookingsTable();
  } catch (err) {
    console.error("getBookings bridge error:", err);
  }
}

// ──────────────────────────────────────────────────────────────
// 15. Bookings Table Render
// ──────────────────────────────────────────────────────────────
function renderBookingsTable() {
  const filter   = state.activeFilter;
  const filtered = filter === "all"
    ? state.bookings
    : state.bookings.filter(b => b.status === filter);

  el.bookingsBody.innerHTML = "";

  if (filtered.length === 0) {
    el.bookingsBody.innerHTML = `
      <tr>
        <td colspan="7">
          <div class="empty-state">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" opacity="0.3">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14 2 14 8 20 8"/>
            </svg>
            <p>${filter === "all" ? "No bookings yet. Create your first booking!" : `No ${filter} bookings.`}</p>
          </div>
        </td>
      </tr>`;
    return;
  }

  [...filtered].reverse().forEach((b) => {
    const tr = document.createElement("tr");
    const typeLabel = b.vehicleType.charAt(0).toUpperCase() + b.vehicleType.slice(1);

    tr.innerHTML = `
      <td><strong style="color:var(--text-1)">#${b.id}</strong></td>
      <td>
        <div style="font-weight:600;color:var(--text-1)">${b.vehicleName}</div>
        <div style="font-size:0.75rem;color:var(--text-3)">${typeLabel}</div>
      </td>
      <td>${formatINR(b.rentPerDay)}</td>
      <td>${b.days} ${b.days === 1 ? "day" : "days"}</td>
      <td><strong style="color:var(--blue-light)">${formatINR(b.totalRent)}</strong></td>
      <td><span class="status-chip status-${b.status}">${b.status}</span></td>
      <td>
        ${b.status === "active"
          ? `<button class="btn btn-danger btn-sm" data-cancel="${b.id}" type="button">Cancel</button>`
          : `<span style="color:var(--text-3);font-size:0.78rem">—</span>`}
      </td>
    `;
    el.bookingsBody.appendChild(tr);
  });

  // Wire cancel buttons
  el.bookingsBody.querySelectorAll("[data-cancel]").forEach(btn => {
    btn.addEventListener("click", () => cancelBooking(Number(btn.dataset.cancel)));
  });
}

// ──────────────────────────────────────────────────────────────
// 16. Fleet Grid Render
// ──────────────────────────────────────────────────────────────
function renderFleetGrid() {
  el.fleetGrid.innerHTML = "";

  const typeColors = {
    car:   { bg: "rgba(79,131,255,0.12)", text: "#7eaaff" },
    bike:  { bg: "rgba(138,99,255,0.12)", text: "#b48aff" },
    truck: { bg: "rgba(251,191,36,0.12)", text: "#fbbf24" }
  };

  Object.entries(CATALOG).forEach(([type, vehicles]) => {
    const colors = typeColors[type];

    vehicles.forEach((v) => {
      const card = document.createElement("div");
      card.className = "fleet-card";

      // Sanitize the vehicle name to ensure reliable mapping
      const sanitizedName = v.name ? v.name.trim() : "";
      
      // Lookup mapped image or use fallback if undefined
      const imageUrl = VEHICLE_IMAGES[sanitizedName] || "https://source.unsplash.com/600x400/?vehicle";

      // Render image element with an onerror handler for broken URLs
      const imgHtml = `<img class="fleet-img" src="${imageUrl}" alt="${v.name}" onerror="this.onerror=null; this.src='https://source.unsplash.com/600x400/?vehicle';" /><div class="fleet-img-gradient"></div>`;

      card.innerHTML = `
        <div class="fleet-img-wrap">${imgHtml}</div>
        <div class="fleet-card-body">
          <div class="fleet-card-header">
            <div class="fleet-name">${v.name}</div>
            <span class="fleet-type-badge" style="background:${colors.bg};color:${colors.text}">${v.tag}</span>
          </div>
          <div class="fleet-rate">
            <strong>${formatINR(v.rent)}</strong><span class="fleet-rate-unit"> / day</span>
            ${SERVICE_FEE[type] > 0
              ? `<div class="fleet-service-fee">+ ${formatINR(SERVICE_FEE[type])} service fee</div>`
              : ""}
          </div>
          <button class="fleet-book-btn" data-fleet-type="${type}" data-fleet-name="${v.name}" data-fleet-rent="${v.rent}" type="button">
            Book Now
          </button>
        </div>
      `;

      el.fleetGrid.appendChild(card);
    });
  });

  // Wire Book Now → switch to booking tab with pre-selection
  el.fleetGrid.querySelectorAll("[data-fleet-type]").forEach(btn => {
    btn.addEventListener("click", () => {
      const type = btn.dataset.fleetType;
      const name = btn.dataset.fleetName;

      switchTab("booking");
      selectType(type);

      // Pre-select the vehicle
      requestAnimationFrame(() => {
        const vehicle = CATALOG[type].find(v => v.name === name);
        if (!vehicle) return;
        const opts = document.querySelectorAll(".vehicle-option");
        const idx  = CATALOG[type].findIndex(v => v.name === name);
        if (opts[idx]) selectVehicle(vehicle, opts[idx]);
      });
    });
  });
}

// ──────────────────────────────────────────────────────────────
// 17. Sidebar Stats
// ──────────────────────────────────────────────────────────────
function updateSidebarStats() {
  const active = state.bookings.filter(b => b.status === "active").length;
  const total  = state.bookings.length;

  el.sidebarActive.textContent = String(active);
  el.sidebarTotal.textContent  = String(total);

  if (active > 0) {
    el.activeBadge.style.display = "";
    el.activeBadge.textContent   = String(active);
  } else {
    el.activeBadge.style.display = "none";
  }
}

// ──────────────────────────────────────────────────────────────
// 18. Toast Notifications
// ──────────────────────────────────────────────────────────────
function showToast(message, type = "success") {
  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  el.toastContainer.appendChild(toast);

  setTimeout(() => {
    toast.classList.add("is-leaving");
    toast.addEventListener("animationend", () => toast.remove());
  }, 3500);
}

// ──────────────────────────────────────────────────────────────
// 19. Success Modal
// ──────────────────────────────────────────────────────────────
function openSuccessModal(booking) {
  el.modalBody.innerHTML = `
    <strong style="color:var(--text-1)">${booking.vehicleName}</strong> booked for 
    <strong style="color:var(--text-1)">${booking.days} ${booking.days === 1 ? "day" : "days"}</strong>.<br>
    Total: <strong style="color:var(--blue-light)">${formatINR(booking.totalRent)}</strong><br>
    Booking ID: <strong style="color:var(--text-1)">#${booking.id}</strong>
  `;
  el.modalOverlay.classList.add("is-open");
  el.modalOverlay.setAttribute("aria-hidden", "false");
}

function closeModal() {
  el.modalOverlay.classList.remove("is-open");
  el.modalOverlay.setAttribute("aria-hidden", "true");
}

// ──────────────────────────────────────────────────────────────
// 20. Event Wiring
// ──────────────────────────────────────────────────────────────
function initEvents() {
  // Navigation
  el.navBooking.addEventListener("click", () => switchTab("booking"));
  el.navHistory.addEventListener("click", () => switchTab("history"));
  el.navFleet.addEventListener("click",   () => switchTab("fleet"));

  // Vehicle type tiles
  el.typeTiles().forEach(tile =>
    tile.addEventListener("click", () => selectType(tile.dataset.type))
  );

  // Days stepper
  el.daysDown.addEventListener("click", () => setDays(-1));
  el.daysUp.addEventListener("click",   () => setDays(+1));
  el.daysInput.addEventListener("input", () => {
    updateDaysHint(getDays());
    updatePriceBreakdown();
  });

  // Action buttons
  el.previewBtn.addEventListener("click",  handlePreview);
  el.confirmBtn.addEventListener("click",  handleConfirm);
  el.refreshBtn.addEventListener("click",  () => {
    refreshBookingsFromBackend();
    renderBookingsTable();
  });

  // Filter pills
  el.filterPills().forEach(pill => {
    pill.addEventListener("click", () => {
      el.filterPills().forEach(p => p.classList.remove("is-active"));
      pill.classList.add("is-active");
      state.activeFilter = pill.dataset.filter;
      renderBookingsTable();
    });
  });

  // Modal
  el.modalCloseBtn.addEventListener("click",   closeModal);
  el.modalHistoryBtn.addEventListener("click", () => {
    closeModal();
    switchTab("history");
  });
  el.modalOverlay.addEventListener("click", (e) => {
    if (e.target === el.modalOverlay) closeModal();
  });

  // Keyboard: Escape closes modal
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
  });
}

// ──────────────────────────────────────────────────────────────
// 21. Boot
// ──────────────────────────────────────────────────────────────
function boot() {
  renderVehicleList();
  updateDaysHint(1);
  updatePriceBreakdown();
  renderFleetGrid();
  updateSidebarStats();
  initEvents();
}

boot();
