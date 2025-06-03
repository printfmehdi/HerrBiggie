namespace HerrBiggie.Application.Orders.Dtos;

public record OrderItemDto(
    int Id,
    int ProductId,
    string ProductName,
    int Quantity,
    decimal UnitPrice,
    List<OrderItemIngredientModificationDto> IngredientModifications
);
