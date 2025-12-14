namespace HerrBiggie.Application.Products.Dtos;

public record IngredientDto(
    int IngredientId,
    string Name,
    decimal? ExtraPrice,
    bool IsDefault);
