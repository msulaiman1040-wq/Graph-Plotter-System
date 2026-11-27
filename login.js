async function login() {
  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value;
  const message = document.getElementById("message");

  if (!username || !password) {
    message.textContent = "Please enter your username and password.";
    return;
  }

  try {
    const data = await apiRequest("/auth/login", {
      method: "POST",
      body: JSON.stringify({ username, password })
    });

    saveAuth(data);
    window.location.href = "dashboard.html";
  } catch (error) {
    message.textContent = error.message;
  }
}
