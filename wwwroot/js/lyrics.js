// Lyrics display with live scroll sync
let lyricsIntervals = [];
let currentLyricIndex = 0;
let lyricsContainer = null;

function startLyrics(container, lines, bpm) {
  stopLyrics(); // Clear any previous state

  lyricsContainer = container;
  currentLyricIndex = 0;

  // Time per line in milliseconds
  const lineDisplayTime = (60 / bpm * 4 * 1000); // in ms

  // Initial highlight
  updateLyricHighlight();

  // Setup interval to advance to next line
  const interval = setInterval(() => {
    currentLyricIndex++;
    if (currentLyricIndex >= lines.length) {
      stopLyrics();
      return;
    }
    updateLyricHighlight();
  }, lineDisplayTime);

  lyricsIntervals.push(interval);
}

function updateLyricHighlight() {
  if (!lyricsContainer) return;

  const lines = lyricsContainer.querySelectorAll('.lyric-line');
  lines.forEach((line, index) => {
    line.classList.remove('active');
    if (index === currentLyricIndex) {
      line.classList.add('active');
      // Scroll only within the lyrics container (not the page)
      const containerRect = lyricsContainer.getBoundingClientRect();
      const lineRect = line.getBoundingClientRect();

      // Check if line is outside container's view
      if (lineRect.top < containerRect.top || lineRect.bottom > containerRect.bottom) {
        // Calculate scroll offset relative to container
        const scrollOffset = line.offsetTop - lyricsContainer.offsetTop - (lyricsContainer.clientHeight / 2) + (line.clientHeight / 2);
        lyricsContainer.scrollTop = Math.max(0, scrollOffset);
      }
    }
  });
}

function stopLyrics() {
  lyricsIntervals.forEach(interval => clearInterval(interval));
  lyricsIntervals = [];
  currentLyricIndex = 0;

  if (lyricsContainer) {
    lyricsContainer.querySelectorAll('.lyric-line').forEach(line => {
      line.classList.remove('active');
    });
  }

  lyricsContainer = null;
}
