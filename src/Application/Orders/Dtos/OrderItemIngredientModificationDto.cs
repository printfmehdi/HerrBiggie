namespace HerrBiggie.Application.Orders.Dtos;

using HerrBiggie.Domain.Enums;

public record OrderItemIngredientModificationDto(
    int IngredientId,
    string IngredientName,
    ModificationType ModificationType,
    decimal? ExtraPrice);
