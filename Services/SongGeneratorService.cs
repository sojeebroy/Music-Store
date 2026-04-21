using MusicStore.Models;
using System.Text.Json;

namespace MusicStore.Services;

public class SongGeneratorService
{
    private const int PageSize = 10;
    private readonly Dictionary<string, LocaleData> _locales = [];
    private readonly ILogger<SongGeneratorService> _logger;
    private readonly string _localesPath;

    public SongGeneratorService(ILogger<SongGeneratorService> logger, IWebHostEnvironment env)
    {
        _logger = logger;
        _localesPath = Path.Combine(env.ContentRootPath, "Locales");
        LoadLocales();
    }

    private void LoadLocales()
    {
        try
        {
            if (!Directory.Exists(_localesPath))
            {
                _logger.LogWarning("Locales directory not found at {Path}", _localesPath);
                return;
            }

            var jsonOptions = new JsonSerializerOptions { PropertyNameCaseInsensitive = true };
            var jsonFiles = Directory.GetFiles(_localesPath, "*.json");
            foreach (var filePath in jsonFiles)
            {
                var fileName = Path.GetFileNameWithoutExtension(filePath);
                var json = File.ReadAllText(filePath);
                var localeData = JsonSerializer.Deserialize<LocaleData>(json, jsonOptions);
                if (localeData != null)
                {
                    _locales[fileName] = localeData;
                    _logger.LogInformation("Loaded locale: {Locale}", fileName);
                }
            }
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error loading locales");
        }
    }

    public List<string> GetAvailableLocales()
    {
        return _locales.Keys.OrderBy(k => k).ToList();
    }

    public List<SongRecord> GenerateSongs(string locale, long seed, int page, double likesAverage)
    {
        if (!_locales.TryGetValue(locale, out var localeData))
        {
            throw new ArgumentException($"Locale '{locale}' not found");
        }

        var songs = new List<SongRecord>();
        long effectiveSeed = seed * 6364136223846793005L + page;

        for (int i = 0; i < PageSize; i++)
        {
            int recordIndex = (page - 1) * PageSize + i;
            
            // Separate RNGs for content and likes
            var contentRng = new Random((int)((effectiveSeed + recordIndex) & 0x7FFFFFFF));
            var likesRng = new Random((int)((effectiveSeed + recordIndex + 9999) & 0x7FFFFFFF));

            var song = new SongRecord
            {
                Index = recordIndex + 1,
                SongTitle = GenerateSongTitle(localeData, contentRng),
                Artist = GenerateArtist(localeData, contentRng),
                Album = GenerateAlbum(localeData, contentRng),
                Genre = localeData.Genres[contentRng.Next(localeData.Genres.Count)],
                LikeCount = GenerateLikeCount(likesAverage, likesRng),
                LyricLines = GenerateLyrics(localeData, contentRng)
            };

            songs.Add(song);
        }

        return songs;
    }

    private string GenerateSongTitle(LocaleData localeData, Random rng)
    {
        var adjective = localeData.Adjectives[rng.Next(localeData.Adjectives.Count)];
        var noun = localeData.Nouns[rng.Next(localeData.Nouns.Count)];
        return $"{adjective} {noun}";
    }

    private string GenerateArtist(LocaleData localeData, Random rng)
    {
        if (rng.NextDouble() < 0.5)
        {
            // Band name
            var adjective = localeData.Adjectives[rng.Next(localeData.Adjectives.Count)];
            var noun = localeData.Nouns[rng.Next(localeData.Nouns.Count)];
            var suffix = localeData.BandSuffixes[rng.Next(localeData.BandSuffixes.Count)];
            return $"The {adjective} {noun} {suffix}";
        }
        else
        {
            // Personal name
            var firstName = localeData.FirstNames[rng.Next(localeData.FirstNames.Count)];
            var lastName = localeData.LastNames[rng.Next(localeData.LastNames.Count)];
            return $"{firstName} {lastName}";
        }
    }

    private string GenerateAlbum(LocaleData localeData, Random rng)
    {
        if (rng.NextDouble() < 0.3)
        {
            return "Single";
        }
        else
        {
            var albumWord = localeData.AlbumWords[rng.Next(localeData.AlbumWords.Count)];
            var noun = localeData.Nouns[rng.Next(localeData.Nouns.Count)];
            return $"{albumWord} {noun}";
        }
    }

    private int GenerateLikeCount(double likesAverage, Random rng)
    {
        int floor = (int)likesAverage;
        double frac = likesAverage - floor;
        return floor + (rng.NextDouble() < frac ? 1 : 0);
    }

    private List<string> GenerateLyrics(LocaleData localeData, Random rng)
    {
        var lyrics = new List<string>();
        for (int i = 0; i < 12; i++)
        {
            var phrase1 = localeData.LyricPhrases[rng.Next(localeData.LyricPhrases.Count)];
            var phrase2 = localeData.LyricPhrases[rng.Next(localeData.LyricPhrases.Count)];
            lyrics.Add($"{phrase1} {phrase2}");
        }
        return lyrics;
    }
}
