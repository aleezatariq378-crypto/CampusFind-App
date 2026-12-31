
const API_URL = "http://localhost:3000";

let reports = [];

const token = localStorage.getItem("campusFindToken");

const totalReports = document.getElementById("totalReports");
const lostItems = document.getElementById("lostItems");
const foundItems = document.getElementById("foundItems");
const reunitedItems = document.getElementById("reunitedItems");
const pendingReports = document.getElementById("pendingReports");
const approvedReports = document.getElementById("approvedReports");
const rejectedReports = document.getElementById("rejectedReports");

const reportsTable = document.getElementById("adminReportsTable");
const adminFilter = document.getElementById("adminFilter");


// CHECK LOGIN
if (!token) {
    alert("Please login first.");
    window.location.href = "login.html";
}


// ESCAPE HTML
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}


// LOAD REPORTS FROM MONGODB
async function loadReports() {
    try {
        const response = await fetch(`${API_URL}/admin/reports`, {
            method: "GET",
            headers: {
                "Authorization": "Bearer " + token
            }
        });

        if (response.status === 401) {
            alert("Session expired. Please login again.");
            localStorage.removeItem("campusFindToken");
            localStorage.removeItem("campusFindUser");
            window.location.href = "login.html";
            return;
        }

        if (response.status === 403) {
            alert("Access denied. Only Admin can open this dashboard.");
            window.location.href = "index.html";
            return;
        }

        if (!response.ok) {
            throw new Error("Failed to load reports.");
        }

        reports = await response.json();

        updateStatistics();
        displayReports();

    } catch (error) {
        console.log("Load Reports Error:", error);
        alert("Reports load nahi ho sakin. Server check karein.");
    }
}


// UPDATE STATISTICS
function updateStatistics() {
    totalReports.textContent = reports.length;

    lostItems.textContent = reports.filter(
        item => item.itemType === "Lost"
    ).length;

    foundItems.textContent = reports.filter(
        item => item.itemType === "Found"
    ).length;

    reunitedItems.textContent = reports.filter(
        item => item.status === "Reunited"
    ).length;

    pendingReports.textContent = reports.filter(
        item => (item.approvalStatus || "Pending") === "Pending"
    ).length;

    approvedReports.textContent = reports.filter(
        item => item.approvalStatus === "Approved"
    ).length;

    rejectedReports.textContent = reports.filter(
        item => item.approvalStatus === "Rejected"
    ).length;
}


// DISPLAY REPORTS
function displayReports() {
    const filter = adminFilter.value;

    const filteredReports = reports.filter(item => {
        if (filter === "All") return true;
        if (filter === "Lost" || filter === "Found") {
            return item.itemType === filter;
        }
        if (filter === "Reunited") {
            return item.status === "Reunited";
        }
        return true;
    });

    if (filteredReports.length === 0) {
        reportsTable.innerHTML = `
            <tr>
                <td colspan="6">No reports found.</td>
            </tr>
        `;
        return;
    }

    reportsTable.innerHTML = filteredReports.map(item => {
        const approval = item.approvalStatus || "Pending";

        return `
            <tr>
                <td>${escapeHTML(item.itemName || "N/A")}</td>

                <td>${escapeHTML(item.category || "N/A")}</td>

                <td>
                    <span class="item-status ${String(item.itemType || "").toLowerCase()}">
                        ${escapeHTML(item.itemType || "N/A")}
                    </span>
                    <br>
                    <small>${escapeHTML(item.status || "Active")}</small>
                </td>

                <td>
                    <span class="approval-status ${approval.toLowerCase()}">
                        ${escapeHTML(approval)}
                    </span>
                </td>

                <td>${escapeHTML(item.location || "N/A")}</td>

                <td>
                    <div class="manage-dropdown">
                        <button class="manage-btn" type="button">
                            Manage <span>▼</span>
                        </button>

                        <div class="manage-menu">
                            <button class="approve-btn" data-id="${item._id}">
                                ✓ Approve
                            </button>

                            <button class="reject-btn" data-id="${item._id}">
                                ✕ Reject
                            </button>

                            <button class="view-btn" data-id="${item._id}">
                                View Details
                            </button>
                            <button class="reunited-btn" data-id="${item._id}">
                                ✓ Mark Reunited
                            </button>

                            <button class="delete-btn" data-id="${item._id}">
                                Delete
                            </button>
                        </div>
                    </div>
                </td>
            </tr>
        `;
    }).join("");
}


