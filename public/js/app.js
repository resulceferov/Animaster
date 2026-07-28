// Animaster Core Client App Script

const API_BASE = '/api';

// Toast Notifications
function showToast(message, type = 'info') {
  let toastContainer = document.getElementById('toast-container');
  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.id = 'toast-container';
    toastContainer.className = 'fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full px-4';
    document.body.appendChild(toastContainer);
  }

  const toast = document.createElement('div');
  const bgClass = type === 'success' ? 'bg-emerald-600' : type === 'error' ? 'bg-rose-600' : 'bg-purple-600';
  toast.className = `${bgClass} text-white px-4 py-3 rounded-xl shadow-2xl flex items-center justify-between transition-all duration-300 transform translate-y-4 opacity-0 border border-white/10 text-sm font-medium`;
  
  toast.innerHTML = `
    <div class="flex items-center gap-2">
      <i class="fa-solid ${type === 'success' ? 'fa-circle-check' : type === 'error' ? 'fa-circle-exclamation' : 'fa-circle-info'} text-lg"></i>
      <span>${message}</span>
    </div>
    <button onclick="this.parentElement.remove()" class="opacity-70 hover:opacity-100 ml-2">
      <i class="fa-solid fa-xmark"></i>
    </button>
  `;

  toastContainer.appendChild(toast);
  setTimeout(() => {
    toast.classList.remove('translate-y-4', 'opacity-0');
  }, 10);

  setTimeout(() => {
    toast.classList.add('opacity-0', 'translate-y-4');
    setTimeout(() => toast.remove(), 300);
  }, 4000);
}

// User Authentication State Helper
function getAuthToken() {
  return localStorage.getItem('animaster_token');
}

function getCurrentUser() {
  const userStr = localStorage.getItem('animaster_user');
  return userStr ? JSON.parse(userStr) : null;
}

function logout() {
  localStorage.removeItem('animaster_token');
  localStorage.removeItem('animaster_user');
  showToast('Başarıyla çıkış yapıldı.', 'info');
  setTimeout(() => {
    window.location.href = '/';
  }, 1000);
}

