// Suppress Chrome extension errors in development
if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
  const originalError = console.error;
  console.error = (...args: any[]) => {
    const message = args[0]?.toString() || '';
    if (
      message.includes('chrome.runtime.sendMessage') ||
      message.includes('chrome-extension://') ||
      message.includes('Extension context invalidated')
    ) {
      // Silently ignore Chrome extension errors
      return;
    }
    originalError.apply(console, args);
  };

  window.addEventListener('error', (event) => {
    if (
      event.message?.includes('chrome.runtime.sendMessage') ||
      event.message?.includes('chrome-extension://')
    ) {
      event.preventDefault();
      event.stopPropagation();
    }
  });

  window.addEventListener('unhandledrejection', (event) => {
    if (
      event.reason?.message?.includes('chrome.runtime.sendMessage') ||
      event.reason?.message?.includes('chrome-extension://')
    ) {
      event.preventDefault();
    }
  });
}


