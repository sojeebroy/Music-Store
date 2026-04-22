// Main app controller for Music Store
class MusicApp {
  constructor() {
    this.currentLocale = 'en-US';
    this.currentSeed = 58933423;
    this.currentLikes = 5.0;
    this.currentPage = 1;
    this.currentView = 'table'; // 'table' or 'gallery'
    this.allSongs = [];
    this.debounceTimer = null;
    this.isLoading = false;

    this.init();
  }

  async init() {
    this.setupToolbar();
    await this.loadLocales();
    await this.loadInitialData();
  }

  setupToolbar() {
    // Language select
    document.getElementById('languageSelect').addEventListener('change', (e) => {
      this.currentLocale = e.target.value;
      this.handleParameterChange();
    });

    // Seed input
    document.getElementById('seedInput').addEventListener('change', (e) => {
      this.currentSeed = BigInt(e.target.value);
      this.handleParameterChange();
    });

    // Shuffle button
    document.getElementById('shuffleBtn').addEventListener('click', () => {
      this.currentSeed = BigInt(Math.floor(Math.random() * 1e13));
      document.getElementById('seedInput').value = this.currentSeed.toString();
      this.handleParameterChange();
    });

    // Likes slider
    const likesSlider = document.getElementById('likesSlider');
    const likesValue = document.getElementById('likesValue');
    likesSlider.addEventListener('input', (e) => {
      this.currentLikes = parseFloat(e.target.value);
      likesValue.textContent = this.currentLikes.toFixed(1);
      this.handleLikesChange();
    });

    // View toggle buttons
    document.getElementById('tableViewBtn').addEventListener('click', () => {
      this.switchView('table');
    });
    document.getElementById('galleryViewBtn').addEventListener('click', () => {
      this.switchView('gallery');
    });

    // Initialize displays
    document.getElementById('likesValue').textContent = this.currentLikes.toFixed(1);
  }

  async loadLocales() {
    try {
      console.log('Loading locales...');
      const response = await fetch('/api/songs/locales');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const locales = await response.json();
      console.log('Locales loaded:', locales);
      const select = document.getElementById('languageSelect');
      select.innerHTML = '';
      locales.forEach(locale => {
        const option = document.createElement('option');
        option.value = locale;
        option.textContent = locale;
        if (locale === this.currentLocale) option.selected = true;
        select.appendChild(option);
      });
    } catch (error) {
      console.error('Error loading locales:', error);
      alert('Failed to load locales: ' + error.message);
    }
  }

  async loadInitialData() {
    if (this.currentView === 'table') {
      await this.loadTableData();
    } else {
      await this.loadGalleryData();
    }
  }

  async loadTableData() {
    this.currentPage = 1;
    await this.loadTablePage(this.currentPage);
  }

  async loadTablePage(page) {
    try {
      this.isLoading = true;
      const url = `/api/songs/page?locale=${this.currentLocale}&seed=${this.currentSeed}&page=${page}&likes=${this.currentLikes}`;
      console.log('Fetching:', url);
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const songs = await response.json();
      console.log('Songs loaded:', songs);
      this.allSongs = songs;
      this.renderTable(songs, page);
    } catch (error) {
      console.error('Error loading page:', error);
      alert('Failed to load songs: ' + error.message);
    } finally {
      this.isLoading = false;
    }
  }

  async loadGalleryData() {
    this.currentPage = 1;
    this.allSongs = [];
    document.getElementById('galleryGrid').innerHTML = '';
    await this.loadGalleryPage(this.currentPage);
  }

  async loadGalleryPage(page) {
    try {
      if (this.isLoading) return;
      this.isLoading = true;

      const url = `/api/songs/page?locale=${this.currentLocale}&seed=${this.currentSeed}&page=${page}&likes=${this.currentLikes}`;
      console.log('Fetching gallery page:', url);
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const songs = await response.json();
      console.log('Gallery songs loaded:', songs);

      if (songs.length === 0) {
        this.isLoading = false;
        return;
      }

      this.allSongs = this.allSongs.concat(songs);
      this.appendGalleryCards(songs);
      this.currentPage++;
    } catch (error) {
      console.error('Error loading gallery page:', error);
      alert('Failed to load gallery: ' + error.message);
    } finally {
      this.isLoading = false;
    }
  }

