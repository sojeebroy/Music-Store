using Microsoft.AspNetCore.Mvc;
using MusicStore.Models;
using MusicStore.Services;

namespace MusicStore.Controllers;

[ApiController]
[Route("api/[controller]")]
public class SongsController : ControllerBase
{
    private readonly SongGeneratorService _songGeneratorService;

    public SongsController(SongGeneratorService songGeneratorService)
    {
        _songGeneratorService = songGeneratorService;
    }

    [HttpGet("page")]
    public IActionResult GetPage([FromQuery] string locale, [FromQuery] long seed, [FromQuery] int page, [FromQuery] double likes)
    {
        try
        {
            if (page < 1)
                page = 1;

            var songs = _songGeneratorService.GenerateSongs(locale, seed, page, likes);
            return Ok(songs);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { error = ex.Message });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { error = ex.Message });
        }
    }

    [HttpGet("locales")]
    public IActionResult GetLocales()
    {
        var locales = _songGeneratorService.GetAvailableLocales();
        return Ok(locales);
    }
}
