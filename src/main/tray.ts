import { Tray, Menu, BrowserWindow, nativeImage } from 'electron';
import * as path from 'path';

let tray: Tray | null = null;

export function createTray(mainWindow: BrowserWindow): Tray {
  // Create a simple 16x16 tray icon (colored circle)
  const icon = nativeImage.createEmpty();
  // Use a template image for macOS menu bar
  const size = 16;
  const canvas = Buffer.alloc(size * size * 4);
  // Draw a simple blue circle
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = x - size / 2;
      const dy = y - size / 2;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const idx = (y * size + x) * 4;
      if (dist < size / 2 - 1) {
        canvas[idx] = 59;     // R
        canvas[idx + 1] = 130; // G
        canvas[idx + 2] = 246; // B
        canvas[idx + 3] = 255; // A
      } else {
        canvas[idx + 3] = 0; // transparent
      }
    }
  }

  const trayIcon = nativeImage.createFromBuffer(canvas, {
    width: size,
    height: size,
  });

  tray = new Tray(trayIcon);
  tray.setToolTip('Weather Tracker');

  const contextMenu = Menu.buildFromTemplate([
    {
      label: 'Show Weather Tracker',
      click: () => {
        mainWindow.show();
        mainWindow.focus();
      },
    },
    {
      label: 'Refresh Forecast',
      click: () => {
        mainWindow.webContents.send('refresh-forecast');
      },
    },
    { type: 'separator' },
    {
      label: 'Quit',
      click: () => {
        mainWindow.destroy();
        require('electron').app.quit();
      },
    },
  ]);

  tray.setContextMenu(contextMenu);

  tray.on('click', () => {
    mainWindow.show();
    mainWindow.focus();
  });

  return tray;
}

export function updateTrayIcon(rating: 'Great' | 'OK' | 'Poor'): void {
  if (!tray) return;

  const size = 16;
  const canvas = Buffer.alloc(size * size * 4);
  const colors = {
    Great: [34, 197, 94],   // green
    OK: [234, 179, 8],      // yellow
    Poor: [239, 68, 68],    // red
  };
  const [r, g, b] = colors[rating];

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = x - size / 2;
      const dy = y - size / 2;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const idx = (y * size + x) * 4;
      if (dist < size / 2 - 1) {
        canvas[idx] = r;
        canvas[idx + 1] = g;
        canvas[idx + 2] = b;
        canvas[idx + 3] = 255;
      } else {
        canvas[idx + 3] = 0;
      }
    }
  }

  const icon = nativeImage.createFromBuffer(canvas, {
    width: size,
    height: size,
  });
  tray.setImage(icon);
}
