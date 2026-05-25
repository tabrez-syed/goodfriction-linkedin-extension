export default defineBackground(() => {
  chrome.runtime.onInstalled.addListener((details) => {
    if (details.reason === 'install') {
      chrome.tabs.create({ url: chrome.runtime.getURL('onboarding.html') });
    }
  });

  chrome.runtime.onMessage.addListener((message, sender) => {
    if (message.type === 'CELEBRATE' && sender.tab?.id) {
      const params = new URLSearchParams({
        minutes: String(message.minutes ?? 0),
        page: String(message.page ?? 1),
      });
      chrome.tabs.update(sender.tab.id, {
        url: chrome.runtime.getURL(`celebration.html?${params}`),
      });
    }
  });
});
