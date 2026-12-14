/**
 * cinematic_cam.js
 * Menu 2: RehanCinematic (Koneksi Kamera Perangkat Asli, HDR+, Stabilizer & Kontrol Pro)
 */

let activeMediaStream = null;
let isHdrOn = true;
let currentFacingMode = 'environment';

async function startCameraHardware() {
  const video = document.getElementById('cinematic-video');
  const overlay = document.getElementById('cinematic-offline-state');

  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    notifyUser('Browser tidak mendukung akses kamera langsung.', 'err');
    return;
  }

  try {
    if (activeMediaStream) {
      activeMediaStream.getTracks().forEach(t => t.stop());
    }
    activeMediaStream = await navigator.mediaDevices.getUserMedia({
      video: {
        width: { ideal: 1920 },
        height: { ideal: 1080 },
        facingMode: currentFacingMode
      },
      audio: false
    });
    video.srcObject = activeMediaStream;
    overlay.classList.add('hidden');
    appState.permissions.camera = 'granted';
    saveStorage();
    updatePermissionBadges();
    applyCameraTuning();
    notifyUser('Kamera perangkat terhubung dalam mode RehanCinematic HD.', 'ok');
  } catch (err) {
    appState.permissions.camera = 'denied';
    saveStorage();
    updatePermissionBadges();
    notifyUser('Akses kamera ditolak. Izinkan kamera pada pengaturan browser Anda.', 'err');
  }
}

function stopCameraHardware() {
  if (activeMediaStream) {
    activeMediaStream.getTracks().forEach(t => t.stop());
    activeMediaStream = null;
  }
  const overlay = document.getElementById('cinematic-offline-state');
  if (overlay) overlay.classList.remove('hidden');
}

function switchCameraLens() {
  currentFacingMode = currentFacingMode === 'environment' ? 'user' : 'environment';
  startCameraHardware();
}

function applyCameraTuning() {
  const video = document.getElementById('cinematic-video');
  if (!video) return;

  const exp = document.getElementById('rng-exposure').value;
  const con = document.getElementById('rng-contrast').value;
  const sat = document.getElementById('rng-saturation').value;
  const warm = document.getElementById('rng-warmth').value;

  document.getElementById('lbl-exposure').textContent = `${exp}%`;
  document.getElementById('lbl-contrast').textContent = `${con}%`;
  document.getElementById('lbl-saturation').textContent = `${sat}%`;
  document.getElementById('lbl-warmth').textContent = `${warm}%`;

  const hdrExtra = isHdrOn ? 'contrast(1.05) saturate(1.08)' : '';
  video.style.filter = `brightness(${exp}%) contrast(${con}%) saturate(${sat}%) sepia(${warm}%) ${hdrExtra}`;
}

function selectCinematicLut(preset) {
  const exp = document.getElementById('rng-exposure');
  const con = document.getElementById('rng-contrast');
  const sat = document.getElementById('rng-saturation');
  const warm = document.getElementById('rng-warmth');

  if (preset === 'clean') { exp.value = 104; con.value = 110; sat.value = 112; warm.value = 0; }
  if (preset === 'cinema') { exp.value = 100; con.value = 125; sat.value = 130; warm.value = 16; }
  if (preset === 'hdrvivid') { exp.value = 108; con.value = 122; sat.value = 148; warm.value = 4; }
  if (preset === 'mono') { exp.value = 102; con.value = 138; sat.value = 0; warm.value = 8; }

  applyCameraTuning();
  notifyUser(`Profil warna ${preset.toUpperCase()} diterapkan.`, 'info');
}

function toggleCameraGrid() {
  document.getElementById('cinematic-grid-lines').classList.toggle('hidden');
}

function toggleCameraHdr() {
  isHdrOn = !isHdrOn;
  const btn = document.getElementById('btn-cam-hdr');
  btn.textContent = isHdrOn ? 'HDR+ ON' : 'HDR OFF';
  btn.className = isHdrOn
    ? 'btn-modern bg-amber-500/20 text-amber-300 border-amber-500/40 text-xs py-1.5 px-3'
    : 'btn-modern btn-secondary text-xs py-1.5 px-3';
  applyCameraTuning();
}

function snapCinematicPhoto() {
  const video = document.getElementById('cinematic-video');
  const canvas = document.getElementById('cinematic-canvas');
  const ctx = canvas.getContext('2d');

  if (!activeMediaStream || video.readyState < 2) {
    notifyUser('Aktifkan kamera terlebih dahulu sebelum mengambil foto.', 'warn');
    return;
  }

  canvas.width = video.videoWidth || 1280;
  canvas.height = video.videoHeight || 720;
  ctx.filter = video.style.filter || 'none';
  ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

  // Subtle timestamp metadata
  ctx.filter = 'none';
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.font = '600 16px monospace';
  ctx.fillText(`REHANCINEMATIC HD • ${new Date().toLocaleTimeString()}`, 24, canvas.height - 24);

  const imageUrl = canvas.toDataURL('image/jpeg', 0.92);
  appState.photos.unshift({ id: Date.now(), url: imageUrl });
  if (appState.photos.length > 6) appState.photos.pop();
  saveStorage();
  renderCinematicGallery();
  notifyUser('Foto HD jernih berhasil disimpan ke galeri!', 'ok');
}

function renderCinematicGallery() {
  const box = document.getElementById('cinematic-photo-list');
  if (!box) return;
  if (appState.photos.length === 0) {
    box.innerHTML = '<div class="col-span-full text-center py-6 text-xs text-slate-500">Belum ada foto tersimpan.</div>';
    return;
  }
  box.innerHTML = '';
  appState.photos.forEach(p => {
    const div = document.createElement('div');
    div.className = 'relative group rounded-xl overflow-hidden border border-slate-800 aspect-video bg-black';
    div.innerHTML = `
      <img src="${p.url}" class="w-full h-full object-cover">
      <div class="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
        <a href="${p.url}" download="RehanCinematic_${p.id}.jpg" class="btn-modern btn-primary text-xs py-1.5 px-3">
          <i class="fa-solid fa-download"></i> Simpan ke Perangkat
        </a>
      </div>
    `;
    box.appendChild(div);
  });
}
