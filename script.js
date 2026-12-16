
const STORAGE_KEY = "campusFindItems";

const sampleItems = [
    {
        id: 101,
        name: "University ID Card",
        type: "Lost",
        category: "ID Cards",
        location: "Main Library",
        date: "2026-10-09",
        description: "A university ID card was lost near the library entrance.",
        image: "",
        emoji: "🪪",
        status: "Lost"
    },
    {
        id: 102,
        name: "Wireless Headphones",
        type: "Found",
        category: "Electronics",
        location: "Computer Lab",
        date: "2026-10-10",
        description: "A pair of headphones was found after a lab session.",
        image: "",
        emoji: "🎧",
        status: "Found"
    },
    {
        id: 103,
        name: "Black Backpack",
        type: "Lost",
        category: "Bags",
        location: "Cafeteria",
        date: "2026-10-08",
        description: "A black backpack with notebooks inside is missing.",
        image: "",
        emoji: "🎒",
        status: "Lost"
    },
    {
        id: 104,
        name: "Programming Book",
        type: "Found",
        category: "Books",
        location: "Main Library",
        date: "2026-10-10",
        description: "A programming book was left on a library table.",
        image: "",
        emoji: "📚",
        status: "Found"
    },
    {
        id: 105,
        name: "Silver Keychain",
        type: "Found",
        category: "Accessories",
        location: "Student Block",
        date: "2026-10-07",
        description: "A silver keychain was found near the student block.",
        image: "",
        emoji: "🔑",
        status: "Found"
    },
    {
        id: 106,
        name: "Blue Water Bottle",
        type: "Found",
        category: "Other",
        location: "Sports Ground",
        date: "2026-10-06",
        description: "A blue water bottle was found near the ground.",
        image: "",
        emoji: "🧴",
        status: "Reunited"
    }
];

let items = loadItems();
let currentFilter = "All";
let toastTimer;

const itemsGrid = document.getElementById("itemsGrid");
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const emptyState = document.getElementById("emptyState");
const reportModal = document.getElementById("reportModal");
const reportForm = document.getElementById("reportForm");
const itemImage = document.getElementById("itemImage");
const itemDate = document.getElementById("itemDate");
const toast = document.getElementById("toast");

function loadItems() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);

        if (saved !== null) {
            const parsed = JSON.parse(saved);
            if (Array.isArray(parsed)) return parsed;
        }
    } catch (error) {
        console.warn("Saved reports could not be loaded.", error);
    }

    return sampleItems.map(item => ({ ...item }));
}

function saveItems() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
        return true;
    } catch (error) {
        showToast("Browser storage is full. Try a smaller image.");
        return false;
    }
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

function formatDate(dateString) {
    if (!dateString) return "Date unavailable";

    const date = new Date(dateString + "T00:00:00");

    if (Number.isNaN(date.getTime())) return "Date unavailable";

    return date.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });
}

function showToast(message) {
    clearTimeout(toastTimer);

    toast.textContent = message;
    toast.classList.add("show");

    toastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, 3000);
}

function isMyReport(item) {
    // Include new reports and reports created with the earlier version.
    return item.createdByUser === true ||
        (typeof item.id === "number" && item.id > 1000000000000);
}

