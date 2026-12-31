
const claimsList = document.getElementById("myClaimsList");
const emptyState = document.getElementById("claimsEmptyState");

async function displayClaims() {
    const token = localStorage.getItem("campusFindToken");

    if (!token) {
        window.location.replace("login.html");
        return;
    }

    try {
        const response = await fetch("http://localhost:3000/my-claims", {
            method: "GET",
            headers: {
                "Authorization": "Bearer " + token
            }
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Unable to load claims");
        }

        const claims = result.claims || [];

        // Update summary counts
        document.getElementById("totalClaims").textContent = claims.length;

        document.getElementById("pendingClaims").textContent =
            claims.filter(claim => claim.status === "Pending").length;

        document.getElementById("approvedClaims").textContent =
            claims.filter(claim => claim.status === "Approved").length;

        document.getElementById("rejectedClaims").textContent =
            claims.filter(claim => claim.status === "Rejected").length;

        // Clear old data
        claimsList.innerHTML = "";

        if (claims.length === 0) {
            emptyState.hidden = false;
            return;
        }

        emptyState.hidden = true;

        claims.forEach(claim => {
            const card = document.createElement("div");
            card.className = "claim-card";

            const itemName = document.createElement("h3");
            itemName.textContent =
                claim.itemId?.itemName || "Item no longer available";

            const claimId = document.createElement("p");
            claimId.textContent = "Claim ID: " + claim._id;

            const message = document.createElement("p");
            message.textContent =
                "Your Message: " + claim.claimMessage;

            const status = document.createElement("span");
            status.className =
                "claim-status " + claim.status.toLowerCase();

            status.textContent = claim.status;

            card.appendChild(itemName);
            card.appendChild(claimId);
            card.appendChild(message);
            card.appendChild(status);

            claimsList.appendChild(card);
        });

    } catch (error) {
        console.error("My Claims Error:", error);
        claimsList.textContent =
            "Unable to load claims. Please try again.";
    }
}

displayClaims();