// Render Global Header Component
function renderHeader() {
  const headerContainer = document.getElementById('main-header');
  if (!headerContainer) return;

  const user = getCurrentUser();
  const isAdmin = user && user.role === 'admin';

  headerContainer.className = 'sticky top-0 z-40 bg-[#0d0e15]/90 backdrop-blur-md border-b border-purple-900/20 px-4 md:px-8 py-3.5 transition-all duration-300';
  headerContainer.innerHTML = `
    <div class="max-w-7xl mx-auto flex items-center justify-between gap-4">
      
      <!-- LOGO (Animaster Branding) -->
      <a href="/" class="flex items-center gap-3 group">
        <div class="relative w-10 h-10 flex items-center justify-center rounded-xl bg-gradient-to-br from-purple-600 via-indigo-600 to-pink-600 shadow-lg shadow-purple-500/30 group-hover:scale-105 transition-transform duration-300">
          <svg class="w-6 h-6 text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.8)]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 2L3 21h4.5l2.5-5.5h8l2.5 5.5H21L12 2z"></path>
            <circle cx="12" cy="11.5" r="2.2" fill="#fff" class="animate-pulse"></circle>
            <polygon points="12,8.5 13,11 15.5,11.5 13,12.5 12,15 11,12.5 8.5,11.5 11,11" fill="currentColor"></polygon>
          </svg>
        </div>
        <div class="flex flex-col">
          <span class="text-2xl font-black tracking-wider bg-gradient-to-r from-white via-purple-200 to-purple-400 bg-clip-text text-transparent group-hover:to-pink-400 transition-all font-sans">
            ANIMASTER
          </span>
          <span class="text-[9px] text-purple-400/80 font-bold uppercase tracking-widest -mt-1">Anime İzleme Platformu</span>
        </div>
      </a>

      <!-- Navigation Links -->
      <nav class="hidden md:flex items-center gap-6 text-sm font-medium text-gray-300">
        <a href="/" class="hover:text-purple-400 transition-colors flex items-center gap-1.5">
          <i class="fa-solid fa-house text-purple-500"></i> Anasayfa
        </a>
        <a href="/#editors-picks" class="hover:text-purple-400 transition-colors flex items-center gap-1.5">
          <i class="fa-solid fa-fire text-amber-500"></i> Editörün Seçimi
        </a>
        <a href="/#popular" class="hover:text-purple-400 transition-colors flex items-center gap-1.5">
          <i class="fa-solid fa-star text-yellow-400"></i> Popüler Animeler
        </a>
      </nav>

      <!-- Search & Auth Actions -->
      <div class="flex items-center gap-3">
        <!-- Live Search Input -->
        <div class="relative hidden sm:block w-48 md:w-64">
          <input 
            type="text" 
            id="global-search-input"
            placeholder="Anime ara..." 
            class="w-full bg-[#161824] text-gray-200 text-xs rounded-xl pl-9 pr-4 py-2.5 border border-purple-900/30 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all placeholder-gray-500"
            onkeyup="if(event.key==='Enter') triggerSearch(this.value)"
          >
          <i class="fa-solid fa-magnifying-glass absolute left-3 top-3 text-gray-400 text-xs"></i>
        </div>

        ${user ? `
          <!-- User Menu (Fixed Hover Gap) -->
          <div class="relative group">
            <button class="flex items-center gap-2 bg-[#171926] hover:bg-[#202336] text-white px-3.5 py-2 rounded-xl border border-purple-500/20 transition-all">
              <div class="w-7 h-7 rounded-lg bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center font-bold text-xs uppercase">
                ${user.username.charAt(0)}
              </div>
              <span class="text-xs font-semibold hidden sm:inline max-w-[100px] truncate">${user.username}</span>
              <i class="fa-solid fa-chevron-down text-[10px] text-gray-400"></i>
            </button>

            <!-- Dropdown Container with padding bridge so hover is never lost -->
            <div class="absolute right-0 top-full pt-1.5 w-52 hidden group-hover:block transition-all z-50">
              <div class="bg-[#13141f] border border-purple-900/40 rounded-xl shadow-2xl p-1.5">
                <a href="/profile.html" class="flex items-center gap-2.5 px-3 py-2.5 text-xs text-gray-300 hover:bg-purple-900/30 rounded-lg transition-colors font-medium">
                  <i class="fa-solid fa-heart text-pink-500"></i> Favorilerim & Geçmiş
                </a>
                ${isAdmin ? `
                  <a href="/admin" class="flex items-center gap-2.5 px-3 py-2.5 text-xs text-purple-400 hover:bg-purple-900/40 rounded-lg transition-colors font-bold border-t border-purple-900/30 mt-1 pt-2">
                    <i class="fa-solid fa-shield-halved text-purple-400 text-sm"></i> Admin Paneli
                  </a>
                ` : ''}
                <button onclick="logout()" class="w-full flex items-center gap-2.5 px-3 py-2.5 text-xs text-rose-400 hover:bg-rose-950/30 rounded-lg transition-colors mt-1 border-t border-purple-900/20 font-medium">
                  <i class="fa-solid fa-right-from-bracket"></i> Çıkış Yap
                </button>
              </div>
            </div>
          </div>
        ` : `
          <!-- Login / Register Buttons -->
          <a href="/login.html" class="text-xs text-gray-300 hover:text-white px-3 py-2 rounded-xl transition-colors font-medium">
            Giriş Yap
          </a>
          <a href="/register.html" class="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-bold px-4 py-2 rounded-xl shadow-md shadow-purple-600/30 transition-all hover:scale-105">
            Kayıt Ol
          </a>
        `}
      </div>
    </div>
  `;
}

function triggerSearch(query) {
  if (query.trim()) {
    window.location.href = `/?search=${encodeURIComponent(query.trim())}`;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  renderHeader();
});
