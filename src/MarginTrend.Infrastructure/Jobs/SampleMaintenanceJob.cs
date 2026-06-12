using Hangfire;
using Microsoft.Extensions.Logging;

namespace MarginTrend.Infrastructure.Jobs;

public class SampleMaintenanceJob(ILogger<SampleMaintenanceJob> logger)
{
    [AutomaticRetry(Attempts = 1)]
    public Task Execute()
    {
        logger.LogInformation("SampleMaintenanceJob calisti (ornek iskelet job).");
        return Task.CompletedTask;
    }
}
