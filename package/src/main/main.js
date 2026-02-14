const { app, BrowserWindow, Menu } = require('electron');
const path = require('path');
const url = require('url');

function createWindow() {
  // 创建浏览器窗口
  const mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    frame: true,
    title: '星穹竞技场',
    icon: path.join(__dirname, '../renderer/assets/icons/icon.png'),
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    }
  });

  // 加载应用
  mainWindow.loadURL(url.format({
    pathname: path.join(__dirname, '../renderer/index.html'),
    protocol: 'file:',
    slashes: true
  }));

  // 打开开发者工具（开发调试使用）
  // mainWindow.webContents.openDevTools();

  // 窗口关闭时的处理
  mainWindow.on('closed', function () {
    // 由于使用了 const 声明，不需要手动设置为 null
  });
}

// 应用就绪时创建窗口
app.whenReady().then(() => {
  createWindow();

  // 在macOS上，点击dock图标重新创建窗口
  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

// 关闭所有窗口时退出应用（Windows & Linux）
app.on('window-all-closed', function () {
  if (process.platform !== 'darwin') app.quit();
});
