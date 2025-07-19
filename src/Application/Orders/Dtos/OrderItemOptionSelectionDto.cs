namespace HerrBiggie.Application.Orders.Dtos;

public record OrderItemOptionSelectionDto(
    int VariantOptionId,
    string VariantOptionName,
    decimal PriceAdjustment
);
