// Animaster Admin Panel JavaScript Engine

const API_BASE = '/api';

function getAuthToken() {
  return localStorage.getItem('animaster_token');
}

function authHeaders() {
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${getAuthToken()}`
  };
}

// Global Admin State
let adminAnimes = [];
let adminUsers = [];
let currentEditingAnimeId = null;

// Initial Verification
async function verifyAdminAccess() {
  const token = getAuthToken();
  if (!token) {
    window.location.href = '/login.html';
    return;
  }

  try {
    const res = await fetch(`${API_BASE}/auth/me`, { headers: authHeaders() });
    const data = await res.json();
    if (!data.success || data.user.role !== 'admin') {
      alert('Bu alana sadece admin yetkisine sahip kullanıcılar erişebilir!');
      window.location.href = '/';
    } else {
      document.getElementById('admin-name').textContent = data.user.username;
      loadAdminDashboardData();
    }
  } catch (err) {
    window.location.href = '/login.html';
  }
}

// Load Initial Data
async function loadAdminDashboardData() {
  await Promise.all([loadAnimes(), loadUsers()]);
  updateStats();
}

async function loadAnimes() {
  try {
    const res = await fetch(`${API_BASE}/animes`);
    const data = await res.json();
    if (data.success) {
      adminAnimes = data.data;
      renderAnimesTable();
      populateAnimeDropdowns();
    }
  } catch (err) {
    showToast('Animeler yüklenirken hata oluştu.', 'error');
  }
}

async function loadUsers() {
  try {
    const res = await fetch(`${API_BASE}/admin/users`, { headers: authHeaders() });
    const data = await res.json();
    if (data.success) {
      adminUsers = data.data;
      renderUsersTable();
    }
  } catch (err) {
    showToast('Kullanıcılar yüklenemedi.', 'error');
  }
}

function updateStats() {
  document.getElementById('stat-total-animes').textContent = adminAnimes.length;
  document.getElementById('stat-total-users').textContent = adminUsers.length;
}

// Render Animes Table
function renderAnimesTable() {
  const tbody = document.getElementById('animes-table-body');
  if (!tbody) return;

  if (adminAnimes.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" class="text-center py-8 text-gray-400">Henüz eklenmiş anime bulunmuyor.</td></tr>`;
    return;
  }

  tbody.innerHTML = adminAnimes.map(anime => `
    <tr class="border-b border-purple-900/20 hover:bg-purple-900/10 transition-colors">
      <td class="py-3 px-4">
        <img src="${anime.poster_url}" class="w-10 h-14 object-cover rounded-lg shadow" alt="${anime.title}" onerror="this.src='https://images.unsplash.com/photo-1578632767115-351597cf2477?w=120&auto=format&fit=crop&q=60'">
      </td>
      <td class="py-3 px-4 font-bold text-white">${anime.title}</td>
      <td class="py-3 px-4 text-xs text-gray-300">${anime.genres || '—'}</td>
      <td class="py-3 px-4 text-xs text-amber-400 font-bold"><i class="fa-solid fa-star text-xs"></i> ${anime.score}</td>
      <td class="py-3 px-4 text-xs text-gray-400">${anime.release_year}</td>
      <td class="py-3 px-4">
        <span class="text-[10px] px-2 py-1 rounded-full ${anime.featured ? 'bg-purple-900/50 text-purple-300 border border-purple-500/40' : 'bg-gray-800 text-gray-400'}">
          ${anime.featured ? 'Öne Çıkan' : 'Normal'}
        </span>
      </td>
      <td class="py-3 px-4 text-right">
        <div class="flex items-center justify-end gap-2">
          <button onclick="openAddEpisodeModal(${anime.id}, '${anime.title.replace(/'/g, "\\'")}')" title="Bölüm Ekle" class="bg-indigo-600/80 hover:bg-indigo-600 text-white text-xs px-2.5 py-1.5 rounded-lg transition">
            <i class="fa-solid fa-plus"></i> Bölüm
          </button>
          <button onclick="deleteAnime(${anime.id})" title="Sil" class="bg-rose-600/80 hover:bg-rose-600 text-white text-xs px-2.5 py-1.5 rounded-lg transition">
            <i class="fa-solid fa-trash"></i>
          </button>
        </div>
      </td>
    </tr>
  `).join('');
}

