let lyricsIntervals = [];
let currentLyricIndex = 0;
let lyricsContainer = null;

function startLyrics(container, lines, bpm) {
  stopLyrics(); 

  lyricsContainer = container;
  currentLyricIndex = 0;

  const lineDisplayTime = (60 / bpm * 4 * 1000); 

  updateLyricHighlight();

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
      
      const containerRect = lyricsContainer.getBoundingClientRect();
      const lineRect = line.getBoundingClientRect();

      if (lineRect.top < containerRect.top || lineRect.bottom > containerRect.bottom) {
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
