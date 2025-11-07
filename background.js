chrome.action.onClicked.addListener(() => {
  const width = 360;
  const height = 700;
  const top = 50;
  const left = Math.max(0, screen.availWidth - width - 20); // push to right edge

  chrome.windows.create({
    url: chrome.runtime.getURL('popup.html'), // your UI file
    type: 'popup',
    width,
    height,
    top,
    left,
    focused: true
  });
});
