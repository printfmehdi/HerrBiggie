namespace HerrBiggie.Web.Dtos.Order;

public record AdminOrdersDto
{
    public required List<OrderDto> Orders { get; init; }

    public int TotalCount { get; init; }
}
