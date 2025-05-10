namespace HerrBiggie.Application.Orders.Dtos;

public record CreateOrderItemDto (
    int ProductId,
    int Quantity
);

