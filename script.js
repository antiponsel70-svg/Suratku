// ====== AKUN LOGIN ======
const USER = 'admin';
const PASS = 'admin123';

// ====== DATA (disimpan di localStorage browser) ======
let suratList = JSON.parse(localStorage.getItem('suratList')) || [
  { id: 1, nomor: '001/UM/XII/2026', tanggal: '2026-12-01', pengirim: 'Dinas Pendidikan', perihal: 'Undangan Rapat Koordinasi', status: 'Baru' },
  { id: 2, nomor: '002/UM/XII/2026', tanggal: '2026-12-05', pengirim: 'PT Maju Jaya', perihal: 'Penawaran Kerja Sama', status: 'Diproses' },
  { id: 3, nomor: '003/UM/XII/2026', tanggal: '2026-12-08', pengirim: 'Kantor Camat', perihal: 'Pemberitahuan Kegiatan', status: 'Selesai' }
];

function simpan() { localStorage.setItem('suratList', JSON.stringify(suratList)); }
const $ = id => document.getElementById(id);

// ====== LOADING ANIMASI ======
function tampilLoading(callback) {
  const loading = $('loading');
  loading.classList.remove('hidden');
  $('loginPage').classList.add('hidden');
  $('app').classList.add('hidden');
  let persen = 0;
  const timer = setInterval(() => {
    persen += Math.floor(Math.random() * 6) + 2;
    if (persen >= 100) {
      persen = 100;
      clearInterval(timer);
      setTimeout(() => { loading.classList.add('hidden'); callback(); }, 300);
    }
    $('barFill').style.width = persen + '%';
    $('percent').textContent = persen + '%';
  }, 80);
}

// ====== LOGIN / LOGOUT ======
function tampilLogin() { $('loginPage').classList.remove('hidden'); }
function tampilApp() { $('app').classList.remove('hidden'); renderSemua(); }

$('loginForm').addEventListener('submit', e => {
  e.preventDefault();
  if ($('username').value === USER && $('password').value === PASS) {
    sessionStorage.setItem('login', 'ya');
    $('loginError').textContent = '';
    tampilLoading(tampilApp);
  } else {
    $('loginError').textContent = 'Username atau password salah!';
  }
});

$('logoutBtn').addEventListener('click', e => {
  e.preventDefault();
  sessionStorage.removeItem('login');
  $('app').classList.add('hidden');
  $('username').value = ''; $('password').value = '';
  tampilLogin();
});

// ====== NAVIGASI ======
document.querySelectorAll('.menu[data-page]').forEach(m => {
  m.addEventListener('click', e => {
    e.preventDefault();
    document.querySelectorAll('.menu').forEach(x => x.classList.remove('active'));
    m.classList.add('active');
    $('page-dashboard').classList.toggle('hidden', m.dataset.page !== 'dashboard');
    $('page-surat').classList.toggle('hidden', m.dataset.page !== 'surat');
    renderSemua();
  });
});

// ====== RENDER ======
function esc(t) {
  const d = document.createElement('div');
  d.textContent = t;
  return d.innerHTML;
}

function renderSemua() { renderDashboard(); renderTabel(); }

function renderDashboard() {
  const baru = suratList.filter(s => s.status === 'Baru').length;
  const proses = suratList.filter(s => s.status === 'Diproses').length;
  const selesai = suratList.filter(s => s.status === 'Selesai').length;
  $('statTotal').textContent = suratList.length;
  $('statBaru').textContent = baru;
  $('statProses').textContent = proses;
  $('statSelesai').textContent = selesai;

  // Grafik
  const max = Math.max(baru, proses, selesai, 1);
  const data = [['Baru', baru, '#f59e0b'], ['Diproses', proses, '#8b5cf6'], ['Selesai', selesai, '#10b981']];
  $('chart').innerHTML = data.map(([n, v, c]) =>
    `<div class="bar-item"><div class="col" style="height:${(v / max) * 120}px;background:${c}"></div><small>${n} (${v})</small></div>`
  ).join('');

  // Surat terbaru
  const terbaru = [...suratList].sort((a, b) => b.id - a.id).slice(0, 5);
  $('recentBody').innerHTML = terbaru.length
    ? terbaru.map(s => `<tr><td>${esc(s.nomor)}</td><td>${esc(s.pengirim)}</td><td>${esc(s.perihal)}</td><td><span class="badge b-${s.status}">${s.status}</span></td></tr>`).join('')
    : '<tr><td colspan="4" class="empty">Belum ada surat</td></tr>';
}

function renderTabel() {
  const kata = $('search').value.toLowerCase();
  const hasil = suratList.filter(s =>
    (s.nomor + s.pengirim + s.perihal).toLowerCase().includes(kata)
  );
  $('suratBody').innerHTML = hasil.length
    ? hasil.map(s => `
      <tr>
        <td>${esc(s.nomor)}</td><td>${s.tanggal}</td><td>${esc(s.pengirim)}</td><td>${esc(s.perihal)}</td>
        <td><span class="badge b-${s.status}">${s.status}</span></td>
        <td>
          <button class="act edit" onclick="editSurat(${s.id})">Edit</button>
          <button class="act del" onclick="hapusSurat(${s.id})">Hapus</button>
        </td>
      </tr>`).join('')
    : '<tr><td colspan="6" class="empty">Data tidak ditemukan</td></tr>';
}

$('search').addEventListener('input', renderTabel);

// ====== TAMBAH / EDIT / HAPUS ======
function bukaModal() { $('modal').classList.remove('hidden'); }
function tutupModal() { $('modal').classList.add('hidden'); $('suratForm').reset(); $('suratId').value = ''; }

$('addBtn').addEventListener('click', () => {
  $('modalTitle').textContent = 'Tambah Surat';
  $('tanggal').value = new Date().toISOString().split('T')[0];
  bukaModal();
});
$('cancelBtn').addEventListener('click', tutupModal);

$('suratForm').addEventListener('submit', e => {
  e.preventDefault();
  const id = $('suratId').value;
  const data = {
    nomor: $('nomor').value, tanggal: $('tanggal').value,
    pengirim: $('pengirim').value, perihal: $('perihal').value, status: $('status').value
  };
  if (id) {
    const i = suratList.findIndex(s => s.id == id);
    suratList[i] = { id: Number(id), ...data };
  } else {
    suratList.push({ id: Date.now(), ...data });
  }
  simpan(); tutupModal(); renderSemua();
});

function editSurat(id) {
  const s = suratList.find(x => x.id === id);
  $('modalTitle').textContent = 'Edit Surat';
  $('suratId').value = s.id; $('nomor').value = s.nomor; $('tanggal').value = s.tanggal;
  $('pengirim').value = s.pengirim; $('perihal').value = s.perihal; $('status').value = s.status;
  bukaModal();
}

function hapusSurat(id) {
  if (confirm('Yakin ingin menghapus surat ini?')) {
    suratList = suratList.filter(s => s.id !== id);
    simpan(); renderSemua();
  }
}

// ====== MULAI ======
tampilLoading(() => {
  if (sessionStorage.getItem('login') === 'ya') tampilApp();
  else tampilLogin();
});