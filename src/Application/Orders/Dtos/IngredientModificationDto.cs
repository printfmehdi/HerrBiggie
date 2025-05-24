using HerrBiggie.Domain.Enums;

namespace HerrBiggie.Application.Orders.Dtos;

public record IngredientModificationDto(
    int IngredientId,
    ModificationType ModificationType
);
