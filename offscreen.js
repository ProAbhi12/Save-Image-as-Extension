// Listen for messages from background.js to perform the conversion
chrome.runtime.onMessage.addListener(async (message) => {
  if (message.target === 'offscreen' && message.type === 'convert-image') {
    const { url, format } = message;
    
    // Fetch and draw the image to a canvas for conversion
    const response = await fetch(url);
    const blob = await response.blob();
    const bitmap = await createImageBitmap(blob);
    
    const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
    const ctx = canvas.getContext('2d');
    
    // Fill white background for JPEG support
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.drawImage(bitmap, 0, 0);
    
    const mimeType = format === 'JPG' ? 'image/jpeg' : `image/${format.toLowerCase()}`;
    const convertedBlob = await canvas.convertToBlob({ type: mimeType, quality: 0.9 });
    
    // Convert blob to base64 manually to ensure correct prefix
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64data = reader.result;
      // Replace the prefix with the correct mime type
      const finalDataUrl = base64data.replace(/^data:image\/[^;]+;base64,/, `data:${mimeType};base64,`);
      chrome.runtime.sendMessage({
        type: 'download-image',
        dataUrl: finalDataUrl,
        filename: `image.${format.toLowerCase()}`
      });
    };
    reader.readAsDataURL(convertedBlob);
  }
});
