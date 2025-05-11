namespace HerrBiggie.Application.Orders.Dtos;

public record GetOrdersBySessionIdDto(
    List<OrderDetailsDto> Orders,
    decimal TotalPriceOfAllOrders
);
