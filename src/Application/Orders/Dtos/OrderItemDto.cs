namespace HerrBiggie.Application.Orders.Dtos;

public record OrderItemDto(
    int Id,
    int ProductId,
    int? ProductVariantId,
    string ProductName,
    int Quantity,
    decimal UnitPrice,
    List<OrderItemIngredientModificationDto> IngredientModifications,
    List<OrderItemOptionSelectionDto> OptionSelections
);
