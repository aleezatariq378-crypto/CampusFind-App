
document.addEventListener("DOMContentLoaded", function () {

    const loginTab = document.getElementById("loginTab");
    const signupTab = document.getElementById("signupTab");

    const loginForm = document.getElementById("loginForm");
    const signupForm = document.getElementById("signupForm");

    // Switch to Login
    function showLogin() {
        loginForm.hidden = false;
        signupForm.hidden = true;

        loginTab.classList.add("active");
        signupTab.classList.remove("active");
    }

    // Switch to Sign Up
    function showSignup() {
        loginForm.hidden = true;
        signupForm.hidden = false;

        signupTab.classList.add("active");
        loginTab.classList.remove("active");
    }

    loginTab.addEventListener("click", showLogin);
    signupTab.addEventListener("click", showSignup);


    // REGISTRATION
    signupForm.addEventListener("submit", async function (e) {
        e.preventDefault();

        const message = document.getElementById("signupMessage");
        message.textContent = "Please wait...";

        const fullName = signupForm.elements["full_name"].value.trim();
        const email = signupForm.elements["email"].value.trim();
        const password = signupForm.elements["password"].value;

        try {
            const response = await fetch("http://localhost:3000/register", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    fullName: fullName,
                    email: email,
                    password: password
                })
            });

            const result = await response.json();

            message.textContent = result.message;

            if (response.ok) {
                signupForm.reset();
                showLogin();

                document.getElementById("loginMessage").textContent =
                    "Account created! Please login.";
            }

        } catch (error) {
            console.error("Registration Error:", error);
            message.textContent = "Registration connection error.";
        }
    });


    // LOGIN
    loginForm.addEventListener("submit", async function (e) {
        e.preventDefault();

        const message = document.getElementById("loginMessage");
        message.textContent = "Please wait...";

        const email = loginForm.elements["email"].value.trim();
        const password = loginForm.elements["password"].value;

        try {
            const response = await fetch("http://localhost:3000/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    email: email,
                    password: password
                })
            });

            const result = await response.json();

            message.textContent = result.message;

           if (response.ok) {
    // Save logged-in user information
    localStorage.setItem(
        "campusFindUser",
        JSON.stringify(result.user));
    localStorage.setItem("campusFindToken", result.token);

    window.location.href = "index.html";
}

         }
     
        catch (error) {
    console.error("Registration Error:", error);

    message.textContent = "Error: " + error.message;
}
    });

});