// UPDATE APPROVAL STATUS IN MONGODB
async function updateApprovalStatus(itemId, newStatus) {
    try {
        const response = await fetch(
            `${API_URL}/admin/reports/${itemId}/approval`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": "Bearer " + token
                },
                body: JSON.stringify({
                    status: newStatus
                })
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Status update failed");
        }

        alert("Report " + newStatus + " successfully!");

        await loadReports();

    } catch (error) {
        console.log("Approval Error:", error);
        alert(error.message);
    }
}
// UPDATE ITEM STATUS
async function updateItemStatus(itemId, newStatus) {
    try {
        const response = await fetch(
            `${API_URL}/admin/reports/${itemId}/status`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": "Bearer " + token
                },
                body: JSON.stringify({
                    status: newStatus
                })
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Status update failed");
        }

        alert("Item marked as " + newStatus + " successfully!");

        await loadReports();

    } catch (error) {
        console.log("Status Error:", error);
        alert(error.message);
    }
}

// DELETE REPORT FROM MONGODB
async function deleteReport(itemId) {
    const confirmDelete = confirm(
        "Are you sure you want to delete this report?"
    );

    if (!confirmDelete) return;

    try {
        const response = await fetch(
            `${API_URL}/admin/reports/${itemId}`,
            {
                method: "DELETE",
                headers: {
                    "Authorization": "Bearer " + token
                }
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Delete failed");
        }

        alert("Report deleted successfully!");

        await loadReports();

    } catch (error) {
        console.log("Delete Error:", error);
        alert(error.message);
    }
}


// TABLE BUTTONS
reportsTable.addEventListener("click", function(event) {

    const manageButton = event.target.closest(".manage-btn");

    if (manageButton) {
        const currentDropdown = manageButton.closest(".manage-dropdown");

        document.querySelectorAll(".manage-dropdown.open").forEach(dropdown => {
            if (dropdown !== currentDropdown) {
                dropdown.classList.remove("open");
            }
        });

        currentDropdown.classList.toggle("open");
        return;
    }

    if (!event.target.closest(".manage-dropdown")) {
        document.querySelectorAll(".manage-dropdown.open").forEach(dropdown => {
            dropdown.classList.remove("open");
        });
    }

    const approveButton = event.target.closest(".approve-btn");
    const rejectButton = event.target.closest(".reject-btn");
    const viewButton = event.target.closest(".view-btn");
    const reunitedButton = event.target.closest(".reunited-btn");
    const deleteButton = event.target.closest(".delete-btn");

    if (approveButton) {
        updateApprovalStatus(approveButton.dataset.id, "Approved");
        return;
    }

    if (rejectButton) {
        updateApprovalStatus(rejectButton.dataset.id, "Rejected");
        return;
    }

    if (deleteButton) {
        deleteReport(deleteButton.dataset.id);
        return;
    }
    if (reunitedButton) {
         updateItemStatus(reunitedButton.dataset.id, "Reunited");
         return;
    }
    if (viewButton) {
        const item = reports.find(
            report => String(report._id) === String(viewButton.dataset.id)
        );

        if (!item) {
            alert("Report not found!");
            return;
        }

        const modal = document.getElementById("adminDetailsModal");
        const content = document.getElementById("adminDetailsContent");

        content.innerHTML = `
            <p><strong>Item Name:</strong> ${escapeHTML(item.itemName || "N/A")}</p>
            <p><strong>Category:</strong> ${escapeHTML(item.category || "N/A")}</p>
            <p><strong>Item Type:</strong> ${escapeHTML(item.itemType || "N/A")}</p>
            <p><strong>Item Status:</strong> ${escapeHTML(item.status || "Active")}</p>
            <p><strong>Approval:</strong> ${escapeHTML(item.approvalStatus || "Pending")}</p>
            <p><strong>Location:</strong> ${escapeHTML(item.location || "N/A")}</p>
            <p><strong>Date:</strong> ${escapeHTML(item.itemDate ? new Date(item.itemDate).toLocaleDateString() : "N/A")}</p>
            <p><strong>Description:</strong> ${escapeHTML(item.description || "N/A")}</p>
            <p><strong>Reported By:</strong> ${escapeHTML(item.userId?.fullName || "N/A")}</p>
        `;

        modal.style.display = "flex";
    }
});


// CLOSE DETAILS MODAL
document.getElementById("closeAdminModal").addEventListener("click", function() {
    document.getElementById("adminDetailsModal").style.display = "none";
});


// FILTER
adminFilter.addEventListener("change", displayReports);


// INITIAL LOAD
if (token) {
    loadReports();
}
