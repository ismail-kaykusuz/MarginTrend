using MarginTrend.Host.Infrastructure;
using MarginTrend.Host.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Options;

namespace MarginTrend.Host.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController(IJwtTokenService jwtTokenService, IOptions<AdminAuthOptions> adminAuthOptions) : ControllerBase
{
    private const string TokenCookieName = "margintrend-token";

    [HttpPost("login")]
    [AllowAnonymous]
    public IActionResult Login([FromBody] LoginRequest request, [FromServices] IWebHostEnvironment env)
    {
        var opts = adminAuthOptions.Value;
        if (string.IsNullOrWhiteSpace(opts.Username) || string.IsNullOrWhiteSpace(opts.Password))
            return Unauthorized();

        var username = request?.Username?.Trim() ?? "";
        var password = request?.Password ?? "";
        if (!string.Equals(username, opts.Username, StringComparison.Ordinal)
            || !string.Equals(password, opts.Password, StringComparison.Ordinal))
            return Unauthorized();

        var token = jwtTokenService.CreateToken(username);
        Response.Cookies.Append(TokenCookieName, token, new CookieOptions
        {
            HttpOnly = true,
            Secure = Request.IsHttps && !env.IsDevelopment(),
            SameSite = SameSiteMode.Strict,
            MaxAge = TimeSpan.FromDays(7)
        });
        return Ok(true);
    }

    [HttpGet("permissions")]
    [Authorize]
    public IActionResult GetPermissions()
    {
        var permissions = new[] { "admin" };
        return Ok(permissions);
    }

    [HttpPost("logout")]
    [AllowAnonymous]
    public IActionResult Logout()
    {
        Response.Cookies.Delete(TokenCookieName);
        return Ok();
    }
}

public class LoginRequest
{
    public string? Username { get; set; }
    public string? Password { get; set; }
}
