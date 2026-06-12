using Microsoft.Extensions.Configuration;
using Npgsql;

namespace MarginTrend.Infrastructure.Database;

public class PostgresConnectionFactory(IConfiguration configuration)
{
    public string ConnectionString =>
        configuration.GetConnectionString("Default")
        ?? "Host=localhost;Port=5433;Database=margintrend;Username=margintrend;Password=margintrend";

    public NpgsqlConnection CreateConnection() => new(ConnectionString);
}