function renderMyReports() {
    const grid = document.getElementById("myReportsGrid");
    const empty = document.getElementById("myReportsEmpty");

    const myItems = items.filter(isMyReport);

    document.getElementById("myTotal").textContent = myItems.length;
    document.getElementById("myLost").textContent =
        myItems.filter(item => item.status === "Lost").length;
    document.getElementById("myFound").textContent =
        myItems.filter(item => item.status === "Found").length;
    document.getElementById("myReunited").textContent =
        myItems.filter(item => item.status === "Reunited").length;

    grid.innerHTML = myItems.map(item => {
        const statusClass = {
            Lost: "status-lost",
            Found: "status-found",
            Reunited: "status-reunited"
        }[item.status] || "status-lost";

        const visual = item.image
            ? `<img src="${item.image}" alt="${escapeHTML(item.name)}"
                style="width:100%;height:130px;object-fit:cover;border-radius:10px;">`
            : `<div style="font-size:42px;margin-bottom:8px;">
                ${item.emoji || "📦"}
               </div>`;

        return `
            <article class="my-report-card">
                ${visual}

                <span class="status-badge ${statusClass}">
                    ${escapeHTML(item.status)}
                </span>

                <h3>${escapeHTML(item.name)}</h3>

                <p>📂 ${escapeHTML(item.category)}</p>
                <p>📍 ${escapeHTML(item.location)}</p>
                <p>📅 ${formatDate(item.date)}</p>
                <p>${escapeHTML(item.description)}</p>

                <div class="my-report-actions">
                    ${
                        item.status !== "Reunited"
                        ? `<button class="small-btn"
                            data-my-action="reunite"
                            data-id="${item.id}">
                            ✓ Mark Reunited
                           </button>`
                        : ""
                    }

                    <button class="delete-report-btn"
                        data-my-action="delete"
                        data-id="${item.id}">
                        Delete Report
                    </button>
                </div>
            </article>
        `;
    }).join("");

    grid.hidden = myItems.length === 0;
    empty.hidden = myItems.length !== 0;
}

function openMyReports() {
    document.getElementById("matchesSection").hidden = true;
    document.getElementById("myReports").hidden = false;

    renderMyReports();

    document.getElementById("myReports").scrollIntoView({
        behavior: "smooth"
    });
}

function closeMyReports() {
    document.getElementById("myReports").hidden = true;

    document.getElementById("explore").scrollIntoView({
        behavior: "smooth"
    });
}
const closeMyReportsBtn = document.getElementById("closeMyReports");

if (closeMyReportsBtn) {
    closeMyReportsBtn.addEventListener("click", closeMyReports);
}

const myReportsAddBtn = document.getElementById("myReportsAdd");

if (myReportsAddBtn) {
    myReportsAddBtn.addEventListener("click", () => {
        closeMyReports();
        openReportForm();
    });
}
const myReportsGrid = document.getElementById("myReportsGrid");

if (myReportsGrid) {
    myReportsGrid.addEventListener("click", event => {

        const button = event.target.closest("button[data-my-action]");
        if (!button) return;

        const id = Number(button.dataset.id);
        const item = items.find(entry => entry.id === id);

        if (!item || !isMyReport(item)) return;

        if (button.dataset.myAction === "delete") {
            if (!confirm(`Delete your report "${item.name}"?`)) return;

            const previousItems = items;
            items = items.filter(entry => entry.id !== id);

            if (!saveItems()) {
                items = previousItems;
                return;
            }

            renderItems();
            renderMyReports();
            showToast("Your report has been deleted.");
        }

        if (button.dataset.myAction === "reunite") {
            if (!confirm("Have you confirmed that the item was returned to its owner?")) {
                return;
            }

            const oldStatus = item.status;
            item.status = "Reunited";

            if (!saveItems()) {
                item.status = oldStatus;
                return;
            }

            renderItems();
            renderMyReports();
            showToast("Report status updated to Reunited.");
        }
    });
}

function updateStats() {
    document.getElementById("totalCount").textContent = items.length;

    document.getElementById("lostCount").textContent =
        items.filter(item => item.status === "Lost").length;

    document.getElementById("foundCount").textContent =
        items.filter(item => item.status === "Found").length;

    document.getElementById("reunitedCount").textContent =
        items.filter(item => item.status === "Reunited").length;
}

