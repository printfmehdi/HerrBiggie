namespace HerrBiggie.Application.Products.Dtos;

public record ProductIngredientDto(
    int IngredientId,
    string Name,
    decimal? ExtraPrice,
    bool IsDefault);
