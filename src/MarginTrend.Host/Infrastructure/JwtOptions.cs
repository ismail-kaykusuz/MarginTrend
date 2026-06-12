namespace MarginTrend.Host.Infrastructure;

public class JwtOptions
{
    public const string SectionName = "Jwt";
    public string Key { get; set; } = string.Empty;
    public string Issuer { get; set; } = "MarginTrend";
    public string Audience { get; set; } = "MarginTrendUI";
    public int ExpirationMinutes { get; set; } = 10080;
}