// Render Users Table & Handle Role Promotion/Demotion
function renderUsersTable() {
  const tbody = document.getElementById('users-table-body');
  if (!tbody) return;

  tbody.innerHTML = adminUsers.map(user => `
    <tr class="border-b border-purple-900/20 hover:bg-purple-900/10 transition-colors text-xs">
      <td class="py-3 px-4 font-mono text-gray-400">#${user.id}</td>
      <td class="py-3 px-4 font-bold text-white">${user.username}</td>
      <td class="py-3 px-4 text-gray-300">${user.email}</td>
      <td class="py-3 px-4">
        <span class="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${user.role === 'admin' ? 'bg-purple-900/80 text-purple-300 border border-purple-500/50 shadow-sm shadow-purple-500/30' : 'bg-gray-800 text-gray-400'}">
          ${user.role}
        </span>
      </td>
      <td class="py-3 px-4 text-right">
        ${user.role === 'admin' ? `
          <button onclick="toggleUserRole(${user.id}, 'user')" class="bg-amber-600/80 hover:bg-amber-600 text-white px-3 py-1 rounded-lg transition font-medium">
            <i class="fa-solid fa-user-minus"></i> Adminliği Al
          </button>
        ` : `
          <button onclick="toggleUserRole(${user.id}, 'admin')" class="bg-purple-600/80 hover:bg-purple-600 text-white px-3 py-1 rounded-lg transition font-medium">
            <i class="fa-solid fa-shield"></i> Admin Yap
          </button>
        `}
      </td>
    </tr>
  `).join('');
}

async function toggleUserRole(userId, newRole) {
  try {
    const res = await fetch(`${API_BASE}/admin/users/${userId}/role`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify({ role: newRole })
    });
    const data = await res.json();
    if (data.success) {
      showToast(data.message, 'success');
      loadUsers();
    } else {
      showToast(data.message, 'error');
    }
  } catch (err) {
    showToast('Yetki değiştirilemedi.', 'error');
  }
}

// -------------------------------------------------------------
// DOSYAYI BASE64'E ÇEVIR - YARDIMCI FONKSİYON
// -------------------------------------------------------------
function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result); // returns data:image/xxx;base64,...
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// -------------------------------------------------------------
// AKILLI SADECE İSİM VE DOSYA İLE ANİME EKLEME (FİX)
// -------------------------------------------------------------
async function quickSmartAddAnime() {
  const animeTitle = document.getElementById('auto-fetch-title').value.trim();
  const fileInput = document.getElementById('auto-fetch-file');

  if (!animeTitle) {
    showToast('Lütfen eklemek istediğiniz animenin adını girin.', 'error');
    return;
  }

  const btn = document.getElementById('btn-auto-fetch');
  btn.disabled = true;
  btn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Ekleniyor...`;

  try {
    let posterBase64 = '';

    // Dosya seçilmişse base64'e çevir
    if (fileInput && fileInput.files && fileInput.files[0]) {
      showToast('Kapak resmi yükleniyor...', 'info');
      posterBase64 = await fileToBase64(fileInput.files[0]);
    }

    const res = await fetch(`${API_BASE}/admin/animes`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({
        title: animeTitle,
        poster_base64: posterBase64 || ''
      })
    });
    const data = await res.json();

    if (data.success) {
      showToast(`✅ "${animeTitle}" başarıyla eklendi! Bilgiler otomatik çekildi.`, 'success');
      document.getElementById('auto-fetch-title').value = '';
      if (fileInput) fileInput.value = '';
      loadAnimes();
      updateStats();
    } else {
      showToast(data.message || 'Anime eklenemedi.', 'error');
    }
  } catch (err) {
    console.error('quickSmartAddAnime error:', err);
    showToast('Akıllı ekleme esnasında sunucu hatası oluştu.', 'error');
  } finally {
    btn.disabled = false;
    btn.innerHTML = `<i class="fa-solid fa-wand-magic-sparkles"></i> Akıllı Ekle`;
  }
}

// Save Anime (Manual Form) - FIX: Reads file input, converts to base64
async function submitAddAnimeForm(e) {
  e.preventDefault();

  const titleVal = document.getElementById('anime-title').value.trim();
  if (!titleVal) {
    showToast('Anime ismi zorunludur!', 'error');
    return;
  }

  const fileInput = document.getElementById('modal-anime-file');
  let posterBase64 = '';

  if (fileInput && fileInput.files && fileInput.files[0]) {
    try {
      posterBase64 = await fileToBase64(fileInput.files[0]);
    } catch (e) {
      showToast('Dosya okunamadı, devam edildi.', 'error');
    }
  }

  const animeData = {
    title: titleVal,
    japanese_title: document.getElementById('anime-japanese-title').value,
    genres: document.getElementById('anime-genres').value,
    release_year: parseInt(document.getElementById('anime-year').value) || 0,
    score: parseFloat(document.getElementById('anime-score').value) || 0,
    poster_base64: posterBase64,
    synopsis: document.getElementById('anime-synopsis').value,
    featured: document.getElementById('anime-featured').checked,
    editors_pick: document.getElementById('anime-editors-pick').checked
  };

  const submitBtn = e.target.querySelector('button[type="submit"]');
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Kaydediliyor...`;
  }

  try {
    const res = await fetch(`${API_BASE}/admin/animes`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(animeData)
    });
    const data = await res.json();

    if (data.success) {
      showToast(data.message, 'success');
      closeModal('add-anime-modal');
      document.getElementById('add-anime-form').reset();
      loadAnimes();
      updateStats();
    } else {
      showToast(data.message, 'error');
    }
  } catch (err) {
    showToast('Anime kaydedilemedi.', 'error');
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = `Kaydet`;
    }
  }
}

