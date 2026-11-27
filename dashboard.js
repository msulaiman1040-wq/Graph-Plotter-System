async function loadDashboard() {
  if (!requireAuth()) return;

  const user = JSON.parse(localStorage.getItem("currentUser") || "null");
  document.getElementById("welcome").textContent =
    user ? `Welcome, ${user.username}.` : "Welcome.";

  try {
    const data = await apiRequest("/graphs/stats");

    document.getElementById("graphs").textContent = data.totalGraphs;
    document.getElementById("twoRealRoots").textContent = data.twoRealRoots;
    document.getElementById("oneRealRoot").textContent = data.oneRealRoot;
    document.getElementById("noRealRoots").textContent = data.noRealRoots;
    document.getElementById("lastEquation").textContent = data.lastEquation;
  } catch (error) {
    console.error(error);
  }
}

function logout() {
  clearAuth();
  window.location.href = "index.html";
}

loadDashboard();
