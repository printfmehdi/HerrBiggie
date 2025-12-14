using HerrBiggie.Application.Products.Dto;
using HerrBiggie.Application.Products.Dtos;
using HerrBiggie.Application.Products.Queries.GetIngredientsForProduct;
using HerrBiggie.Application.Products.Queries.GetProduct;
using HerrBiggie.Application.Products.Queries.GetProducts;
using Microsoft.AspNetCore.Http.HttpResults;

namespace HerrBiggie.Web.Endpoints;

public class Products : EndpointGroupBase
{
    public override void Map(WebApplication app)
    {
        app.MapGroup(this)
            .MapGet(GetProduct, "{id}")
            .MapGet(GetProducts)
            .MapGet(GetIngredientsToProductId, "{id}/ingredients");
    }

    public async Task<Ok<ProductDto>> GetProduct(
        ISender sender,
        int id)
    {
        var result = await sender.Send(new GetProductQuery(-1));

        return TypedResults.Ok(result);
    }

    public async Task<Ok<List<ProductDto>>> GetProducts(ISender sender)
    {
        var result = await sender.Send(new GetProductsQuery());

        return TypedResults.Ok(result);
    }

    public async Task<Ok<List<ProductIngredientDto>>> GetIngredientsToProductId(
        int id,
        ISender sender)
    {
        var result = await sender.Send(new GetIngredientsForProductIdQuery(id));

        return TypedResults.Ok(result);
    }
}
