// Listen for messages from the content script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  
  // ACTION 1: Check if this URL is already bookmarked
  if (request.action === "checkStatus") {
  const matchGroupId = sender.tab.url.match(/\/groups\/([^/?#]+)/);
  const groupId = matchGroupId ? matchGroupId[1] : null;
  
  if (!groupId) {
  sendResponse({ isBookmarked: false, isWeak: false });
  return true;
  }
   
  chrome.bookmarks.search({}, (allBookmarks) => {
      const match = allBookmarks.find(b => b.url && b.url.includes(`/groups/${groupId}`));
      
      if (match) {
        chrome.bookmarks.get(match.parentId, (parentFolder) => {
          const weakFolders = ["Marketplace WEAK", "Student Recruit WEAK", "Job WEAK"];
          const isWeak = weakFolders.includes(parentFolder[0].title);
          sendResponse({ isBookmarked: true, isWeak: isWeak });
        });
      } else {
        sendResponse({ isBookmarked: false, isWeak: false });
      }
    });
    return true; // Keep channel open for async response
  }

  // ACTION 2: Save the group and close the tab
  if (request.action === "bookmarkAndClose") {
    const targetFolderName = request.folder;
    const currentUrl = sender.tab.url;
    const currentTitle = sender.tab.title;
    const currentTabId = sender.tab.id;

    chrome.bookmarks.search({ title: targetFolderName }, (folders) => {
      const actualFolder = folders.find(f => !f.url);

      if (actualFolder) {
        chrome.bookmarks.create({
          parentId: actualFolder.id, title: currentTitle, url: currentUrl
        }, () => chrome.tabs.remove(currentTabId));
      } else {
        chrome.bookmarks.create({ title: targetFolderName }, (newFolder) => {
          chrome.bookmarks.create({
            parentId: newFolder.id, title: currentTitle, url: currentUrl
          }, () => chrome.tabs.remove(currentTabId));
        });
      }
    });
  }
});