function getMatchingItems(item) {
    const oppositeType = item.type === "Lost" ? "Found" : "Lost";

    const sourceWords = (item.name + " " + item.description)
        .toLowerCase()
        .split(/[^a-z0-9]+/)
        .filter(word => word.length > 2);

    return items
        .filter(other =>
            other.id !== item.id &&
            other.type === oppositeType &&
            other.status !== "Reunited"
        )
        .map(other => {
            const otherWords = (
                other.name + " " + other.description
            ).toLowerCase().split(/[^a-z0-9]+/);

            const commonWords = new Set(sourceWords)
                .intersection
                ? [...new Set(sourceWords)].filter(word =>
                    new Set(otherWords).has(word)
                )
                : [...new Set(sourceWords)].filter(word =>
                    otherWords.includes(word)
                );

            let score = commonWords.length * 2;

            if (item.category === other.category) score += 3;

            if (
                item.location.trim().toLowerCase() ===
                other.location.trim().toLowerCase()
            ) {
                score += 2;
            }

            return { ...other, score };
        })
        .filter(other => other.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, 3);
}


function renderMatchResults(item) {
    const section = document.getElementById("matchesSection");
    const source = document.getElementById("matchSource");
    const grid = document.getElementById("matchesGrid");
    const empty = document.getElementById("noMatches");

    const matches = getMatchingItems(item);

    source.innerHTML = `
        <strong>Selected report:</strong>
        ${escapeHTML(item.name)}
        &nbsp; · &nbsp; ${escapeHTML(item.type)}
        <br>
        <span>📍 ${escapeHTML(item.location)}</span>
    `;

    grid.innerHTML = matches.map(match => {
        const visual = match.image
            ? `<img src="${match.image}"
                alt="${escapeHTML(match.name)}"
                style="width:100%;height:120px;object-fit:cover;border-radius:10px;">`
            : `<div style="font-size:48px;text-align:center;padding:15px;">
                ${match.emoji || "📦"}
               </div>`;

        return `
            <article class="match-card">
                <div>${visual}</div>

                <span class="match-score">
                    ${match.score} match points
                </span>

                <span class="match-type">
                    ${escapeHTML(match.type)}
                </span>

                <h3>${escapeHTML(match.name)}</h3>

                <p>📍 ${escapeHTML(match.location)}</p>
                <p>📅 ${formatDate(match.date)}</p>
                <p>${escapeHTML(match.description)}</p>
                <p><strong>Category:</strong>
                    ${escapeHTML(match.category)}
                </p>
                
${match.type === "Found"
    ? `<button class="claim-action-btn"
        data-claim-id="${match.id}">
        Claim This Item →
       </button>`
    : ""}

            </article>
        `;
    }).join("");

    empty.hidden = matches.length !== 0;
    grid.hidden = matches.length === 0;
    section.hidden = false;

    section.scrollIntoView({ behavior: "smooth" });
}


