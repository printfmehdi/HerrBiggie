using HerrBiggie.Application.Admin.Products.Commands.SetProductAvailability;
using HerrBiggie.Application.Products.Dtos;
using HerrBiggie.Application.Products.Queries.GetProducts;
using Microsoft.AspNetCore.Http.HttpResults;

namespace HerrBiggie.Web.Endpoints.Admin;

public class AdminProducts : EndpointGroupBase
{
    public override void Map(WebApplication app)
    {
        var group = app.MapGroup(this)
            .RequireAuthorization(policyBuilder =>
                policyBuilder.RequireRole("Kitchen"));

        group.MapGet("AdminGetProducts", GetProducts);
        group.MapPut(UpdateAvailability, "{id}/availability");
    }

    public async Task<Ok<List<ProductDto>>> GetProducts(ISender sender)
    {
        var result = await sender.Send(new GetProductsQuery());

        return TypedResults.Ok(result);
    }

    public async Task<Results<NoContent, BadRequest>> UpdateAvailability(
        int id,
        SetProductAvailabilityCommand command,
        ISender sender)
    {
        if (id != command.ProductId)
        {
            return TypedResults.BadRequest();
        }

        await sender.Send(command);

        return TypedResults.NoContent();
    }
}
