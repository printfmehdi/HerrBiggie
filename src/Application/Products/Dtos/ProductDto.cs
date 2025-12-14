using HerrBiggie.Domain.Entities.Products;

namespace HerrBiggie.Application.Products.Dtos;

public record ProductDto(
    int Id,
    string Name,
    string? Description,
    decimal Price,
    string? ImageUrl,
    bool IsAvailable,
    string CategoryName)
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
                .ForCtorParam(nameof(IsAvailable), opt => opt.MapFrom(src => src.IsAvailable))
                .ForCtorParam(nameof(CategoryName), opt => opt.MapFrom(src => src.Category.Name));
        }
    }
}
