namespace HerrBiggie.Application.Orders.Dtos;

public record GetOrdersBySessionIdDto(
    List<OrderDetailsDto> OrderItems,
    decimal TotalPriceOfAllOrders
);
