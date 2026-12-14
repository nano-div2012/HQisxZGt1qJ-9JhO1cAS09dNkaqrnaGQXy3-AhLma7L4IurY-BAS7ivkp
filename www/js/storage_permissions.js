/**
 * storage_permissions.js
 * Mengelola penyimpanan data otomatis (localStorage) & Perizinan Perangkat Native
 */

const STORAGE_KEY = 'rehanos_modular_v2';

const defaultState = {
  isLoggedIn: false,
  authType: 'guest',
  user: {
    name: 'Pengguna Tamu',
    email: 'guest@rehanos.local',
    avatar: 'https://ui-avatars.com/api/?name=Rehan+User&background=1e293b&color=38bdf8'
  },
  permissions: {
    camera: 'prompt',
    clipboard: 'prompt',
    storage: 'granted',
    appLauncher: 'granted'
  },
  games: [
    { id: 101, name: 'Mobile Legends: Bang Bang', pkg: 'com.mobile.legends', scheme: 'mobilelegends://', genre: 'MOBA', fps: 120 },
    { id: 102, name: 'PUBG Mobile', pkg: 'com.tencent.ig', scheme: 'pubgmobile://', genre: 'Battle Royale', fps: 120 },
    { id: 103, name: 'Free Fire MAX', pkg: 'com.dts.freefiremax', scheme: 'freefire://', genre: 'Battle Royale', fps: 144 },
    { id: 104, name: 'Genshin Impact', pkg: 'com.miHoYo.GenshinImpact', scheme: 'genshinimpact://', genre: 'RPG', fps: 90 }
  ],
  boosterSettings: {
    unlockFps: true,
    clearRam: true,
    touchBoost: true,
    dndMode: false,
    crosshair: false,
    targetFps: 120
  },
  photos: [],
  savedCode: ''
};

let appState = JSON.parse(JSON.stringify(defaultState));

function initStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      appState = {
        ...defaultState,
        ...parsed,
        user: { ...defaultState.user, ...(parsed.user || {}) },
        permissions: { ...defaultState.permissions, ...(parsed.permissions || {}) },
        boosterSettings: { ...defaultState.boosterSettings, ...(parsed.boosterSettings || {}) }
      };
    }
  } catch (err) {
    console.warn('Storage reset safely due to parse error.');
  }
}

function saveStorage() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
    const badge = document.getElementById('global-save-status');
    if (badge) {
      badge.textContent = 'Data Tersimpan';
      badge.className = 'text-xs text-emerald-400 font-medium';
    }
  } catch (e) {
    notifyUser('Penyimpanan penuh. Hapus beberapa foto lama di galeri.', 'warn');
  }
}

function notifyUser(msg, type = 'info') {
  const container = document.getElementById('toast-box');
  if (!container) return;
  const item = document.createElement('div');
  const styles = {
    info: 'border-sky-500/40 bg-slate-900 text-slate-100',
    ok: 'border-emerald-500/40 bg-slate-900 text-emerald-300',
    warn: 'border-amber-500/40 bg-slate-900 text-amber-300',
    err: 'border-rose-500/40 bg-slate-900 text-rose-300'
  };
  item.className = `px-4 py-3 rounded-xl border text-xs font-medium shadow-xl flex items-center gap-2.5 transition-all duration-200 ${styles[type] || styles.info}`;
  item.innerHTML = `<i class="fa-solid fa-circle-info"></i><span>${msg}</span>`;
  container.appendChild(item);
  setTimeout(() => {
    item.style.opacity = '0';
    setTimeout(() => item.remove(), 220);
  }, 3000);
}

// Check & Request Device Permissions
async function requestDevicePermission(permType) {
  if (permType === 'camera') {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      notifyUser('Perangkat atau browser ini tidak mendukung akses kamera.', 'err');
      return false;
    }
    try {
      const testStream = await navigator.mediaDevices.getUserMedia({ video: true });
      testStream.getTracks().forEach(t => t.stop());
      appState.permissions.camera = 'granted';
      saveStorage();
      updatePermissionBadges();
      notifyUser('Izin Kamera Perangkat berhasil diberikan.', 'ok');
      return true;
    } catch (err) {
      appState.permissions.camera = 'denied';
      saveStorage();
      updatePermissionBadges();
      notifyUser('Izin kamera ditolak oleh pengguna/browser.', 'err');
      return false;
    }
  }

  if (permType === 'clipboard') {
    try {
      await navigator.clipboard.readText();
      appState.permissions.clipboard = 'granted';
      saveStorage();
      updatePermissionBadges();
      notifyUser('Izin Clipboard Perangkat aktif.', 'ok');
      return true;
    } catch (err) {
      notifyUser('Izin clipboard dibatasi browser. Gunakan tempel manual jika perlu.', 'warn');
      return false;
    }
  }

  if (permType === 'storage') {
    if (navigator.storage && navigator.storage.persist) {
      await navigator.storage.persist();
    }
    appState.permissions.storage = 'granted';
    saveStorage();
    updatePermissionBadges();
    notifyUser('Izin Penyimpanan Lokal Perangkat aktif.', 'ok');
    return true;
  }
}

function updatePermissionBadges() {
  const camEl = document.getElementById('perm-badge-camera');
  const clipEl = document.getElementById('perm-badge-clipboard');
  if (camEl) {
    camEl.textContent = appState.permissions.camera === 'granted' ? 'Diizinkan' : 'Perlu Izin';
    camEl.className = appState.permissions.camera === 'granted' ? 'text-emerald-400 font-semibold' : 'text-amber-400 font-semibold';
  }
  if (clipEl) {
    clipEl.textContent = appState.permissions.clipboard === 'granted' ? 'Diizinkan' : 'Siap';
    clipEl.className = 'text-sky-400 font-semibold';
  }
}
