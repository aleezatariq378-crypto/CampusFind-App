
function checkLogin() {
    const token = localStorage.getItem("campusFindToken");

    if (!token) {
        window.location.replace("login.html");
    }
}

checkLogin();

window.addEventListener("pageshow", function () {
    checkLogin();
});
