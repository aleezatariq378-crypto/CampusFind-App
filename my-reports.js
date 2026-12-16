
const API_URL = "http://localhost:3000";

const myReportsGrid = document.getElementById("myReportsGrid");
const myReportsEmpty = document.getElementById("myReportsEmpty");
const searchInput = document.getElementById("myReportsSearch");
const filterButtons = document.querySelectorAll(".filter-btn");

let activeFilter = "All";
let myReports = [];

// Get logged-in user
function getLoggedInUser() {
    return JSON.parse(localStorage.getItem("campusFindUser")) || null;
}

// Item pictures
function getItemImage(item) {
    const images = {
        "Black Backpack": "images/backpack.png",
        "Blue Water Bottle": "images/bottle.png",
        "Wireless Headphones": "images/headphones.png",
        "University ID Card": "images/id-card.png",
        "Programming Book": "images/book.png",
        "Silver Keychain": "images/keychain.png"
    };

    return item.imagePath || images[item.itemName] ||
        "images/default-item.png";
}

// Update statistics
function updateStats(reports) {
    document.getElementById("totalReports").textContent =
        reports.length;

    document.getElementById("lostReports").textContent =
        reports.filter(item => item.itemType === "Lost").length;

    document.getElementById("foundReports").textContent =
        reports.filter(item => item.itemType === "Found").length;
}

// Empty message
function showEmpty(message) {
    myReportsGrid.innerHTML = "";
    myReportsGrid.style.display = "none";
    myReportsEmpty.style.display = "block";

    myReportsEmpty.querySelector("h3").textContent = message;

    myReportsEmpty.querySelector("p").textContent =
        "Try another search or select a different filter.";
}

// Display reports
function displayFilteredReports(reports) {

    if (reports.length === 0) {
        showEmpty("No Reports Found");
        return;
    }

    myReportsEmpty.style.display = "none";
    myReportsGrid.style.display = "grid";

    myReportsGrid.innerHTML = reports.map(item => {

        const id = item._id;
        const type = item.itemType || "Lost";
        const status = item.status || "Active";

        const date = item.itemDate
            ? new Date(item.itemDate).toLocaleDateString()
            : "Not specified";

        return `
        <div class="item-card">

            <div class="item-image">
                <img
                    src="${getItemImage(item)}"
                    alt="${item.itemName}"
                    onerror="this.onerror=null; this.src='images/default-item.png';">
            </div>

            <div class="item-info">

                <span class="item-status ${type.toLowerCase()}">
                    ${type}
                </span>

                <span class="report-status-badge">
                    ● ${status}
                </span>

                <h3>${item.itemName || "Unnamed Item"}</h3>

                <p><strong>Category:</strong>
                    ${item.category || "Other"}
                </p>

                <p><strong>Location:</strong>
                    ${item.location || "Not specified"}
                </p>

                <p><strong>Date:</strong>
                    ${date}
                </p>

                <p>${item.description || ""}</p>

            </div>

            <div class="report-actions">

                <button class="edit-report-btn" data-id="${id}">
                    ✏️ Edit Report
                </button>

                <button class="delete-report-btn" data-id="${id}">
                    🗑 Delete Report
                </button>

            </div>

        </div>
        `;
    }).join("");
}

// Search and Filter
function applySearchAndFilter() {

    updateStats(myReports);

    const searchText = searchInput.value.toLowerCase().trim();

    const filteredReports = myReports.filter(item => {

        const matchesFilter =
            activeFilter === "All" ||
            item.itemType === activeFilter;

        const matchesSearch =
            (item.itemName || "").toLowerCase().includes(searchText) ||
            (item.category || "").toLowerCase().includes(searchText) ||
            (item.location || "").toLowerCase().includes(searchText) ||
            (item.description || "").toLowerCase().includes(searchText);

        return matchesFilter && matchesSearch;
    });

    displayFilteredReports(filteredReports);
}

// Fetch reports from MongoDB
async function loadMyReports() {

    const user = getLoggedInUser();

    if (!user || !user.id) {
        alert("Please login first.");
        window.location.href = "login.html";
        return;
    }

    myReportsEmpty.style.display = "block";
    myReportsEmpty.querySelector("h3").textContent =
        "Loading Reports...";

    try {
    const response = await fetch(`${API_URL}/my-reports`, {
       method: "GET",
       headers: {
        "Authorization": "Bearer " + localStorage.getItem("campusFindToken")
    }
    });
       

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Unable to load reports");
        }

        myReports = result.reports || [];

        applySearchAndFilter();

    } catch (error) {

        console.error("My Reports Error:", error);

        showEmpty("Unable to Load Reports");

        myReportsEmpty.querySelector("p").textContent =
            error.message;
    }
}

// Filter buttons
filterButtons.forEach(button => {

    button.addEventListener("click", function () {

        filterButtons.forEach(btn =>
            btn.classList.remove("active")
        );

        this.classList.add("active");

        activeFilter = this.dataset.filter;

        applySearchAndFilter();
    });

});

// Search
searchInput.addEventListener("input", applySearchAndFilter);
//edit and delete -mongodb integration will be added next
myReportsGrid.addEventListener("click", async function (event) {

    const editButton = event.target.closest(".edit-report-btn");
    const deleteButton = event.target.closest(".delete-report-btn");

    if (!editButton && !deleteButton) return;

    if (deleteButton) {

        const id = deleteButton.dataset.id;
        const user = getLoggedInUser();

        if (!confirm("Are you sure you want to delete this report?")) {
            return;
        }

        try {

            const response = await fetch(
               `${API_URL}/my-reports/${id}`,
{
    method: "DELETE",
    headers: {
        "Authorization": "Bearer " + localStorage.getItem("campusFindToken")
    }
} 
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message);
            }

            alert("Report deleted successfully!");

            await loadMyReports();

        } catch (error) {

            console.error("Delete Error:", error);
            alert(error.message || "Unable to delete report.");

        }
    }
if (editButton) {

    const id = editButton.dataset.id;

    const item = myReports.find(report => report._id === id);

    if (!item) {
        alert("Report not found!");
        return;
    }

    const itemName = prompt("Enter Item Name:", item.itemName);
    if (itemName === null) return;

    const itemType = prompt(
        "Enter Item Type (Lost or Found):",
        item.itemType
    );
    if (itemType === null) return;

    const category = prompt("Enter Category:", item.category);
    if (category === null) return;

    const location = prompt("Enter Location:", item.location);
    if (location === null) return;

    const itemDate = prompt(
        "Enter Date (YYYY-MM-DD):",
        item.itemDate ? new Date(item.itemDate).toISOString().split("T")[0] : ""
    );
    if (itemDate === null) return;

    const description = prompt("Enter Description:", item.description);
    if (description === null) return;

    if (!["Lost", "Found"].includes(itemType)) {
        alert("Item Type must be Lost or Found.");
        return;
    }

    const user = getLoggedInUser();

    try {

        const response = await fetch(
           `${API_URL}/my-reports/${id}`,
{
    method: "PUT",
    headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + localStorage.getItem("campusFindToken")
    },
                body: JSON.stringify({
                    itemName,
                    itemType,
                    category,
                    location,
                    itemDate,
                    description
                })
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message);
        }

        alert("Report updated successfully!");

        await loadMyReports();

    } catch (error) {

        console.error("Update Error:", error);
        alert(error.message || "Unable to update report.");

    }
}
    
});

// Start
loadMyReports();