function renderItems() {
    const query = searchInput.value.trim().toLowerCase();
    const selectedCategory = categoryFilter.value;

    const filteredItems = items.filter(item => {
        const searchableText = [
            item.name,
            item.category,
            item.location,
            item.description,
            item.type
        ].join(" ").toLowerCase();

        const matchesSearch = searchableText.includes(query);

        const matchesStatus =
            currentFilter === "All" || item.status === currentFilter;

        const matchesCategory =
            selectedCategory === "All" ||
            item.category === selectedCategory;

        return matchesSearch && matchesStatus && matchesCategory;
    });

    itemsGrid.innerHTML = filteredItems.map(item => {
        const safeName = escapeHTML(item.name);
        const safeCategory = escapeHTML(item.category);
        const safeLocation = escapeHTML(item.location);
        const safeDescription = escapeHTML(item.description);
        const safeDate = formatDate(item.date);

        const statusClass = {
            Lost: "status-lost",
            Found: "status-found",
            Reunited: "status-reunited"
        }[item.status] || "status-lost";

        const statusLabel = escapeHTML(item.status);

        const visual = item.image
            ? `<img src="${item.image}" alt="${safeName}" loading="lazy">`
            : `<span class="item-emoji" aria-hidden="true">${
                item.emoji || "📦"
            }</span>`;

        const isReunited = item.status === "Reunited";

        return `
            <article class="item-card">
                <div class="item-photo">
                    ${visual}
                    <span class="status-badge ${statusClass}">
                        ${statusLabel}
                    </span>
                </div>

                <div class="item-info">
                    <span class="item-category">${safeCategory}</span>
                    <h3>${safeName}</h3>
                    <p class="item-description">${safeDescription}</p>

                    <div class="item-meta">
                        <span class="item-location">
                            📍 ${safeLocation}
                        </span>
                        <span>${safeDate}</span>
                    </div>

                    <div class="item-actions">
                        ${
                            isReunited
                                ? `<button class="small-btn" disabled>
                                    ✓ Reunited
                                   </button>`
                                : `<button class="small-btn primary-small"
                                    data-action="match"
                                    data-id="${item.id}">
                                    Find Matches
                                   </button>
                                   <button class="small-btn"
                                    data-action="reunite"
                                    data-id="${item.id}">
                                    Mark Reunited
                                   </button>`
                        }
                    </div>
                </div>
            </article>
        `;
    }).join("");

    emptyState.hidden = filteredItems.length !== 0;
    itemsGrid.hidden = filteredItems.length === 0;

    updateStats();
}

function openReportForm(type = "Lost") {
    reportForm.reset();

    itemDate.value = new Date().toLocaleDateString("en-CA");
    document.getElementById("itemType").value = type;

    reportModal.hidden = false;
    document.body.style.overflow = "hidden";

    document.getElementById("itemName").focus();
}

function closeReportForm() {
    reportModal.hidden = true;
    document.body.style.overflow = "";
}
const openReportBtn = document.getElementById("openReport");

if (openReportBtn) {
    openReportBtn.addEventListener("click", function () {
        window.location.href = "report-item.html";
    });
}

const exploreReportBtn = document.getElementById("exploreReport");
if (exploreReportBtn) {
    exploreReportBtn.addEventListener("click", () => {
        openReportForm();
    });
}

const emptyReportBtn = document.getElementById("emptyReport");
if (emptyReportBtn) {
    emptyReportBtn.addEventListener("click", () => {
        openReportForm();
    });
}

const ctaReportBtn = document.getElementById("ctaReport");
if (ctaReportBtn) {
    ctaReportBtn.addEventListener("click", () => {
        openReportForm("Found");
    });
}

const closeModalBtn = document.getElementById("closeModal");
if (closeModalBtn) {
    closeModalBtn.addEventListener("click", closeReportForm);
}

const modalBackdrop = document.getElementById("modalBackdrop");
if (modalBackdrop) {
    modalBackdrop.addEventListener("click", closeReportForm);
}

document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !reportModal.hidden) {
        closeReportForm();
    }
});

document.querySelectorAll(".filter-btn").forEach(button => {
    button.addEventListener("click", () => {
        currentFilter = button.dataset.filter;

        document.querySelectorAll(".filter-btn").forEach(filterButton => {
            filterButton.classList.toggle(
                "active",
                filterButton === button
            );
        });

        renderItems();
    });
});

if (searchInput) {
    searchInput.addEventListener("input", renderItems);
}

if (categoryFilter) {
    categoryFilter.addEventListener("change", renderItems);
}

const searchButton = document.getElementById("searchButton");

if (searchButton) {
    searchButton.addEventListener("click", () => {
        renderItems();

        document.getElementById("explore")?.scrollIntoView({
            behavior: "smooth"
        });
    });
}

