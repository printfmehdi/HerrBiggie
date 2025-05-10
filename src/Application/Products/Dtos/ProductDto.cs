using HerrBiggie.Application.Products.Dtos;
using HerrBiggie.Domain.Entities.Products;

namespace HerrBiggie.Application.Products.Dto;

public record ProductDto(
    int Id,
    string Name,
    string? Description,
    decimal Price,
    string? ImageUrl,
    string CategoryName,
    List<IngredientDto> Ingredients)
{
    private class Mapping : Profile
    {
        public Mapping()
        {
            CreateMap<Product, ProductDto>()
                .ForCtorParam(nameof(Id), opt => opt.MapFrom(src => src.Id))
                .ForCtorParam(nameof(Name), opt => opt.MapFrom(src => src.Name))
                .ForCtorParam(nameof(Description), opt => opt.MapFrom(src => src.Description))
                .ForCtorParam(nameof(Price), opt => opt.MapFrom(src => src.Price))
                .ForCtorParam(nameof(ImageUrl), opt => opt.MapFrom(src => src.ImageUrl))
                .ForCtorParam(nameof(CategoryName), opt => opt.MapFrom(src => src.Category.Name))
                .ForCtorParam(nameof(Ingredients), opt => opt.MapFrom(src =>
                    src.ProductIngredients.Select(pi => new IngredientDto(
                        pi.Ingredient.Name,
                        pi.Ingredient.ExtraPrice
                    )).ToList()
                ));
        }
    }
}
