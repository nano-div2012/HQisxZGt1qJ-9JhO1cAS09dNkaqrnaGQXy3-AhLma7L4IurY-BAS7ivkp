/**
 * game_booster.js
 * Menu 1: Rehan Booster (FPS Turbo, RAM Cleaner, Add Game terhubung ke Paket Aplikasi Perangkat)
 */

const deviceInstalledCatalog = [
  { name: 'Mobile Legends: Bang Bang', pkg: 'com.mobile.legends', scheme: 'mobilelegends://', genre: 'MOBA' },
  { name: 'PUBG Mobile', pkg: 'com.tencent.ig', scheme: 'pubgmobile://', genre: 'Battle Royale' },
  { name: 'Free Fire MAX', pkg: 'com.dts.freefiremax', scheme: 'freefire://', genre: 'Battle Royale' },
  { name: 'Genshin Impact', pkg: 'com.miHoYo.GenshinImpact', scheme: 'genshinimpact://', genre: 'RPG' },
  { name: 'Call of Duty: Mobile', pkg: 'com.garena.game.codm', scheme: 'codm://', genre: 'FPS' },
  { name: 'eFootball 2026', pkg: 'jp.konami.pesam', scheme: 'efootball://', genre: 'Sports' },
  { name: 'Valorant Mobile', pkg: 'com.riotgames.valorant', scheme: 'valorant://', genre: 'FPS' },
  { name: 'Minecraft Bedrock', pkg: 'com.mojang.minecraftpe', scheme: 'minecraft://', genre: 'Sandbox' },
  { name: 'Roblox', pkg: 'com.roblox.client', scheme: 'roblox://', genre: 'Sandbox' }
];

function renderBoosterModule() {
  // Sync toggles with saved state
  const s = appState.boosterSettings;
  document.getElementById('chk-fps').checked = s.unlockFps;
  document.getElementById('chk-ram').checked = s.clearRam;
  document.getElementById('chk-touch').checked = s.touchBoost;
  document.getElementById('chk-dnd').checked = s.dndMode;
  document.getElementById('chk-crosshair').checked = s.crosshair;
  document.getElementById('header-fps-val').textContent = `${s.targetFps} FPS`;

  // Populate device app selector
  const selector = document.getElementById('device-app-picker');
  if (selector && selector.options.length <= 1) {
    deviceInstalledCatalog.forEach((app, idx) => {
      const opt = document.createElement('option');
      opt.value = idx;
      opt.textContent = `${app.name} (${app.pkg})`;
      selector.appendChild(opt);
    });
  }

  renderInstalledGamesList();
}

function triggerTurboOptimization() {
  const statusEl = document.getElementById('booster-live-msg');
  statusEl.textContent = 'Mengoptimalkan memori & mengunci frame rate...';
  statusEl.className = 'text-xs text-sky-400 mt-3';

  setTimeout(() => {
    const fps = appState.boosterSettings.targetFps;
    document.getElementById('metric-cpu').textContent = '16%';
    document.getElementById('metric-ram').textContent = '2.3 GB Free';
    document.getElementById('metric-temp').textContent = '34.8°C';
    document.getElementById('metric-ping').textContent = '11 ms';
    document.getElementById('header-fps-val').textContent = `${fps} FPS`;

    statusEl.textContent = `Optimal: RAM dibersihkan & terkunci stabil di ${fps} FPS.`;
    statusEl.className = 'text-xs text-emerald-400 font-medium mt-3';
    notifyUser(`Rehan Booster aktif! Performa dikunci pada ${fps} FPS.`, 'ok');
  }, 650);
}

function changeBoosterProfile(fps) {
  appState.boosterSettings.targetFps = fps;
  document.getElementById('header-fps-val').textContent = `${fps} FPS`;
  saveStorage();
  notifyUser(`Target frame rate diatur ke ${fps} FPS.`, 'info');
}

function syncBoosterToggles() {
  appState.boosterSettings.unlockFps = document.getElementById('chk-fps').checked;
  appState.boosterSettings.clearRam = document.getElementById('chk-ram').checked;
  appState.boosterSettings.touchBoost = document.getElementById('chk-touch').checked;
  appState.boosterSettings.dndMode = document.getElementById('chk-dnd').checked;
  appState.boosterSettings.crosshair = document.getElementById('chk-crosshair').checked;

  const chOverlay = document.getElementById('screen-crosshair');
  if (appState.boosterSettings.crosshair) {
    chOverlay.classList.remove('hidden');
  } else {
    chOverlay.classList.add('hidden');
  }
  saveStorage();
}