if (itemsGrid) {
    itemsGrid.addEventListener("click", event => {
        const button = event.target.closest("button[data-action]");
        if (!button) return;

        const id = Number(button.dataset.id);
        const item = items.find(entry => entry.id === id);

        if (!item) return;

        if (button.dataset.action === "match") {
            renderMatchResults(item);
        }

        if (button.dataset.action === "reunite") {
            const confirmed = confirm(
                "Have you verified that this item has been reunited with its owner?"
            );

            if (!confirmed) return;

            const oldStatus = item.status;
            item.status = "Reunited";

            if (!saveItems()) {
                item.status = oldStatus;
                return;
            }

            renderItems();
            showToast("Item marked as reunited!");
        }
    });
}
const closeMatchesBtn = document.getElementById("closeMatches");

if (closeMatchesBtn) {
    closeMatchesBtn.addEventListener("click", () => {
        document.getElementById("matchesSection").hidden = true;

        document.getElementById("explore")?.scrollIntoView({
            behavior: "smooth"
        });
    });
}

reportForm.addEventListener("submit", async event => {
    event.preventDefault();

    const name = document.getElementById("itemName").value.trim();
    const type = document.getElementById("itemType").value;
    const category = document.getElementById("itemCategory").value;
    const location = document.getElementById("itemLocation").value.trim();
    const date = itemDate.value;
    const description = document.getElementById("itemDescription").value.trim();
    const file = itemImage.files[0];

    if (!name || !location || !date || !description) {
        showToast("Please fill in all required fields.");
        return;
    }

    if (date > new Date().toLocaleDateString("en-CA")) {
        showToast("Please choose today or an earlier date.");
        return;
    }

    if (file && !file.type.startsWith("image/")) {
        showToast("Please select a valid image.");
        return;
    }

    if (file && file.size > 700 * 1024) {
        showToast("Please choose an image smaller than 700 KB.");
        return;
    }

    let image = "";

    if (file) {
        try {
            image = await new Promise((resolve, reject) => {
                const reader = new FileReader();

                reader.onload = () => resolve(reader.result);
                reader.onerror = () => reject(new Error("Image could not be read."));

                reader.readAsDataURL(file);
            });
        } catch {
            showToast("The selected image could not be loaded.");
            return;
        }
    }

    const newItem = {
        id: Date.now(),
        createdByUser: true,
        name,
        type,
        category,
        location,
        date,
        description,
        image,
        emoji: "📦",
        status: type
    };

    items.unshift(newItem);

    if (!saveItems()) {
        items.shift();
        return;
    }

    renderItems();
    closeReportForm();

    searchInput.value = "";
    categoryFilter.value = "All";
    currentFilter = "All";

    document.querySelectorAll(".filter-btn").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.filter === "All"
        );
    });

    renderItems();

    document.getElementById("explore").scrollIntoView({
        behavior: "smooth"
    });

    showToast("Your report has been added successfully!");
});

renderItems();

let selectedClaimItemId = null;

const claimModal = document.getElementById("claimModal");
const claimForm = document.getElementById("claimForm");

function openClaimForm(item) {
   
    if (!item || item.type !== "Found" || item.status === "Reunited") {
        showToast("This item is not available for a claim request.");
        return;
    }

    selectedClaimItemId = item.id;

    document.getElementById("claimItemSummary").innerHTML = `
        <strong>Item:</strong> ${escapeHTML(item.name)}<br>
        <strong>Category:</strong> ${escapeHTML(item.category)}<br>
        <strong>Found at:</strong> ${escapeHTML(item.location)}<br>
        <strong>Date:</strong> ${formatDate(item.date)}
    `;

    claimForm.reset();
    claimModal.hidden = false;
    document.body.style.overflow = "hidden";

    document.getElementById("claimName").focus();
}

function closeClaimForm() {
    claimModal.hidden = true;
    document.body.style.overflow = "";
    selectedClaimItemId = null;
}

document.getElementById("matchesGrid").addEventListener("click", event => {
    const button = event.target.closest("[data-claim-id]");
    if (!button) return;

    const itemId = Number(button.dataset.claimId);
    const item = items.find(entry => entry.id === itemId);

    openClaimForm(item);
});

