const { app, BrowserWindow, ipcMain, dialog } = require('electron');
import * as path from 'path';
import { alignImages, AlignmentResult, AlignmentMethod } from './imageAligner';

let mainWindow: typeof BrowserWindow | null = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    webPreferences: {
      preload: path.join(__dirname, '../preload/preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'));

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// IPC Handlers
ipcMain.handle('dialog:openFile', async () => {
  if (!mainWindow) return null;

  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openFile'],
    filters: [
      { name: 'Images', extensions: ['png', 'jpg', 'jpeg', 'bmp', 'tiff'] },
      { name: 'All Files', extensions: ['*'] }
    ]
  });

  if (result.canceled) {
    return null;
  }

  return result.filePaths[0];
});

ipcMain.handle('dialog:saveFile', async () => {
  if (!mainWindow) return null;

  const result = await dialog.showSaveDialog(mainWindow, {
    defaultPath: 'aligned_image.png',
    filters: [
      { name: 'PNG', extensions: ['png'] },
      { name: 'JPEG', extensions: ['jpg', 'jpeg'] },
      { name: 'All Files', extensions: ['*'] }
    ]
  });

  if (result.canceled) {
    return null;
  }

  return result.filePath;
});

ipcMain.handle('image:align', async (_event, params: {
  referencePath: string;
  targetPath: string;
  method: AlignmentMethod;
  minMatches: number;
  ratioThreshold: number;
}) => {
  try {
    const result = await alignImages(
      params.referencePath,
      params.targetPath,
      params.method,
      params.minMatches,
      params.ratioThreshold
    );
    return result;
  } catch (error: any) {
    return {
      success: false,
      error: error.message
    };
  }
});

ipcMain.handle('image:save', async (_event, sourcePath: string, destinationPath: string) => {
  try {
    const fs = require('fs');
    fs.copyFileSync(sourcePath, destinationPath);
    return { success: true };
  } catch (error: any) {
    return {
      success: false,
      error: error.message
    };
  }
});
