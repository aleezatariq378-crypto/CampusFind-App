
const API_URL = "http://localhost:3000";

const itemsGrid = document.getElementById("itemsGrid");
const searchInput = document.getElementById("searchInput");
const searchButton = document.getElementById("searchButton");
const categoryFilter = document.getElementById("categoryFilter");
const emptyState = document.getElementById("emptyState");

const detailsModal = document.getElementById("detailsModal");
const closeDetails = document.getElementById("closeDetails");

const CLAIMS_KEY = "campusFindClaims";

let items = [];
let currentFilter = "All";

// Restore search from Home page, if available
const savedSearch = localStorage.getItem("searchQuery");

if (savedSearch && searchInput) {
    searchInput.value = savedSearch;
    localStorage.removeItem("searchQuery");
}

// Protect HTML from unsafe characters
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

// Format MongoDB date
function formatDate(dateString) {
    if (!dateString) return "Date unavailable";

    const date = new Date(dateString);

    if (Number.isNaN(date.getTime())) {
        return "Date unavailable";
    }

    return date.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });
}

// Get item image
function getItemImage(item) {
    if (item.imagePath) {
        return item.imagePath;
    }

    const images = {
        "Black Backpack": "images/backpack.png",
        "Blue Water Bottle": "images/bottle.png",
        "Wireless Headphones": "images/headphone.png",
        "University ID Card": "images/id-card.png",
        "Programming Book": "images/book.png",
        "Silver Keychain": "images/keychain.png"
    };

    return images[item.itemName] || "images/default-item.png";
}

// Convert MongoDB data into cards
function renderItems() {
    const query = searchInput.value.trim().toLowerCase();
    const selectedCategory = categoryFilter.value;

    const filteredItems = items.filter(item => {
        const searchableText = [
            item.itemName,
            item.itemType,
            item.category,
            item.location,
            item.description
        ].join(" ").toLowerCase();

        const matchesSearch = searchableText.includes(query);

        let matchesStatus = true;

        if (currentFilter === "Lost" || currentFilter === "Found") {
            matchesStatus = item.itemType === currentFilter;
        } else if (currentFilter === "Reunited") {
            matchesStatus = item.status === "Reunited";
        }

        const matchesCategory =
            selectedCategory === "All" ||
            item.category === selectedCategory;

        return matchesSearch && matchesStatus && matchesCategory;
    });

    itemsGrid.innerHTML = filteredItems.map(item => {
        const badgeText =
            item.status === "Reunited" ? "Reunited" : item.itemType;

        const statusClass = {
            Lost: "status-lost",
            Found: "status-found",
            Reunited: "status-reunited"
        }[badgeText] || "status-lost";

        return `
            <article class="item-card">
                <div class="item-photo">
                    <img
                        src="${escapeHTML(getItemImage(item))}"
                        alt="${escapeHTML(item.itemName)}"
                        loading="lazy"
                        onerror="this.onerror=null; this.src='images/default-item.png';">

                    <span class="status-badge ${statusClass}">
                        ${escapeHTML(badgeText)}
                    </span>
                </div>

                <div class="item-info">
                    <span class="item-category">
                        ${escapeHTML(item.category)}
                    </span>

                    <h3>${escapeHTML(item.itemName)}</h3>

                    <p class="item-description">
                        ${escapeHTML(item.description)}
                    </p>

                    <div class="item-meta">
                        <span>📍 ${escapeHTML(item.location)}</span>
                        <span>${formatDate(item.itemDate)}</span>
                    </div>

                    <button class="view-details-btn"
                        data-item-id="${escapeHTML(item._id)}">
                        View Details →
                    </button>
                </div>

                <button class="claim-btn"
                    data-item-id="${escapeHTML(item._id)}"
                    ${item.status === "Reunited" ? "disabled" : ""}>
                    Claim This Item
                </button>
            </article>
        `;
    }).join("");

    emptyState.hidden = filteredItems.length !== 0;

    if (filteredItems.length === 0) {
        emptyState.textContent = "No approved items found.";
    }
}

// Load approved reports from MongoDB
async function loadItems() {
    itemsGrid.innerHTML = "<p>Loading items...</p>";

    try {
        const response = await fetch(`${API_URL}/explore/items`);

        if (!response.ok) {
            throw new Error("Could not load items from server.");
        }

        items = await response.json();

        if (!Array.isArray(items)) {
            throw new Error("Invalid data received from server.");
        }

        renderItems();

    } catch (error) {
        console.error("Explore Items Error:", error);

        itemsGrid.innerHTML = "";
        emptyState.hidden = false;
        emptyState.textContent =
            "Unable to load items. Please make sure the server is running.";
    }
}

// Search
searchButton.addEventListener("click", renderItems);
searchInput.addEventListener("input", renderItems);

// Category filter
categoryFilter.addEventListener("change", renderItems);

// Lost / Found / Reunited filters
document.querySelectorAll(".filter-btn").forEach(button => {
    button.addEventListener("click", () => {
        currentFilter = button.dataset.filter;

        document.querySelectorAll(".filter-btn").forEach(btn => {
            btn.classList.remove("active");
        });

        button.classList.add("active");
        renderItems();
    });
});

// View Details and Claim buttons
itemsGrid.addEventListener("click", async function(event) {
    const detailsButton = event.target.closest(".view-details-btn");
    const claimButton = event.target.closest(".claim-btn");

    // View Details
    if (detailsButton) {
        const itemId = detailsButton.dataset.itemId;

        const selectedItem = items.find(
            item => String(item._id) === String(itemId)
        );

        if (!selectedItem) return;

        document.getElementById("detailName").textContent =
            selectedItem.itemName;

        document.getElementById("detailStatus").textContent =
            selectedItem.status === "Reunited"
                ? "Reunited"
                : selectedItem.itemType;

        document.getElementById("detailCategory").textContent =
            selectedItem.category;

        document.getElementById("detailLocation").textContent =
            selectedItem.location;

        document.getElementById("detailDate").textContent =
            formatDate(selectedItem.itemDate);

        document.getElementById("detailDescription").textContent =
            selectedItem.description;

        detailsModal.classList.add("show");
    }

    // Submit Claim to MongoDB
    if (claimButton && !claimButton.disabled) {
        const itemId = claimButton.dataset.itemId;

        const token = localStorage.getItem("campusFindToken");

        if (!token) {
            alert("Please login first to submit a claim.");
            window.location.href = "login.html";
            return;
        }

        const claimMessage = prompt(
            "Why do you think this item belongs to you? Please enter your claim details:"
        );

        if (!claimMessage || !claimMessage.trim()) {
            alert("Please enter your claim message.");
            return;
        }

        try {
            claimButton.disabled = true;
            claimButton.textContent = "Submitting...";

            const response = await fetch(`${API_URL}/claims`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({
                    itemId: itemId,
                    claimMessage: claimMessage.trim()
                })
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Claim submission failed");
            }

            alert("Your claim has been submitted successfully!");

        } catch (error) {
            alert(error.message);
        } finally {
            claimButton.disabled = false;
            claimButton.textContent = "Claim This Item";
        }
    }
});

// Close Details popup
closeDetails.addEventListener("click", function() {
    detailsModal.classList.remove("show");
});

// Close popup by clicking outside
detailsModal.addEventListener("click", function(event) {
    if (event.target === detailsModal) {
        detailsModal.classList.remove("show");
    }
});

// Start loading
loadItems();
