namespace MusicStore.Models;

public class SongRecord
{
    public int Index { get; set; }
    public string SongTitle { get; set; } = string.Empty;
    public string Artist { get; set; } = string.Empty;
    public string Album { get; set; } = string.Empty;
    public string Genre { get; set; } = string.Empty;
    public int LikeCount { get; set; }
    public List<string> LyricLines { get; set; } = [];
}
