chrome.sidePanel
  .setPanelBehavior({ openPanelOnActionClick: true })
  .catch((error) => console.error(error));

chrome.contextMenus.onClicked.addListener(genericOnClick);


// A generic onclick callback function.
async function genericOnClick(info,tab) {
if (info.menuItemId === 'verify-claims-menu' && info.selectionText) {
    console.log("Starting verification for:", info.selectionText);

    try {
        await chrome.sidePanel.open({ windowId: tab.windowId });
        chrome.storage.local.set({ isLoading: true });
      // 3. Call your FastAPI Endpoint
      const response = await fetch('http://127.0.0.1:8000/verify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ content: info.selectionText , user_id: "default" })
      });

      if (!response.ok) {
        const errordata = await response.json();
        console.error("Error response from server:", errordata);
        chrome.runtime.sendMessage({ action: "failure", data: errordata.detail });
        throw new Error(`Server responded with ${response.status} and reason: ${errordata.detail}`);
      }

      const data = await response.json();
      console.log("Verification successful:", data);
      console.log("Saving to storage:", data);

      // 4. Update storage ONLY after success
      updateStorage(data);

      // Optional: Send results back to a popup or content script to show the user
      // chrome.tabs.sendMessage(tab.id, { action: "showResults", data: data });

    } catch (error) {
      console.error("Verification failed:", error);
      // Optional: Notify user of the error
    } finally {
      chrome.storage.local.set({ isLoading: false });
  }
}
};
chrome.runtime.onInstalled.addListener(function () {
  chrome.contextMenus.create(
    { title: 'Verify', contexts:["selection"],id: 'verify-claims-menu' },
    function () {
      if (chrome.runtime.lastError) {
        console.log('Got expected error: ' + chrome.runtime.lastError.message);
      }
    }
  );
});

function updateStorage(data) {

    chrome.storage.local.set({ lastResult: data }); 
  chrome.storage.local.get(["verificationNumber"], (result) => {
    let currentNumber = result.verificationNumber ?? 5;
    currentNumber -= 1;
    chrome.storage.local.set({ verificationNumber: currentNumber }, () => {
      console.log("Verification number updated to " + currentNumber);
    });
  });
}