  renderTable(songs, page) {
    const tbody = document.getElementById('songsTableBody');
    tbody.innerHTML = '';

    songs.forEach((song) => {
      const row = document.createElement('tr');
      row.className = 'expandable-row';
      row.dataset.songIndex = song.index;

      row.innerHTML = `
        <td class="expand-toggle">
          <button class="expand-btn" title="Expand">▼</button>
        </td>
        <td class="index-cell">${song.index}</td>
        <td class="title-cell">${this.escapeHtml(song.songTitle)}</td>
        <td class="artist-cell">${this.escapeHtml(song.artist)}</td>
        <td class="album-cell">${song.album === 'Single' ? '<span class="single-label">Single</span>' : this.escapeHtml(song.album)}</td>
        <td class="genre-cell">${this.escapeHtml(song.genre)}</td>
      `;

      // Click anywhere on row to expand
      row.addEventListener('click', (e) => {
        e.stopPropagation();
        this.toggleRowExpansion(row, song);
      });

      tbody.appendChild(row);
    });

    this.renderTablePagination(page, Math.ceil(songs.length < 10 ? page : page + 1));
  }

  renderTablePagination(currentPage, totalPages) {
    // Simplified pagination for now
    const paginationDiv = document.getElementById('tablePagination');
    paginationDiv.innerHTML = '';

    const prevBtn = document.createElement('button');
    prevBtn.textContent = '« Prev';
    prevBtn.disabled = currentPage === 1;
    prevBtn.addEventListener('click', () => this.loadTablePage(currentPage - 1));
    paginationDiv.appendChild(prevBtn);

    for (let i = Math.max(1, currentPage - 2); i <= Math.min(totalPages, currentPage + 2); i++) {
      const btn = document.createElement('button');
      btn.textContent = i;
      btn.className = i === currentPage ? 'active' : '';
      btn.addEventListener('click', () => this.loadTablePage(i));
      paginationDiv.appendChild(btn);
    }

    const nextBtn = document.createElement('button');
    nextBtn.textContent = 'Next »';
    nextBtn.addEventListener('click', () => this.loadTablePage(currentPage + 1));
    paginationDiv.appendChild(nextBtn);
  }

