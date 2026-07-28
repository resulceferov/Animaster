// Animaster Custom HTML5 Video Player Engine (with Multi-Quality & Download Support)

class AnimasterPlayer {
  constructor(containerId, options = {}) {
    this.container = document.getElementById(containerId);
    if (!this.container) return;

    this.options = options;
    this.videoUrl = options.videoUrl || options.url1080p || options.url720p || options.url480p || '';
    this.embedUrl = options.embedUrl || '';
    this.isEmbedMode = !this.videoUrl && this.embedUrl;
    this.playbackSpeed = 1;

    this.init();
  }

  init() {
    this.renderPlayerHTML();
    if (!this.isEmbedMode) {
      this.bindCustomControls();
    }
  }

  renderPlayerHTML() {
    if (this.isEmbedMode || (!this.videoUrl && this.embedUrl)) {
      // Render Iframe Embed Player
      this.container.innerHTML = `
        <div class="relative w-full aspect-video bg-black rounded-2xl overflow-hidden shadow-2xl border border-purple-900/30">
          <iframe src="${this.embedUrl}" class="w-full h-full border-0" allowfullscreen allow="autoplay; encrypted-media"></iframe>
        </div>
      `;
      return;
    }

    // Render Full Custom HTML5 Player
    this.container.innerHTML = `
      <div id="animaster-video-wrapper" class="relative w-full aspect-video bg-black rounded-2xl overflow-hidden shadow-2xl border border-purple-900/30 group selection:bg-purple-600">
        <!-- Video Element -->
        <video id="animaster-video" class="w-full h-full object-contain cursor-pointer" preload="metadata" poster="${this.options.posterUrl || ''}">
          <source id="video-source" src="${this.videoUrl}" type="video/mp4">
          Tarayıcınız HTML5 video oynatıcıyı desteklemiyor.
        </video>

        <!-- Big Center Play Button Overlay -->
        <button id="player-big-play" class="absolute inset-0 m-auto w-20 h-20 bg-purple-600/80 hover:bg-purple-600 text-white rounded-full flex items-center justify-center text-3xl shadow-2xl transition-all scale-95 group-hover:scale-100 opacity-90 hover:opacity-100 z-10">
          <i class="fa-solid fa-play ml-1"></i>
        </button>

        <!-- Custom Controls Bar Overlay -->
        <div id="player-controls" class="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/95 via-black/70 to-transparent p-4 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-20">
          
          <!-- Seekbar Progress -->
          <div class="relative w-full h-2 bg-gray-700/60 hover:h-3 rounded-full cursor-pointer transition-all flex items-center group/seek" id="player-seekbar">
            <div id="player-progress" class="h-full bg-gradient-to-r from-purple-600 to-pink-500 rounded-full w-0 transition-all"></div>
            <div id="player-thumb" class="w-3.5 h-3.5 bg-white rounded-full shadow-lg opacity-0 group-hover/seek:opacity-100 absolute left-0 -ml-1.5 transition-opacity"></div>
          </div>

          <!-- Bottom Control Buttons -->
          <div class="flex items-center justify-between text-white text-sm pt-1">
            <div class="flex items-center gap-4">
              <!-- Play / Pause -->
              <button id="btn-play-pause" class="hover:text-purple-400 text-lg transition-colors">
                <i class="fa-solid fa-play"></i>
              </button>

              <!-- Volume Control -->
              <div class="flex items-center gap-2 group/vol">
                <button id="btn-mute" class="hover:text-purple-400 transition-colors">
                  <i class="fa-solid fa-volume-high"></i>
                </button>
                <input type="range" id="vol-slider" min="0" max="1" step="0.05" value="1" class="w-16 h-1 bg-gray-600 rounded-lg accent-purple-500 cursor-pointer">
              </div>

              <!-- Time display -->
              <span class="text-xs font-mono text-gray-300">
                <span id="curr-time">00:00</span> / <span id="total-time">00:00</span>
              </span>
            </div>

            <div class="flex items-center gap-3">
              <!-- Previous Episode -->
              ${this.options.prevEpisodeId ? `
                <a href="/watch.html?id=${this.options.prevEpisodeId}" title="Önceki Bölüm" class="hover:text-purple-400 text-sm transition-colors">
                  <i class="fa-solid fa-backward-step"></i>
                </a>
              ` : ''}

              <!-- Next Episode -->
              ${this.options.nextEpisodeId ? `
                <a href="/watch.html?id=${this.options.nextEpisodeId}" title="Sonraki Bölüm" class="hover:text-purple-400 text-sm transition-colors">
                  <i class="fa-solid fa-forward-step"></i>
                </a>
              ` : ''}

              <!-- Quality Selector Dropdown -->
              <select id="select-quality" class="bg-purple-950/80 border border-purple-500/40 text-xs text-purple-200 font-bold rounded-lg px-2 py-1 focus:outline-none cursor-pointer">
                <option value="1080p">1080p (Full HD)</option>
                <option value="720p">720p (HD)</option>
                <option value="480p">480p (SD)</option>
              </select>

              <!-- Speed Selector Dropdown -->
              <select id="select-speed" class="bg-black/60 border border-white/20 text-xs text-white rounded-lg px-2 py-1 focus:outline-none cursor-pointer">
                <option value="0.5">0.5x</option>
                <option value="0.75">0.75x</option>
                <option value="1" selected>1.0x (Normal)</option>
                <option value="1.25">1.25x</option>
                <option value="1.5">1.5x</option>
                <option value="2">2.0x</option>
              </select>

              <!-- Download Button -->
              <a href="${this.videoUrl}" download target="_blank" title="Bölümü İndir" class="hover:text-pink-400 text-sm transition-colors text-purple-400">
                <i class="fa-solid fa-download"></i>
              </a>

              <!-- Fullscreen -->
              <button id="btn-fullscreen" class="hover:text-purple-400 text-base transition-colors">
                <i class="fa-solid fa-expand"></i>
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  bindCustomControls() {
    const video = document.getElementById('animaster-video');
    const bigPlay = document.getElementById('player-big-play');
    const playPauseBtn = document.getElementById('btn-play-pause');
    const muteBtn = document.getElementById('btn-mute');
    const volSlider = document.getElementById('vol-slider');
    const seekbar = document.getElementById('player-seekbar');
    const progress = document.getElementById('player-progress');
    const thumb = document.getElementById('player-thumb');
    const currTimeText = document.getElementById('curr-time');
    const totalTimeText = document.getElementById('total-time');
    const speedSelect = document.getElementById('select-speed');
    const qualitySelect = document.getElementById('select-quality');
    const fullscreenBtn = document.getElementById('btn-fullscreen');
    const wrapper = document.getElementById('animaster-video-wrapper');

    if (!video) return;

    // Format Seconds to MM:SS
    const formatTime = (sec) => {
      if (isNaN(sec)) return '00:00';
      const m = Math.floor(sec / 60);
      const s = Math.floor(sec % 60);
      return `${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}`;
    };

    // Toggle Play/Pause
    const togglePlay = () => {
      if (video.paused) {
        video.play();
        bigPlay.classList.add('hidden');
        playPauseBtn.innerHTML = '<i class="fa-solid fa-pause"></i>';
      } else {
        video.pause();
        bigPlay.classList.remove('hidden');
        playPauseBtn.innerHTML = '<i class="fa-solid fa-play"></i>';
      }
    };

    video.addEventListener('click', togglePlay);
    bigPlay.addEventListener('click', togglePlay);
    playPauseBtn.addEventListener('click', togglePlay);

    // Update Progress & Time
    video.addEventListener('timeupdate', () => {
      const pct = (video.currentTime / video.duration) * 100;
      progress.style.width = `${pct}%`;
      thumb.style.left = `${pct}%`;
      currTimeText.textContent = formatTime(video.currentTime);
      totalTimeText.textContent = formatTime(video.duration);

      if (this.options.onProgress && Math.floor(video.currentTime) % 10 === 0) {
        this.options.onProgress(video.currentTime);
      }
    });

    // Seek
    seekbar.addEventListener('click', (e) => {
      const rect = seekbar.getBoundingClientRect();
      const pos = (e.clientX - rect.left) / rect.width;
      video.currentTime = pos * video.duration;
    });

    // Volume
    volSlider.addEventListener('input', (e) => {
      video.volume = e.target.value;
      if (video.volume === 0) {
        muteBtn.innerHTML = '<i class="fa-solid fa-volume-xmark"></i>';
      } else {
        muteBtn.innerHTML = '<i class="fa-solid fa-volume-high"></i>';
      }
    });

    muteBtn.addEventListener('click', () => {
      if (video.volume > 0) {
        video.volume = 0;
        volSlider.value = 0;
        muteBtn.innerHTML = '<i class="fa-solid fa-volume-xmark"></i>';
      } else {
        video.volume = 1;
        volSlider.value = 1;
        muteBtn.innerHTML = '<i class="fa-solid fa-volume-high"></i>';
      }
    });

    // Speed
    speedSelect.addEventListener('change', (e) => {
      video.playbackRate = parseFloat(e.target.value);
    });

    // Quality selection switch
    qualitySelect.addEventListener('change', (e) => {
      const q = e.target.value;
      const currentTime = video.currentTime;
      const isPaused = video.paused;

      let newSrc = this.options.videoUrl;
      if (q === '1080p' && this.options.url1080p) newSrc = this.options.url1080p;
      if (q === '720p' && this.options.url720p) newSrc = this.options.url720p;
      if (q === '480p' && this.options.url480p) newSrc = this.options.url480p;

      video.src = newSrc;
      video.currentTime = currentTime;
      if (!isPaused) video.play();

      if (typeof showToast === 'function') {
        showToast(`Kalite ${q} olarak değiştirildi.`, 'info');
      }
    });

    // Fullscreen
    fullscreenBtn.addEventListener('click', () => {
      if (!document.fullscreenElement) {
        wrapper.requestFullscreen().catch(err => console.error(err));
      } else {
        document.exitFullscreen();
      }
    });
  }
}

window.AnimasterPlayer = AnimasterPlayer;