document.getElementById("closeClaim").addEventListener(
    "click", closeClaimForm
);

document.getElementById("claimBackdrop").addEventListener(
    "click", closeClaimForm
);

document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !claimModal.hidden) {
        closeClaimForm();
    }
});

claimForm.addEventListener("submit", event => {
    event.preventDefault();

    const item = items.find(entry => entry.id === selectedClaimItemId);

    if (!item || item.type !== "Found" || item.status === "Reunited") {
        showToast("This item is no longer available to claim.");
        closeClaimForm();
        return;
    }

    const claim = {
        id: Date.now(),
        itemId: item.id,
        itemName: item.name,
        claimantName: document.getElementById("claimName").value.trim(),
        email: document.getElementById("claimEmail").value.trim(),
        proof: document.getElementById("claimProof").value.trim(),
        submittedAt: new Date().toISOString(),
        status: "Pending"
    };

    if (!claim.claimantName || !claim.email || !claim.proof) {
        showToast("Please complete all required fields.");
        return;
    }

    let claims = [];

    try {
        claims = JSON.parse(localStorage.getItem("campusFindClaims") || "[]");

        if (!Array.isArray(claims)) {
            claims = [];
        }

        claims.push(claim);
        localStorage.setItem("campusFindClaims", JSON.stringify(claims));
    } catch (error) {
        showToast("Could not save the claim. Please try again.");
        return;
    }

    closeClaimForm();
    showToast("Claim request saved successfully! Status: Pending.");
});

function renderMyClaims() {
    const claimsList = document.getElementById("myClaimsList");

    if (!claimsList) return;

    let claims = [];

    try {
        claims = JSON.parse(
            localStorage.getItem("campusFindClaims") || "[]"
        );
    } catch (error) {
        claims = [];
    }

    if (!Array.isArray(claims) || claims.length === 0) {
        claimsList.innerHTML = `
            <div class="claim-record">
                <p>You have not submitted any claims yet.</p>
            </div>
        `;
        return;
    }
    claimsList.innerHTML = claims.map(claim => `
        <div class="claim-record">
            <h3>${escapeHTML(claim.itemName || "Unknown Item")}</h3>
            <p>
                <strong>Submitted:</strong>
                ${formatDate(claim.submittedAt)}
            </p>
            <p>
                <strong>Claimant:</strong>
                ${escapeHTML(claim.claimantName || "")}
            </p>
            <span class="claim-status">
                ${escapeHTML(claim.status || "Pending")}
            </span>
            </p>

            ${claim.status === "Pending" ? `
                <button class="approve-claim"
                    data-claim-id="${claim.id}">
                    Approve
                </button>

                <button class="reject-claim"
                    data-claim-id="${claim.id}">
                    Reject
                </button>
            ` : ""}
        </div>
    `).join("");

}
 renderMyClaims();
document.getElementById("myClaimsList").addEventListener(
    "click",
    function (event) {
        const button = event.target.closest(
            "[data-claim-id]"
        );

        if (!button) return;

        const claimId = Number(button.dataset.claimId);

        let claims = JSON.parse(
            localStorage.getItem("campusFindClaims") || "[]"
        );

        const claim = claims.find(
            item => item.id === claimId
        );

        if (!claim || claim.status !== "Pending") return;

        if (button.classList.contains("approve-claim")) {
            claim.status = "Approved";
        } else if (button.classList.contains("reject-claim")) {
            claim.status = "Rejected";
        }

        localStorage.setItem(
            "campusFindClaims",
            JSON.stringify(claims)
        );

        renderMyClaims();
        showToast("Claim status updated!");
    }
);

