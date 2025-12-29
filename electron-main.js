const { app, BrowserWindow, ipcMain } = require("electron");
const { autoUpdater } = require("electron-updater");
const path = require("path");

let win;

function createWindow() {
  win = new BrowserWindow({
    width: 1200,
    height: 800,
    frame: false, // Janela sem bordas para design personalizado
    autoHideMenuBar: true,
    icon: path.join(__dirname, "assets", "VareoIcon.ico"),
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
    }
  });

  win.maximize(); // Inicia maximizado
  
  const indexPath = path.join(__dirname, "dist", "index.html");
  win.loadFile(indexPath).catch(() => win.loadURL("http://localhost:5173"));

  // Verifica se existem atualizações automaticamente ao iniciar
  autoUpdater.checkForUpdatesAndNotify();
}

// --- LOGICA DE TELA CHEIA E JANELA ---
ipcMain.on("set-fullscreen", (event, wantFullscreen) => {
  if (!win) return;
  
  // Se não for passado um valor, inverte o estado atual
  const isCurrentlyFull = win.isFullScreen();
  const targetState = wantFullscreen !== undefined ? wantFullscreen : !isCurrentlyFull;
  
  win.setFullScreen(targetState);
  
  // Opcional: Avisa a interface que o estado mudou
  event.reply("fullscreen-changed", targetState);
});

// Comandos para os botões de fechar, minimizar e maximizar (necessário para frame: false)
ipcMain.on("window-minimize", () => {
  if (win) win.minimize();
});

ipcMain.on("window-maximize", () => {
  if (!win) return;
  if (win.isMaximized()) {
    win.unmaximize();
  } else {
    win.maximize();
  }
});

ipcMain.on("window-close", () => {
  app.quit();
});

ipcMain.handle("imprimir-pedido-silencioso", async () => {
  if (!win) return false;

  return new Promise((resolve) => {
    win.webContents.print(
      {
        silent: true,            // Imprime direto
        printBackground: true,
        margins: { 
          marginType: "none"     // Crucial para o Windows 10 não girar
        },
        pageSize: { 
          width: 76000,          // 76mm em microns
          height: 297000         // Altura máxima da bobina
        }
      },
      (success, failureReason) => {
        if (!success) console.log('Erro de impressão:', failureReason);
        resolve(success);
      }
    );
  });
});

app.whenReady().then(createWindow);

app.on("window-all-closed", () => { 
  if (process.platform !== "darwin") app.quit(); 
});

autoUpdater.on('checking-for-update', () => {
  if(win) win.webContents.send('app_update', { status: 'checking', text: 'Verificando atualizações...' });
});

autoUpdater.on('update-available', () => {
  if(win) win.webContents.send('app_update', { status: 'available', text: 'Nova versão encontrada! Baixando...' });
});

autoUpdater.on('update-not-available', () => {
  if(win) win.webContents.send('app_update', { status: 'not-available', text: 'Sistema atualizado.' });
});

autoUpdater.on('error', (err) => {
  if(win) win.webContents.send('app_update', { status: 'error', text: 'Erro na atualização. Iniciando...' });
});

autoUpdater.on('download-progress', (progressObj) => {
  let log_message = `Baixando: ${Math.round(progressObj.percent)}%`;
  if(win) win.webContents.send('app_update', { status: 'downloading', text: log_message, percent: progressObj.percent });
});

autoUpdater.on('update-downloaded', () => {
  if(win) win.webContents.send('app_update', { status: 'downloaded', text: 'Atualização pronta. Reiniciando...' });
  // Pequeno delay para o usuário ler, depois instala e reinicia
  setTimeout(() => {
    autoUpdater.quitAndInstall();
  }, 2000);
});

// --- IPC PARA INICIAR A VERIFICAÇÃO ---
ipcMain.on('check-for-updates', () => {
  if (app.isPackaged) {
    autoUpdater.checkForUpdates();
  } else {
    // Se estiver em modo de desenvolvimento (localhost), finge que não tem update
    if(win) win.webContents.send('app_update', { status: 'not-available', text: 'Modo DEV: Sem updates.' });
  }
});
