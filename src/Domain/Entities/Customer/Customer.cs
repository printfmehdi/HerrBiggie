using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using HerrBiggie.Domain.Entities.Orders;

namespace HerrBiggie.Domain.Entities.Users;

public class Customer : BaseAuditableEntity
{
    public string? SessionId { get; set; }

    public string? Name { get; set; } = null;

    public string? PhoneNumber { get; set; }

    public ICollection<Order> Orders { get; set; } = new List<Order>();
}

