import { resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  app,
  BrowserWindow,
  ipcMain,
  type IpcMainInvokeEvent,
  net,
  protocol,
  session,
  shell,
} from 'electron';
import started from 'electron-squirrel-startup';
import { externalUrlSchema, ipcChannels } from '../shared/contracts/ipc.js';

const devServerUrl = MAIN_WINDOW_VITE_DEV_SERVER_URL;
const rendererRoot = resolve(__dirname, '../renderer/main_window');

protocol.registerSchemesAsPrivileged([
  {
    scheme: 'app',
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      stream: true,
    },
  },
]);

if (started) {
  app.quit();
}

async function openExternal(input: unknown): Promise<boolean> {
  const result = externalUrlSchema.safeParse(input);

  if (!result.success) {
    return false;
  }

  try {
    await shell.openExternal(result.data);
    return true;
  } catch {
    return false;
  }
}

function isInternalUrl(input: string): boolean {
  try {
    const url = new URL(input);
    return (
      (url.protocol === 'app:' && url.hostname === 'bundle') ||
      (devServerUrl !== undefined &&
        url.origin === new URL(devServerUrl).origin)
    );
  } catch {
    return false;
  }
}

function assertTrustedSender(event: IpcMainInvokeEvent) {
  if (!isInternalUrl(event.senderFrame?.url ?? '')) {
    throw new Error('Blocked an IPC message from an untrusted page.');
  }
}

function installAppProtocol() {
  protocol.handle('app', async (request) => {
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return new Response('Method not allowed', { status: 405 });
    }

    try {
      const pathname = decodeURIComponent(new URL(request.url).pathname);
      const relativePath = pathname === '/' ? '/index.html' : pathname;
      const filePath = resolve(rendererRoot, '.' + relativePath);

      if (
        filePath !== rendererRoot &&
        !filePath.startsWith(rendererRoot + sep)
      ) {
        return new Response('Not found', { status: 404 });
      }

      return await net.fetch(pathToFileURL(filePath).href);
    } catch {
      return new Response('Not found', { status: 404 });
    }
  });
}

function installContentSecurityPolicy() {
  const devOrigin = devServerUrl ? new URL(devServerUrl).origin : undefined;
  const connectSources = devOrigin
    ? "'self' ws://localhost:* ws://127.0.0.1:*"
    : "'self'";
  const policy = [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "font-src 'self' data:",
    'connect-src ' + connectSources,
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join('; ');
  const urls = devOrigin ? ['app://*/*', devOrigin + '/*'] : ['app://*/*'];

  session.defaultSession.webRequest.onHeadersReceived(
    { urls },
    (details, callback) => {
      callback({
        responseHeaders: {
          ...details.responseHeaders,
          'Content-Security-Policy': [policy],
        },
      });
    },
  );
}

function createWindow() {
  const window = new BrowserWindow({
    width: 900,
    height: 650,
    show: false,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webSecurity: true,
      preload: resolve(__dirname, 'preload.cjs'),
    },
  });

  window.webContents.setWindowOpenHandler(({ url }) => {
    void openExternal(url);
    return { action: 'deny' };
  });
  window.webContents.on('will-navigate', (event, url) => {
    if (!isInternalUrl(url)) {
      event.preventDefault();
      void openExternal(url);
    }
  });
  window.once('ready-to-show', () => window.show());

  if (devServerUrl) {
    void window.loadURL(devServerUrl);
  } else {
    void window.loadURL('app://bundle/index.html');
  }

  return window;
}

ipcMain.handle(ipcChannels.appVersion, (event) => {
  assertTrustedSender(event);
  return app.getVersion();
});
ipcMain.handle(ipcChannels.openExternal, (event, input: unknown) => {
  assertTrustedSender(event);
  return openExternal(input);
});

void app
  .whenReady()
  .then(() => {
    installContentSecurityPolicy();
    installAppProtocol();

    session.defaultSession.setPermissionCheckHandler(() => false);
    session.defaultSession.setPermissionRequestHandler(
      (_webContents, _permission, callback) => callback(false),
    );

    createWindow();
    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        createWindow();
      }
    });
  })
  .catch(() => {
    app.quit();
  });

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
