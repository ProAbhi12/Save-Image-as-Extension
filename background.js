chrome.runtime.onInstalled.addListener(() => {
  const formats = ['PNG', 'JPG', 'WebP'];
  
  formats.forEach(format => {
    chrome.contextMenus.create({
      id: `save-as-${format.toLowerCase()}`,
      title: `Save image as ${format}`,
      contexts: ['image']
    });
  });
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId.startsWith('save-as-')) {
    const format = info.menuItemId.replace('save-as-', '');
    
    // Create offscreen document if not exists
    if (!(await chrome.offscreen.hasDocument())) {
      await chrome.offscreen.createDocument({
        url: 'offscreen.html',
        reasons: ['BLOBS'],
        justification: 'Convert image to requested format'
      });
    }

    // Tell the offscreen document to process the image
    chrome.runtime.sendMessage({
      target: 'offscreen',
      type: 'convert-image',
      url: info.srcUrl,
      format: format
    });
  }
});

// Handle download after conversion
chrome.runtime.onMessage.addListener((message) => {
  if (message.type === 'download-image') {
    chrome.downloads.download({
      url: message.dataUrl,
      filename: message.filename,
      saveAs: true
    });
  }
});
