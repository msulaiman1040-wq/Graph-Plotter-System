async function register() {
  const username = document.getElementById("newUser").value.trim();
  const email = document.getElementById("newEmail").value.trim();
  const password = document.getElementById("newPass").value;
  const message = document.getElementById("message");

  if (!username || !email || !password) {
    message.textContent = "Please complete all fields.";
    return;
  }

  try {
    const data = await apiRequest("/auth/register", {
      method: "POST",
      body: JSON.stringify({ username, email, password })
    });

    saveAuth(data);
    window.location.href = "dashboard.html";
  } catch (error) {
    message.textContent = error.message;
  }
}
