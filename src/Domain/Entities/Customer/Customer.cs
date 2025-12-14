using HerrBiggie.Domain.Entities.Orders;

namespace HerrBiggie.Domain.Entities.Users;

public class Customer : BaseAuditableEntity
{
    public required string SessionId { get; set; }

    public string? Name { get; set; }

    public string? PhoneNumber { get; set; }

    public ICollection<Order> Orders { get; set; } = [];
}

