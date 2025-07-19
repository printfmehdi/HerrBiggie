namespace HerrBiggie.Application.Orders.Dtos;

public record CreateOrderItemDto (
    int ProductId,
    int? ProductVariantId,
    int Quantity,
    List<IngredientModificationDto> IngredientModifications,
    List<OptionSelectionDto> OptionSelections
);

