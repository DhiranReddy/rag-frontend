'use client';
import { useEffect } from 'react';

export default function DisableInspect() {
  useEffect(() => {
    if (typeof window === 'undefined') return;

    // 1. Disable Right-Click Context Menu
    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
    };

    // 2. Disable DevTools Keyboard Shortcuts
    const handleKeyDown = (e: KeyboardEvent) => {
      // Disable F12 key
      if (e.key === 'F12') {
        e.preventDefault();
        return;
      }

      // Detect Platform (macOS uses Cmd/Opt, Windows/Linux uses Ctrl/Shift)
      const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
      const metaOrCtrl = isMac ? e.metaKey : e.ctrlKey;

      // Disable Cmd+Opt+I / Ctrl+Shift+I (Inspect)
      // Disable Cmd+Opt+J / Ctrl+Shift+J (Console)
      // Disable Cmd+Opt+C / Ctrl+Shift+C (Select Element)
      if (metaOrCtrl && e.shiftKey && (e.key === 'i' || e.key === 'I' || e.key === 'j' || e.key === 'J' || e.key === 'c' || e.key === 'C')) {
        e.preventDefault();
        return;
      }

      // Disable Cmd+Opt+U / Ctrl+U (View Source)
      if (metaOrCtrl && (e.key === 'u' || e.key === 'U')) {
        e.preventDefault();
        return;
      }

      // Disable Cmd+S / Ctrl+S (Save Page)
      if (metaOrCtrl && (e.key === 's' || e.key === 'S')) {
        e.preventDefault();
        return;
      }
    };

    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  return null;
}
