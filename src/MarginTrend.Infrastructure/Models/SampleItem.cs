namespace MarginTrend.Infrastructure.Models;

public class SampleItem
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public decimal Value { get; set; }
    public DateTime CreatedAt { get; set; }
}

public class CreateSampleItemRequest
{
    public string Name { get; set; } = string.Empty;
    public decimal Value { get; set; }
}

public class UpdateSampleItemRequest
{
    public string Name { get; set; } = string.Empty;
    public decimal Value { get; set; }
}
