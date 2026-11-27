const statusElement = document.getElementById("status");
const urlElement = document.getElementById("url");
const resultElement = document.getElementById("result");
const riskElement = document.getElementById("risk");
const summaryElement = document.getElementById("summary");
const recommendationElement = document.getElementById("recommendation");
const backendInput = document.getElementById("backend");
const tokenInput = document.getElementById("token");
const analyzeButton = document.getElementById("analyze");

let activeUrl = "";

async function getSettings() {
  return chrome.storage.local.get({
    backendUrl: "http://localhost:8081",
    token: "",
  });
}

async function loadActiveUrl() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  activeUrl = tab?.url || "";
  urlElement.textContent = activeUrl || "No active web URL";
  if (!activeUrl || !/^https?:\/\//i.test(activeUrl)) {
    statusElement.textContent = "Only HTTP and HTTPS pages can be analyzed.";
    analyzeButton.disabled = true;
  }
}

function showLocalWarning(url) {
  try {
    const host = new URL(url).hostname;
    if (host === "localhost" || host === "127.0.0.1" || /^10\.|^192\.168\.|^172\.(1[6-9]|2\d|3[0-1])\./.test(host)) {
      statusElement.textContent = "Local/private URL: this was not fetched or opened by the backend.";
    }
  } catch {
    // Ignore malformed URLs; the backend will validate them.
  }
}

async function analyze() {
  if (!activeUrl) return;
  showLocalWarning(activeUrl);

  const settings = await getSettings();
  if (!settings.token) {
    statusElement.textContent = "Add a JWT token in Backend connection, then analyze again.";
    document.getElementById("settings").open = true;
    return;
  }

  statusElement.textContent = "Analyzing...";
  analyzeButton.disabled = true;

  try {
    const response = await fetch(`${settings.backendUrl.replace(/\/$/, "")}/api/scans`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${settings.token}`,
      },
      body: JSON.stringify({ url: activeUrl }),
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(text || `Backend returned HTTP ${response.status}`);
    }

    const data = await response.json();
    const classification = (data.classification || "UNKNOWN").toUpperCase();
    riskElement.textContent = `${classification} - Risk ${data.riskScore ?? "unknown"} / 100`;
    riskElement.className = `risk ${classification.toLowerCase()}`;
    summaryElement.textContent = data.summaryText || "No security summary was returned.";
    recommendationElement.textContent = data.recommendation || "Review this URL carefully before continuing.";
    resultElement.hidden = false;
    statusElement.textContent = "Analysis complete";
  } catch (error) {
    statusElement.textContent = `Analysis failed: ${error.message}`;
  } finally {
    analyzeButton.disabled = false;
  }
}

document.getElementById("save").addEventListener("click", async () => {
  await chrome.storage.local.set({
    backendUrl: backendInput.value.trim().replace(/\/$/, ""),
    token: tokenInput.value.trim(),
  });
  statusElement.textContent = "Backend connection saved.";
});

analyzeButton.addEventListener("click", analyze);

(async () => {
  const settings = await getSettings();
  backendInput.value = settings.backendUrl;
  tokenInput.value = settings.token;
  await loadActiveUrl();
})();
