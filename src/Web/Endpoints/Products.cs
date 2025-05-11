using HerrBiggie.Application.Products.Dto;
using HerrBiggie.Application.Products.Queries.GetProducts;
using Microsoft.AspNetCore.Http.HttpResults;

namespace HerrBiggie.Web.Endpoints;

public class Products : EndpointGroupBase
{
    public override void Map(WebApplication app)
    {
        app.MapGroup(this)
            .MapGet(GetProducts);
    }

    public async Task<Ok<List<ProductDto>>> GetProducts(ISender sender)
    {
        var result = await sender.Send(new GetProductsQuery());

        return TypedResults.Ok(result);
    }
}
