namespace HerrBiggie.Application.Admin.Orders.Dtos;

public record AdminOrdersDto
{
    public required List<OrderDto> Orders { get; init; }

    public int TotalCount { get; init; }
}
