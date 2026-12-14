/**
 * app_main.js
 * Pengendali Navigasi Utama (Launcher Grid Utama -> Masuk ke Perintah Masing-Masing Menu)
 */

const viewTitles = {
  hub: { title: 'Beranda Utama', sub: 'Pilih modul fitur untuk menjalankan perintah & perizinan perangkat' },
  menu1: { title: '1. Rehan Booster', sub: 'Pelancar game, pengunci FPS & penghubung paket aplikasi perangkat' },
  menu2: { title: '2. RehanCinematic', sub: 'Kamera perangkat HD jernih, HDR+ & pengaturan warna sinematik' },
  menu3: { title: '3. Rehan App AI', sub: 'Asisten cerdas khusus pemandu fitur di dalam aplikasi' },
  menu4: { title: '4. TikTok Downloader', sub: 'Unduh video TikTok HD tanpa watermark & audio MP3' },
  menu5: { title: '5. YouTube Downloader', sub: 'Simpan video YouTube berbagai kualitas & ekstraksi audio' },
  menu6: { title: '6. Coding Studio', sub: 'Editor kode langsung dengan fitur Run & Export file' },
  menu7: { title: '7. Master Coding AI', sub: 'Pembuat kode otomatis terintegrasi langsung dengan Studio' }
};

function openMainDashboard() {
  document.getElementById('auth-gateway').classList.add('hidden');
  document.getElementById('dashboard-container').classList.remove('hidden');

  document.getElementById('top-user-name').textContent = appState.user.name;
  document.getElementById('top-user-avatar').src = appState.user.avatar;

  updatePermissionBadges();
  renderBoosterModule();
  renderCinematicGallery();
  initCodingStudio();
  openAppView('hub');
}

function openAppView(viewId) {
  // Hide all views
  document.querySelectorAll('.app-view').forEach(v => v.classList.add('hidden'));
  const target = document.getElementById(`view-${viewId}`);
  if (target) target.classList.remove('hidden');

  // Update header breadcrumb & back button
  const backBtn = document.getElementById('btn-back-hub');
  if (viewId === 'hub') {
    backBtn.classList.add('hidden');
  } else {
    backBtn.classList.remove('hidden');
  }

  const meta = viewTitles[viewId] || viewTitles.hub;
  document.getElementById('current-view-title').textContent = meta.title;
  document.getElementById('current-view-sub').textContent = meta.sub;
}

window.addEventListener('DOMContentLoaded', () => {
  initStorage();
  refreshSecurityCaptcha();
  if (appState.isLoggedIn) {
    openMainDashboard();
  }
});