function updateAdminDashboard() {
    const totalReports = document.getElementById("totalReports");
    if (!totalReports) return;

    const lostItemsCount = document.getElementById("lostItemsCount");
    const foundItemsCount = document.getElementById("foundItemsCount");
    const pendingClaimsCount = document.getElementById("pendingClaimsCount");
    const reunitedItemsCount = document.getElementById("reunitedItemsCount");

    totalReports.textContent = items.length;

    lostItemsCount.textContent = items.filter(
        item => item.type === "Lost"
    ).length;

    foundItemsCount.textContent = items.filter(
        item => item.type === "Found"
    ).length;

    pendingClaimsCount.textContent = JSON.parse(
        localStorage.getItem("campusFindClaims") || "[]"
    ).filter(claim => claim.status === "Pending").length;

    reunitedItemsCount.textContent = items.filter(
        item => item.status === "Reunited"
    ).length;
}

updateAdminDashboard();
// Admin Dashboard Statistics
function updateAdminDashboard() {
    const totalReportsElement =
        document.getElementById("totalReports");

    if (!totalReportsElement) return;

    const lostCountElement =
        document.getElementById("lostItemsCount");

    const foundCountElement =
        document.getElementById("foundItemsCount");

    const pendingCountElement =
        document.getElementById("pendingClaimsCount");

    const reunitedCountElement =
        document.getElementById("reunitedItemsCount");

    let claims = [];

    try {
        claims = JSON.parse(
            localStorage.getItem("campusFindClaims") || "[]"
        );

        if (!Array.isArray(claims)) {
            claims = [];
        }
    } catch (error) {
        claims = [];
    }

    totalReportsElement.textContent = items.length;

    lostCountElement.textContent = items.filter(
        item => item.type === "Lost"
    ).length;

    foundCountElement.textContent = items.filter(
        item => item.type === "Found"
    ).length;

    pendingCountElement.textContent = claims.filter(
        claim => claim.status === "Pending"
    ).length;

    reunitedCountElement.textContent = items.filter(
        item => item.status === "Reunited"
    ).length;
}

updateAdminDashboard();
const refreshDashboardButton =
    document.getElementById("refreshDashboard");

if (refreshDashboardButton) {
    refreshDashboardButton.addEventListener("click", () => {
        updateAdminDashboard();
        showToast("Dashboard statistics updated!");
    });
}

// Display My Claims
function displayMyClaims() {
    const claimsList = document.getElementById("myClaimsList");

    if (!claimsList) return;

    const claims = JSON.parse(
        localStorage.getItem("campusFindClaims") || "[]"
    );

    claimsList.innerHTML = "";

    if (claims.length === 0) {
        claimsList.textContent = "You have not submitted any claims yet.";
        return;
    }

    claims.forEach(claim => {
        const card = document.createElement("div");
        card.className = "claim-card";

        const name = document.createElement("h3");
        name.textContent = claim.itemName;

        const status = document.createElement("p");
        status.textContent = "Status: " + claim.status;

        card.appendChild(name);
        card.appendChild(status);
        claimsList.appendChild(card);
    });
}

displayMyClaims();
function searchItems() {
    const searchInput = document.getElementById("itemSearch");
    const searchValue = searchInput.value.trim();

    if (searchValue === "") {
        alert("Please enter an item name to search!");
        return;
    }

    localStorage.setItem("searchQuery", searchValue);

    window.location.href = "explore.html";
}
function searchItems() {
    const searchInput = document.getElementById("itemSearch");
    const searchValue = searchInput.value.trim();

    if (searchValue === "") {
        alert("Please enter an item name!");
        return;
    }

    localStorage.setItem("searchQuery", searchValue);

    window.location.href = "explore.html";
}
// Logout Function
document.addEventListener("DOMContentLoaded", function () {

    const logoutBtn = document.getElementById("logoutBtn");

    console.log("Logout button:", logoutBtn);

    if (logoutBtn) {
        logoutBtn.onclick = function () {

            localStorage.removeItem("campusFindUser");
            localStorage.removeItem("campusFindToken");

            window.location.replace("login.html");
        };
    }

});