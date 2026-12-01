document.addEventListener("DOMContentLoaded", () => {

    // ==========================================
    // FertiAI Authentication
    // Handles Login and Signup using Node.js API
    // ==========================================

    const loginForm = document.getElementById("loginForm");
    const signupForm = document.getElementById("signupForm");

    const API_URL = "http://localhost:5000/api/auth";
    const AUTH_KEY = "fertiai_authenticated";


    // ==========================================
    // Utility Functions
    // ==========================================

    function showMessage(form, message, type = "error") {

        let messageBox = form.querySelector(".auth-message");

        if (!messageBox) {
            messageBox = document.createElement("div");
            messageBox.className = "auth-message";
            messageBox.setAttribute("role", "alert");

            form.prepend(messageBox);
        }

        messageBox.textContent = message;

        messageBox.style.padding = "12px 15px";
        messageBox.style.marginBottom = "15px";
        messageBox.style.borderRadius = "8px";
        messageBox.style.fontSize = "14px";

        if (type === "success") {
            messageBox.style.backgroundColor = "#dcfce7";
            messageBox.style.color = "#166534";
        } else {
            messageBox.style.backgroundColor = "#fee2e2";
            messageBox.style.color = "#991b1b";
        }
    }


    function clearMessage(form) {

        const messageBox = form.querySelector(".auth-message");

        if (messageBox) {
            messageBox.remove();
        }
    }


    // ==========================================
    // Password Visibility Toggle
    // ==========================================

    document.querySelectorAll(".toggle-password").forEach(button => {

        button.addEventListener("click", () => {

            const targetId = button.dataset.target;

            const input = targetId
                ? document.getElementById(targetId)
                : button.parentElement.querySelector("input");

            if (!input) return;

            const isPassword = input.type === "password";

            input.type = isPassword ? "text" : "password";

            button.setAttribute(
                "aria-label",
                isPassword ? "Hide password" : "Show password"
            );

        });

    });


    // ==========================================
    // Signup Form
    // ==========================================

    if (signupForm) {

        signupForm.addEventListener("submit", async event => {

            event.preventDefault();

            clearMessage(signupForm);

            const name = document.getElementById("name").value.trim();

            const email = document.getElementById("email")
                .value.trim().toLowerCase();

            const password = document.getElementById("password").value;

            const confirmPassword =
                document.getElementById("confirmPassword").value;

            const terms = document.getElementById("terms");


            // Required field validation

            if (!name || !email || !password || !confirmPassword) {
                showMessage(signupForm, "Please fill in all required fields.");
                return;
            }


            // Email validation

            const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

            if (!emailPattern.test(email)) {
                showMessage(signupForm, "Please enter a valid email address.");
                return;
            }


            // Password validation

            if (password.length < 8) {
                showMessage(signupForm, "Password must contain at least 8 characters.");
                return;
            }

            if (password !== confirmPassword) {
                showMessage(signupForm, "Passwords do not match.");
                return;
            }

            if (terms && !terms.checked) {
                showMessage(signupForm, "Please accept the Terms and Conditions.");
                return;
            }


            // Disable submit button

            const submitButton = signupForm.querySelector(
                'button[type="submit"]'
            );

            const originalText = submitButton?.textContent;

            if (submitButton) {
                submitButton.disabled = true;
                submitButton.textContent = "Creating Account...";
            }


            try {

                // Send registration data to backend

                const response = await fetch(`${API_URL}/register`, {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        name,
                        email,
                        password
                    })
                });

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Registration failed.");
                }


                showMessage(
                    signupForm,
                    "Account created successfully! Redirecting to login...",
                    "success"
                );

                signupForm.reset();

                setTimeout(() => {
                    window.location.href = "login.html";
                }, 1500);


            } catch (error) {

                console.error("Signup error:", error);

                showMessage(
                    signupForm,
                    error.message || "Unable to create account. Please try again."
                );

            } finally {

                if (submitButton) {
                    submitButton.disabled = false;
                    submitButton.textContent = originalText;
                }

            }

        });

    }


    // ==========================================
    // Login Form
    // ==========================================

    if (loginForm) {

        loginForm.addEventListener("submit", async event => {

            event.preventDefault();

            clearMessage(loginForm);

            const email = document.getElementById("email")
                .value.trim().toLowerCase();

            const password = document.getElementById("password").value;

            const rememberMe = document.getElementById("rememberMe");


            if (!email || !password) {
                showMessage(loginForm, "Please enter your email and password.");
                return;
            }


            // Disable submit button

            const submitButton = loginForm.querySelector(
                'button[type="submit"]'
            );

            const originalText = submitButton?.textContent;

            if (submitButton) {
                submitButton.disabled = true;
                submitButton.textContent = "Signing In...";
            }


            try {

                // Send login credentials to backend

                const response = await fetch(`${API_URL}/login`, {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        email,
                        password
                    })
                });

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Login failed.");
                }


                // Create login session

                const session = {
                    id: data.user.id,
                    name: data.user.name,
                    email: data.user.email,
                    loginTime: new Date().toISOString()
                };


                // Save session

                if (rememberMe && rememberMe.checked) {

                    localStorage.setItem(
                        AUTH_KEY,
                        JSON.stringify(session)
                    );

                } else {

                    sessionStorage.setItem(
                        AUTH_KEY,
                        JSON.stringify(session)
                    );

                }


                showMessage(
                    loginForm,
                    "Login successful! Redirecting...",
                    "success"
                );

                setTimeout(() => {
                    window.location.href = "dashboard.html";
                }, 1000);


            } catch (error) {

                console.error("Login error:", error);

                showMessage(
                    loginForm,
                    error.message || "Unable to login. Please try again."
                );

            } finally {

                if (submitButton) {
                    submitButton.disabled = false;
                    submitButton.textContent = originalText;
                }

            }

        });

    }

});