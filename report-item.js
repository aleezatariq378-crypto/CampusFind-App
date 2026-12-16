
const reportForm = document.getElementById("reportItemForm");

reportForm.addEventListener("submit", async function (e) {
    e.preventDefault();

    // Get logged-in user
    const savedUser = localStorage.getItem("campusFindUser");

    if (!savedUser) {
        alert("Please login first to submit a report.");
        window.location.href = "login.html";
        return;
    }

    const user = JSON.parse(savedUser);

    const itemName = document.getElementById("itemName").value.trim();
    const itemType = document.getElementById("itemType").value;
    const category = document.getElementById("itemCategory").value;
    const location = document.getElementById("itemLocation").value.trim();
    const itemDate = document.getElementById("itemDate").value;
    const description = document.getElementById("itemDescription").value.trim();
    const imageInput = document.getElementById("itemImage");

    const submitButton = reportForm.querySelector(
        'button[type="submit"]'
    );

    // Image upload will be connected separately
    if (imageInput.files.length > 0) {
        alert("Item photo upload will be available in the next step. Your report details can still be submitted.");
    }

    const newItem = {
        itemName: itemName,
        itemType: itemType,
        category: category,
        location: location,
        itemDate: itemDate,
        description: description,
        imagePath: ""
    };

    try {
        submitButton.disabled = true;
        submitButton.textContent = "Submitting...";

        const response = await fetch("http://localhost:3000/report-item", {
            method: "POST",
            headers: {
    "Content-Type": "application/json",
    "Authorization": "Bearer " + localStorage.getItem("campusFindToken")
},
body: JSON.stringify(newItem)
        });

        const result = await response.json();

        if (!response.ok) {
            alert(result.message || "Report submission failed.");
            return;
        }

        alert("Your report has been submitted successfully!");

        reportForm.reset();

    } catch (error) {
        console.error("Report Error:", error);
        alert("Connection error. Please check whether the server is running.");
    } finally {
        submitButton.disabled = false;
        submitButton.textContent = "Submit Report";
    }
});
