// Content script to handle activity simulation
let lastActivityTime = Date.now();

// Listen for messages from the background script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "ping") {
    // Respond to ping to confirm content script is loaded
    sendResponse({ status: "ok" });
    return true;
  }
  if (request.action === "simulateActivity") {
    simulateActivity();
    sendResponse({ status: "ok" });
    return true;
  }
});

function simulateActivity() {
  try {
    // Create and dispatch a mousemove event
    const event = new MouseEvent("mousemove", {
      view: window,
      bubbles: true,
      cancelable: true,
      clientX: Math.random() * window.innerWidth,
      clientY: Math.random() * window.innerHeight,
    });

    document.dispatchEvent(event);

    // Update video elements if they exist
    const videos = document.getElementsByTagName("video");
    for (const video of videos) {
      // Prevent auto-pause
      video.addEventListener(
        "pause",
        function () {
          if (!video.ended && !video.error) {
            video.play().catch(() => {});
          }
        },
        { once: true }
      );

      // Signal activity on the video element
      video.dispatchEvent(new Event("mousemove"));
      video.dispatchEvent(new Event("timeupdate"));
    }

    // Simulate user interaction with the page
    window.dispatchEvent(new Event("focus"));
    document.dispatchEvent(new Event("visibilitychange"));

    // Update last activity time
    lastActivityTime = Date.now();
  } catch (error) {
    console.error("Error simulating activity:", error);
  }
}
