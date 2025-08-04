let startTime = null;
let activeTabId = null;
let isActive = false;
let timerInterval = null;

// Initialize the popup
document.addEventListener("DOMContentLoaded", async () => {
  await initializeUI();
});

async function initializeUI() {
  try {
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tabs[0]) {
      updateTabInfo(tabs[0]);

      // Get the stored state
      chrome.runtime.sendMessage({ action: "getState" }, (state) => {
        if (chrome.runtime.lastError) {
          console.error("Error getting state:", chrome.runtime.lastError);
          updateStatus("Error loading state", false);
          return;
        }

        if (state && state.isActive) {
          isActive = true;
          startTime = state.startTime;
          activeTabId = state.activeTabId;
          updateUIForActiveState();
          startTimer();
        } else {
          updateStatus("Ready");
        }
      });
    } else {
      updateStatus("No tab selected", false);
    }
  } catch (error) {
    console.error("Error initializing UI:", error);
    updateStatus("Error initializing", false);
  }

  // Set up button listeners
  document
    .getElementById("toggleActive")
    .addEventListener("click", toggleActiveState);
  document.getElementById("settings").addEventListener("click", openSettings);
}

function updateTabInfo(tab) {
  const tabName = document.getElementById("tab-name");
  tabName.textContent = tab.title || "Unnamed Tab";
  tabName.title = tab.url || "";
  activeTabId = tab.id;
}

function updateStatus(message, isSuccess = true) {
  const statusDot = document.getElementById("status-dot");
  const statusText = document.getElementById("status-text");

  statusDot.style.backgroundColor = isSuccess
    ? "var(--success-color)"
    : "var(--error-color)";
  statusText.textContent = message;
}

function startTimer() {
  if (!startTime) startTime = Date.now();
  updateTimer();
  if (timerInterval) clearInterval(timerInterval);
  timerInterval = setInterval(updateTimer, 1000);
}

function stopTimer() {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
  startTime = null;
  const timeActive = document.getElementById("time-active");
  timeActive.textContent = "0m 0s";
}

function updateTimer() {
  if (!startTime) return;
  const timeActive = document.getElementById("time-active");
  const elapsedTime = Date.now() - startTime;
  const minutes = Math.floor(elapsedTime / 60000);
  const seconds = Math.floor((elapsedTime % 60000) / 1000);
  timeActive.textContent = `${minutes}m ${seconds}s`;
}

function updateUIForActiveState() {
  const button = document.getElementById("toggleActive");
  const buttonText = document.getElementById("button-text");
  const buttonIcon = button.querySelector(".button-icon");

  button.classList.add("active");
  buttonText.textContent = "Stop";
  buttonIcon.textContent = "⬛";
  updateStatus("Tab keeping active");
}

function updateUIForInactiveState() {
  const button = document.getElementById("toggleActive");
  const buttonText = document.getElementById("button-text");
  const buttonIcon = button.querySelector(".button-icon");

  button.classList.remove("active");
  buttonText.textContent = "Keep Tab Active";
  buttonIcon.textContent = "▶";
  updateStatus("Ready");
}

function toggleActiveState() {
  const button = document.getElementById("toggleActive");
  button.disabled = true;

  if (!isActive) {
    chrome.runtime.sendMessage(
      {
        action: "startKeepAlive",
        tabId: activeTabId,
      },
      (response) => {
        button.disabled = false;
        if (response && response.success) {
          isActive = true;
          startTime = Date.now();
          updateUIForActiveState();
          startTimer();
        } else {
          showFeedback("Failed to activate tab keeper", "error");
        }
      }
    );
  } else {
    chrome.runtime.sendMessage({ action: "stopKeepAlive" }, (response) => {
      button.disabled = false;
      if (response && response.success) {
        isActive = false;
        updateUIForInactiveState();
        stopTimer();
      } else {
        showFeedback("Failed to stop tab keeper", "error");
      }
    });
  }
}

function showFeedback(message, type) {
  const feedback = document.getElementById("feedback");
  feedback.textContent = message;
  feedback.className = "feedback-container " + type;

  setTimeout(() => {
    feedback.textContent = "";
    feedback.className = "feedback-container";
  }, 3000);
}

function openSettings() {
  showFeedback("Settings coming soon!", "success");
}
