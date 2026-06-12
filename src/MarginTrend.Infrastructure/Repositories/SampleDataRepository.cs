using Dapper;
using MarginTrend.Infrastructure.Database;
using MarginTrend.Infrastructure.Models;

namespace MarginTrend.Infrastructure.Repositories;

public class SampleDataRepository(PostgresConnectionFactory connectionFactory)
{
    public async Task<IReadOnlyList<SampleItem>> GetAllAsync()
    {
        await using var conn = connectionFactory.CreateConnection();
        await conn.OpenAsync();
        var rows = await conn.QueryAsync<SampleItem>(
            "SELECT id, name, value, created_at AS CreatedAt FROM sample_items ORDER BY id");
        return rows.ToList();
    }

    public async Task<SampleItem?> GetByIdAsync(int id)
    {
        await using var conn = connectionFactory.CreateConnection();
        await conn.OpenAsync();
        return await conn.QuerySingleOrDefaultAsync<SampleItem>(
            "SELECT id, name, value, created_at AS CreatedAt FROM sample_items WHERE id = @id",
            new { id });
    }

    public async Task<SampleItem> CreateAsync(CreateSampleItemRequest request)
    {
        await using var conn = connectionFactory.CreateConnection();
        await conn.OpenAsync();
        return await conn.QuerySingleAsync<SampleItem>(
            """
            INSERT INTO sample_items (name, value)
            VALUES (@Name, @Value)
            RETURNING id, name, value, created_at AS CreatedAt
            """,
            request);
    }

    public async Task<SampleItem?> UpdateAsync(int id, UpdateSampleItemRequest request)
    {
        await using var conn = connectionFactory.CreateConnection();
        await conn.OpenAsync();
        return await conn.QuerySingleOrDefaultAsync<SampleItem>(
            """
            UPDATE sample_items
            SET name = @Name, value = @Value
            WHERE id = @id
            RETURNING id, name, value, created_at AS CreatedAt
            """,
            new { id, request.Name, request.Value });
    }

    public async Task<bool> DeleteAsync(int id)
    {
        await using var conn = connectionFactory.CreateConnection();
        await conn.OpenAsync();
        var affected = await conn.ExecuteAsync("DELETE FROM sample_items WHERE id = @id", new { id });
        return affected > 0;
    }
}
