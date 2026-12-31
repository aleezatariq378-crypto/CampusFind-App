
document.addEventListener("DOMContentLoaded", function () {

    const logoutBtn = document.getElementById("logoutBtn");

    if (logoutBtn) {
        logoutBtn.addEventListener("click", function () {

            localStorage.removeItem("campusFindUser");
            localStorage.removeItem("campusFindToken");

            alert("You have been logged out successfully!");

            window.location.href = "login.html";
        });
    }

});
