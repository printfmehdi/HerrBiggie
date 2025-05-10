namespace HerrBiggie.Application.Orders.Dtos;

public record OrderItemDto(
    int ProductId,
    string ProductName,
    int Quantity,
    decimal UnitPrice
);
