using HerrBiggie.Domain.Enums;

namespace HerrBiggie.Application.Orders.Dtos;

public record CreateOrderItemDto (
    int ProductId,
    int Quantity,
    List<IngredientModificationDto> IngredientModifications,
    bool IsVeggie = false,
    PortionSize PortionSize = PortionSize.Normal
);

