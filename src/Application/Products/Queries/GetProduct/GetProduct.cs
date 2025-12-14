using HerrBiggie.Application.Common.Interfaces;
using HerrBiggie.Application.Products.Dto;

namespace HerrBiggie.Application.Products.Queries.GetProduct;

public record GetProductQuery(int Id) : IRequest<ProductDto>;

public class GetProductQueryHandler : IRequestHandler<GetProductQuery, ProductDto>
{
    private readonly IApplicationDbContext _context;

    public GetProductQueryHandler(IApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<ProductDto> Handle(
        GetProductQuery request,
        CancellationToken cancellationToken)
    {
        Guard.Against.NegativeOrZero(request.Id);

        var product = await _context.Products
            .Include(p => p.Category)
            .FirstOrDefaultAsync(p => p.Id == request.Id, cancellationToken);

        Guard.Against.NotFound(request.Id, product);

        return new ProductDto(
            Id: product.Id,
            Name: product.Name,
            Description: product.Description,
            Price: product.Price,
            ImageUrl: product.ImageUrl,
            IsAvailable: product.IsAvailable,
            CategoryName: product.Category.Name
        );
    }
}