    toggleRowExpansion(row, song) {
        // 1. Check if the current row is already expanded before we do anything
        const isAlreadyExpanded = row.classList.contains('expanded');

        // 2. Close ANY currently expanded rows in the table
        document.querySelectorAll('.expandable-row.expanded').forEach((r) => {
            r.classList.remove('expanded');
            // Update the button icon back to down arrow
            const btn = r.querySelector('.expand-btn');
            if (btn) btn.textContent = '▼';

            // Remove the detail row (which is always the immediate next sibling)
            const detail = r.nextElementSibling;
            if (detail && detail.classList.contains('row-detail')) {
                detail.remove();
            }
        });

        // 3. If the row wasn't expanded, we now expand it.
        // If it WAS expanded, we stop here (effectively toggling it off).
        if (!isAlreadyExpanded) {
            row.classList.add('expanded');
            // Update button icon to indicate collapse is possible
            const btn = row.querySelector('.expand-btn');
            if (btn) btn.textContent = '▲';

            const detailRow = document.createElement('tr');
            detailRow.className = 'row-detail';
            detailRow.innerHTML = `
        <td colspan="6">
          <div class="detail-content">
            <div class="cover-and-controls">
              <div class="music-info">
                <div class="song-metadata">
                  <h3>${this.escapeHtml(song.songTitle)}</h3>
                  <p>${this.escapeHtml(song.artist)}</p>
                  <p>${song.album}</p>
                </div>
                <div class="progress-container">
                  <div class="progress-bar-wrapper">
                    <span class="time-display" id="currentTime-${song.index}">0:00</span>
                    <div class="progress-bar" id="progressBar-${song.index}">
                      <div class="progress-fill" id="progressFill-${song.index}"></div>
                    </div>
                    <span class="duration-display" id="duration-${song.index}">2:12</span>
                  </div>
                </div>
              </div>
              <canvas id="cover-${song.index}" width="300" height="300" class="album-cover"></canvas>
              <div class="controls">
                <button id="play-${song.index}" class="play-btn">▶ Play</button>
                <button id="stop-${song.index}" class="stop-btn" style="display:none;">⏹ Stop</button>
                <div class="like-count">
                  <span class="heart">♥</span>
                  <span class="count">${song.likeCount}</span>
                </div>
              </div>
            </div>
            <div class="lyrics-section">
              <h4>Lyrics</h4>
              <div id="lyrics-${song.index}" class="lyrics-container"></div>
            </div>
          </div>
        </td>`;

            row.parentNode.insertBefore(detailRow, row.nextSibling);

            // --- Keep all your original logic for covers, audio, and lyrics below ---
            const canvas = detailRow.querySelector(`#cover-${song.index}`);
            generateCover(canvas, BigInt(this.currentSeed) * 6364136223846793005n + BigInt(song.index), song.songTitle, song.artist);

            const playBtn = detailRow.querySelector(`#play-${song.index}`);
            const stopBtn = detailRow.querySelector(`#stop-${song.index}`);
            const progressBar = detailRow.querySelector(`#progressBar-${song.index}`);
            const progressFill = detailRow.querySelector(`#progressFill-${song.index}`);
            const currentTimeDisplay = detailRow.querySelector(`#currentTime-${song.index}`);

            playBtn.addEventListener('click', () => {
                playSong(BigInt(this.currentSeed) * 6364136223846793005n + BigInt(song.index), {
                    onProgress: (currentTime, totalTime) => {
                        const percent = (currentTime / totalTime) * 100;
                        progressFill.style.width = percent + '%';
                        currentTimeDisplay.textContent = this.formatTime(currentTime);
                    }
                });
                playBtn.style.display = 'none';
                stopBtn.style.display = 'inline-block';
                startLyrics(detailRow.querySelector(`#lyrics-${song.index}`), song.lyricLines, 100);
            });

            stopBtn.addEventListener('click', () => {
                stopSong();
                stopLyrics();
                playBtn.style.display = 'inline-block';
                stopBtn.style.display = 'none';
                progressFill.style.width = '0%';
                currentTimeDisplay.textContent = '0:00';
            });

            progressBar.addEventListener('click', (e) => {
                const rect = progressBar.getBoundingClientRect();
                const percent = (e.clientX - rect.left) / rect.width;
                progressFill.style.width = (percent * 100) + '%';
            });

            const lyricsDiv = detailRow.querySelector(`#lyrics-${song.index}`);
            song.lyricLines.forEach(line => {
                const lineDiv = document.createElement('div');
                lineDiv.className = 'lyric-line';
                lineDiv.textContent = line;
                lyricsDiv.appendChild(lineDiv);
            });
        }
    }

  formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  }

  appendGalleryCards(songs) {
    const grid = document.getElementById('galleryGrid');
    songs.forEach(song => {
      const card = document.createElement('div');
      card.className = 'gallery-card';
      card.innerHTML = `
        <canvas width="200" height="200" class="gallery-cover"></canvas>
        <h3>${this.escapeHtml(song.songTitle)}</h3>
        <p class="artist">${this.escapeHtml(song.artist)}</p>
        <p class="album">${song.album}</p>
        <p class="genre">${this.escapeHtml(song.genre)}</p>
        <div class="likes-badge">♥ ${song.likeCount}</div>
      `;
      grid.appendChild(card);

      const canvas = card.querySelector('.gallery-cover');
      generateCover(canvas, BigInt(this.currentSeed) * 6364136223846793005n + BigInt(song.index), song.songTitle, song.artist);
    });
  }

  handleParameterChange() {
    clearTimeout(this.debounceTimer);
    this.debounceTimer = setTimeout(() => {
      if (this.currentView === 'table') {
        this.loadTableData();
      } else {
        this.loadGalleryData();
      }
    }, 200);
  }

  handleLikesChange() {
    // Only re-render like counts
    if (this.currentView === 'table') {
      this.renderTableLikeCounts();
    } else {
      this.renderGalleryLikeCounts();
    }
  }

  renderTableLikeCounts() {
    // Recalculate and update like counts without re-fetching
    this.allSongs.forEach(song => {
      const likesRng = this.createSeededRng((BigInt(this.currentSeed) * 6364136223846793005n + BigInt(song.index) + 9999n) & 0x7FFFFFFFn);
      const likeCount = this.generateLikeCount(this.currentLikes, likesRng);
      const row = document.querySelector(`tr[data-song-index="${song.index}"]`);
      if (row) {
        const detail = row.nextElementSibling;
        if (detail && detail.classList.contains('row-detail')) {
          const likeDisplay = detail.querySelector('.like-count .count');
          if (likeDisplay) likeDisplay.textContent = likeCount;
        }
      }
    });
  }

  renderGalleryLikeCounts() {
    const cards = document.querySelectorAll('.gallery-card');
    cards.forEach((card, index) => {
      const song = this.allSongs[index];
      if (song) {
        const likesRng = this.createSeededRng((BigInt(this.currentSeed) * 6364136223846793005n + BigInt(song.index) + 9999n) & 0x7FFFFFFFn);
        const likeCount = this.generateLikeCount(this.currentLikes, likesRng);
        const badge = card.querySelector('.likes-badge');
        if (badge) badge.innerHTML = `♥ ${likeCount}`;
      }
    });
  }

  generateLikeCount(likesAverage, rng) {
    const floor = Math.floor(likesAverage);
    const frac = likesAverage - floor;
    return floor + (rng.nextDouble() < frac ? 1 : 0);
  }

  createSeededRng(seed) {
    let s = Number(seed) & 0x7FFFFFFF;
    return {
      nextDouble: () => {
        s = (s * 1103515245 + 12345) & 0x7FFFFFFF;
        return s / 0x7FFFFFFF;
      }
    };
  }

  switchView(view) {
    this.currentView = view;
    const tableView = document.getElementById('tableView');
    const galleryView = document.getElementById('galleryView');
    const tableBtn = document.getElementById('tableViewBtn');
    const galleryBtn = document.getElementById('galleryViewBtn');

    if (view === 'table') {
      tableView.style.display = 'block';
      galleryView.style.display = 'none';
      tableBtn.classList.add('active');
      galleryBtn.classList.remove('active');
      if (this.allSongs.length === 0) {
        this.loadTableData();
      }
    } else {
      tableView.style.display = 'none';
      galleryView.style.display = 'block';
      tableBtn.classList.remove('active');
      galleryBtn.classList.add('active');
      if (this.allSongs.length === 0) {
        this.loadGalleryData();
        this.setupInfiniteScroll();
      }
    }
  }

  setupInfiniteScroll() {
    const sentinel = document.getElementById('galleryScrollSentinel');
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !this.isLoading) {
          this.loadGalleryPage(this.currentPage);
        }
      },
      { threshold: 0.1 }
    );
    observer.observe(sentinel);
  }

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}

// Initialize app on page load
document.addEventListener('DOMContentLoaded', () => {
  window.musicApp = new MusicApp();
  // Setup infinite scroll observer when gallery is ready
  setTimeout(() => window.musicApp.setupInfiniteScroll(), 100);
});