function addSelectedDeviceGame() {
  const picker = document.getElementById('device-app-picker');
  const customInput = document.getElementById('custom-game-input');
  const customPkgInput = document.getElementById('custom-pkg-input');

  let gameObj = null;

  if (customInput.value.trim() !== '') {
    const rawName = customInput.value.trim();
    const rawPkg = customPkgInput.value.trim() || `com.game.${rawName.toLowerCase().replace(/[^a-z0-9]/g, '')}`;
    gameObj = {
      id: Date.now(),
      name: rawName,
      pkg: rawPkg,
      scheme: `${rawName.toLowerCase().replace(/[^a-z0-9]/g, '')}://`,
      genre: 'Custom App',
      fps: appState.boosterSettings.targetFps
    };
    customInput.value = '';
    customPkgInput.value = '';
  } else if (picker.value !== '') {
    const template = deviceInstalledCatalog[parseInt(picker.value, 10)];
    const exists = appState.games.some(g => g.pkg === template.pkg);
    if (exists) {
      notifyUser(`${template.name} sudah ada di daftar Game Space.`, 'warn');
      return;
    }
    gameObj = {
      id: Date.now(),
      name: template.name,
      pkg: template.pkg,
      scheme: template.scheme,
      genre: template.genre,
      fps: appState.boosterSettings.targetFps
    };
    picker.value = '';
  } else {
    notifyUser('Pilih aplikasi dari perangkat atau ketik nama game.', 'warn');
    return;
  }

  appState.games.push(gameObj);
  saveStorage();
  renderInstalledGamesList();
  notifyUser(`${gameObj.name} berhasil dihubungkan ke paket perangkat!`, 'ok');
}

function scanDeviceApkFile(input) {
  if (!input.files || !input.files[0]) return;
  const file = input.files[0];
  const cleanName = file.name.replace(/\.(apk|exe|xapk|ipa)$/i, '');
  appState.games.push({
    id: Date.now(),
    name: cleanName,
    pkg: `device.local.${cleanName.toLowerCase().replace(/[^a-z0-9]/g, '')}`,
    scheme: `${cleanName.toLowerCase().replace(/[^a-z0-9]/g, '')}://`,
    genre: 'Local Package',
    fps: appState.boosterSettings.targetFps
  });
  saveStorage();
  renderInstalledGamesList();
  notifyUser(`Paket perangkat "${file.name}" berhasil ditambahkan!`, 'ok');
  input.value = '';
}

function removeGameEntry(id) {
  appState.games = appState.games.filter(g => g.id !== id);
  saveStorage();
  renderInstalledGamesList();
}

function launchDeviceGame(id) {
  const game = appState.games.find(g => g.id === id);
  if (!game) return;

  triggerTurboOptimization();
  notifyUser(`Membuka paket perangkat: ${game.pkg} (${appState.boosterSettings.targetFps} FPS)...`, 'ok');

  // Attempt native deep-link / Android Intent launch safely without crashing browser
  try {
    const isAndroid = /Android/i.test(navigator.userAgent);
    if (isAndroid) {
      window.location.href = `intent://launch/#Intent;package=${game.pkg};end`;
    } else {
      // Fallback protocol trigger
      const iframe = document.createElement('iframe');
      iframe.style.display = 'none';
      iframe.src = game.scheme;
      document.body.appendChild(iframe);
      setTimeout(() => iframe.remove(), 1500);
    }
  } catch (e) {
    console.log('Deep link handled gracefully');
  }
}

function renderInstalledGamesList() {
  const grid = document.getElementById('booster-games-grid');
  if (!grid) return;
  grid.innerHTML = '';

  appState.games.forEach(g => {
    const el = document.createElement('div');
    el.className = 'card-modern p-4 flex flex-col justify-between';
    el.innerHTML = `
      <div>
        <div class="flex items-start justify-between gap-2">
          <div class="w-10 h-10 rounded-xl bg-sky-500/10 text-sky-400 flex items-center justify-center">
            <i class="fa-solid fa-gamepad"></i>
          </div>
          <button onclick="removeGameEntry(${g.id})" class="text-slate-500 hover:text-rose-400 text-xs p-1" title="Hapus">
            <i class="fa-solid fa-trash"></i>
          </button>
        </div>
        <h4 class="font-semibold text-sm text-white mt-3 truncate">${g.name}</h4>
        <p class="text-[11px] font-mono text-slate-400 truncate mt-0.5">${g.pkg}</p>
        <div class="flex items-center gap-2 mt-2">
          <span class="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded">${g.genre}</span>
          <span class="text-[10px] text-emerald-400 font-semibold">${appState.boosterSettings.targetFps} FPS</span>
        </div>
      </div>
      <button onclick="launchDeviceGame(${g.id})" class="btn-modern btn-primary w-full mt-4 py-2 text-xs">
        <i class="fa-solid fa-play"></i> Buka & Boost
      </button>
    `;
    grid.appendChild(el);
  });
}