// Delete Anime
async function deleteAnime(animeId) {
  if (!confirm('Bu animeyi ve tüm bölümlerini silmek istediğinize emin misiniz?')) return;

  try {
    const res = await fetch(`${API_BASE}/admin/animes/${animeId}`, {
      method: 'DELETE',
      headers: authHeaders()
    });
    const data = await res.json();
    if (data.success) {
      showToast('Anime silindi.', 'success');
      loadAnimes();
      updateStats();
    }
  } catch (err) {
    showToast('Anime silinemedi.', 'error');
  }
}

// Manage & Add Episodes Modal
function populateAnimeDropdowns() {
  const select = document.getElementById('ep-anime-select');
  if (!select) return;

  select.innerHTML = adminAnimes.map(a => `<option value="${a.id}">${a.title}</option>`).join('');
}

function openAddEpisodeModal(animeId, animeTitle) {
  const select = document.getElementById('ep-anime-select');
  if (select && animeId) {
    select.value = animeId;
  }
  // Auto-suggest next episode number
  if (animeId) {
    const anime = adminAnimes.find(a => a.id === animeId);
    // reset form
    document.getElementById('add-episode-form').reset();
    if (select) select.value = animeId;
  }
  openModal('add-episode-modal');
}

async function submitAddEpisodeForm(e) {
  e.preventDefault();

  const episodeTitle = document.getElementById('ep-title').value.trim();
  const animeId = document.getElementById('ep-anime-select').value;
  const episodeNum = document.getElementById('ep-number').value;

  if (!animeId) {
    showToast('Lütfen bir anime seçin.', 'error');
    return;
  }
  if (!episodeNum) {
    showToast('Bölüm numarası zorunludur.', 'error');
    return;
  }
  if (!episodeTitle) {
    showToast('Bölüm başlığı zorunludur.', 'error');
    return;
  }

  const videoUrl = document.getElementById('ep-video-url').value.trim();
  const embedUrl = document.getElementById('ep-embed-url').value.trim();

  if (!videoUrl && !embedUrl) {
    showToast('En az bir video bağlantısı (MP4 veya Embed) girilmelidir.', 'error');
    return;
  }

  const epData = {
    anime_id: animeId,
    season_number: parseInt(document.getElementById('ep-season').value) || 1,
    episode_number: parseInt(episodeNum),
    title: episodeTitle,
    video_url: videoUrl,
    embed_url: embedUrl,
    server_name: document.getElementById('ep-server-name').value || 'Animaster Ultra HD'
  };

  const submitBtn = e.target.querySelector('button[type="submit"]');
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Ekleniyor...`;
  }

  try {
    const res = await fetch(`${API_BASE}/admin/episodes`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(epData)
    });
    const data = await res.json();

    if (data.success) {
      showToast('✅ Bölüm başarıyla eklendi!', 'success');
      closeModal('add-episode-modal');
      document.getElementById('add-episode-form').reset();
    } else {
      showToast(data.message || 'Bölüm eklenemedi.', 'error');
    }
  } catch (err) {
    console.error('submitAddEpisodeForm error:', err);
    showToast('Bölüm eklenirken sunucu hatası oluştu.', 'error');
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = `Bölüm Ekle`;
    }
  }
}

// Modal Helpers
function openModal(modalId) {
  const el = document.getElementById(modalId);
  if (el) el.classList.remove('hidden');
}

function closeModal(modalId) {
  const el = document.getElementById(modalId);
  if (el) el.classList.add('hidden');
}

document.addEventListener('DOMContentLoaded', () => {
  verifyAdminAccess();
});
