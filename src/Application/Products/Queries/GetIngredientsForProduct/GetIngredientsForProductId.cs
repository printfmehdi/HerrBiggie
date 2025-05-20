using HerrBiggie.Application.Common.Interfaces;
using HerrBiggie.Application.Products.Dtos;

namespace HerrBiggie.Application.Products.Queries.GetIngredientsForProduct
{
    public record GetIngredientsForProductIdQuery(int ProductId) : IRequest<List<ProductIngredientDto>>;

    public class GetIngredientsForProductIdQueryHandler : IRequestHandler<GetIngredientsForProductIdQuery, List<ProductIngredientDto>>
    {
        private readonly IApplicationDbContext _context;
        public GetIngredientsForProductIdQueryHandler(IApplicationDbContext context)
        {
            _context = context;
        }
        public async Task<List<ProductIngredientDto>> Handle(
            GetIngredientsForProductIdQuery request,
            CancellationToken cancellationToken)
        {
            Guard.Against.NegativeOrZero(request.ProductId, nameof(request.ProductId));

            return await _context.ProductIngredients
            .Where(pi => pi.ProductId == request.ProductId)
            .Select(pi => new ProductIngredientDto(
                pi.IngredientId,
                pi.Ingredient.Name,
                pi.Ingredient.ExtraPrice,
                pi.IsDefault
            ))
            .ToListAsync(cancellationToken);
        }
    }
}
