using Microsoft.AspNetCore.SignalR;

namespace MarginTrend.Host.Hubs;

public class NotificationHub : Hub
{
    public override Task OnConnectedAsync() => base.OnConnectedAsync();
}
