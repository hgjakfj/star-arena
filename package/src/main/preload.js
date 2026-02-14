const { contextBridge, ipcRenderer } = require('electron');

// 安全地暴露 API 到渲染进程
contextBridge.exposeInMainWorld('electronAPI', {
  // 平台信息
  platform: process.platform,
  
  // 版本信息
  versions: {
    node: process.versions.node,
    electron: process.versions.electron,
    chrome: process.versions.chrome
  },
  
  // 安全的日志函数
  log: (level, ...args) => {
    const message = args.map(arg => 
      typeof arg === 'object' ? JSON.stringify(arg) : String(arg)
    ).join(' ');
    
    switch(level) {
      case 'error':
        console.error('[Renderer]', message);
        break;
      case 'warn':
        console.warn('[Renderer]', message);
        break;
      default:
        console.log('[Renderer]', message);
    }
  }
});

console.log('Preload script loaded successfully');
