// Background script to handle tab keeping and state management
let keepAliveInterval = null;
let activeTabId = null;

// Listen for messages from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  switch (request.action) {
    case "startKeepAlive":
      handleStartKeepAlive(request.tabId, sendResponse);
      break;
    case "stopKeepAlive":
      handleStopKeepAlive(sendResponse);
      break;
    case "getState":
      handleGetState(sendResponse);
      break;
  }
  return true; // Keep message channel open for async response
});

async function handleStartKeepAlive(tabId, sendResponse) {
  try {
    // Ensure the content script is injected
    await ensureContentScriptInjected(tabId);

    activeTabId = tabId;
    chrome.storage.local.set(
      {
        isActive: true,
        startTime: Date.now(),
        activeTabId: tabId,
      },
      () => {
        if (!keepAliveInterval) {
          startInterval();
        }
        sendResponse({ success: true });
      }
    );
  } catch (error) {
    console.error("Error starting keep alive:", error);
    sendResponse({ success: false, error: error.message });
  }
}

function handleStopKeepAlive(sendResponse) {
  stopInterval();
  chrome.storage.local.set(
    {
      isActive: false,
      startTime: null,
      activeTabId: null,
    },
    () => {
      sendResponse({ success: true });
    }
  );
}

function handleGetState(sendResponse) {
  chrome.storage.local.get(
    ["isActive", "startTime", "activeTabId"],
    (result) => {
      if (result.isActive && result.activeTabId) {
        chrome.tabs.get(result.activeTabId, async (tab) => {
          if (chrome.runtime.lastError) {
            handleStopKeepAlive(() => {
              sendResponse({ isActive: false });
            });
          } else {
            if (!keepAliveInterval) {
              try {
                await ensureContentScriptInjected(result.activeTabId);
                startInterval();
              } catch (error) {
                console.error("Error re-initializing keep alive:", error);
              }
            }
            sendResponse(result);
          }
        });
      } else {
        sendResponse(result);
      }
    }
  );
}

async function ensureContentScriptInjected(tabId) {
  try {
    // Check if we can communicate with the content script
    await chrome.tabs.sendMessage(tabId, { action: "ping" });
  } catch (error) {
    // If communication fails, inject the content script
    await chrome.scripting.executeScript({
      target: { tabId: tabId },
      files: ["content.js"],
    });

    // Wait a bit to ensure the script is initialized
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
}

function startInterval() {
  if (keepAliveInterval) {
    clearInterval(keepAliveInterval);
  }

  keepAliveInterval = setInterval(async () => {
    if (!activeTabId) return;

    try {
      const tab = await chrome.tabs.get(activeTabId);
      if (!tab) {
        throw new Error("Tab not found");
      }

      await chrome.tabs.sendMessage(activeTabId, {
        action: "simulateActivity",
        timestamp: Date.now(),
      });
    } catch (error) {
      console.log("Tab activity error:", error);
      // Don't stop the interval, just log the error
      // The tab might become available again
    }
  }, 1000);
}

function stopInterval() {
  if (keepAliveInterval) {
    clearInterval(keepAliveInterval);
    keepAliveInterval = null;
  }
  activeTabId = null;
}
