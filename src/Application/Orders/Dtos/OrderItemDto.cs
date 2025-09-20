namespace HerrBiggie.Application.Orders.Dtos;

using HerrBiggie.Domain.Enums;

public record OrderItemDto(
    int Id,
    int ProductId,
    string ProductName,
    int Quantity,
    decimal UnitPrice,
    bool IsVeggie,
    PortionSize PortionSize,
    List<OrderItemIngredientModificationDto> IngredientModifications
);
