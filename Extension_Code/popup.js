const resultsContainer = document.getElementById('results-list');
const numberEl = document.getElementById('number');
const loaderEl = document.getElementById('loader');
const errorEl = document.getElementById('error-message');



// Helper to get colors based on verdict
function getVerdictStyle(verdict) {
  const v = verdict.toLowerCase();
  if (v === 'true') return { color: '#1e8e3e', label: 'VERDICT: TRUE' };
  if (v === 'false') return { color: '#d93025', label: 'VERDICT: FALSE' };
  if (v === 'mixed') return { color: '#1967d2', label: 'VERDICT: MIXED' };
  return { color: '#5f6368', label: 'VERDICT: UNKNOWN' };
}

function renderResults(data) {
  if (!data || !data.results) return;
  resultsContainer.innerHTML = ''; // Clear placeholder

  data.results.forEach(item => {
    const style = getVerdictStyle(item.verdict);
    const card = document.createElement('div');
    card.className = 'claim-card';
    card.style.borderLeftColor = style.color; // Dynamic border color!

// Build the sources HTML if they exist
const sourcesHtml = item.sources && item.sources.length > 0 
  ? `
    <div class="sources-list">
      <span class="sources-label">Sources:</span>
      ${item.sources.map(src => `
        <a href="${src.url}" class="source-link" target="_blank" title="${src.title}">
          ${src.title}
        </a>
      `).join('')}
    </div>
  ` 
  : '';

card.innerHTML = `
  <div class="verdict" style="color: ${style.color}">${style.label}</div>
  <div class="claim-text">${item.claim}</div>
  <div class="summary-text">${item.summary}</div>
  
  <div class="score-container">
    Confidence Score: <strong>${item.confidence_score}%</strong>
  </div>

  ${sourcesHtml}
`;
    resultsContainer.appendChild(card);
  });
}
// Global listener to ensure all <a> tags open in a new tab
document.addEventListener('click', function (e) {
  if (e.target.tagName === 'A' && e.target.href) {
    chrome.tabs.create({ url: e.target.href });
    e.preventDefault();
  }
});
// Listen for storage changes
chrome.storage.onChanged.addListener((changes) => {
    console.log("Storage changed:", changes);
  if (changes.lastResult) renderResults(changes.lastResult.newValue);
  if (changes.isLoading) {
    loaderEl.style.display = changes.isLoading.newValue ? 'block' : 'none';
  }
  if (changes.verificationNumber) {
    numberEl.textContent = changes.verificationNumber.newValue;
  }
});
// Message listener for failure notifications
chrome.runtime.onMessage.addListener((message) => {
    if (message.action === "failure") {
        console.log("Updating error message:", message.data);
        errorEl.textContent = message.data;
    }
});

// Initial Load
(async function init() {
  // 1. Pull authoritative data from backend
  console.log("Syncing verification number from backend...");
  await syncVerificationNumber();

  // 2. Then load UI from storage (cached state)
  chrome.storage.local.get(
    ["lastResult", "verificationNumber", "isLoading"],
    (res) => {
      if (res.lastResult) renderResults(res.lastResult);
      if (res.verificationNumber !== undefined) {
        numberEl.textContent = res.verificationNumber;
      }
      loaderEl.style.display = res.isLoading ? 'block' : 'none';
    }
  );
})();

async function syncVerificationNumber() {
  try {
    const res = await fetch("http://127.0.0.1:8000/verifications?user_id=default");

    if (!res.ok) throw new Error("Failed to fetch /me");

    const data = await res.json();

    if (typeof data.verifications === "number") {
      chrome.storage.local.set({
        verificationNumber: data.verifications
      });
    }
  } catch (err) {
    console.error("Failed to sync verification number:", err);
    // fallback: UI will still render last cached value
  }
}

