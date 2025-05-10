using HerrBiggie.Application.Orders.Commands.CreateOrder;
using HerrBiggie.Application.Orders.Dtos;
using HerrBiggie.Application.Orders.Queries.GetOrderDetails;
using Microsoft.AspNetCore.Http.HttpResults;

namespace HerrBiggie.Web.Endpoints;

public class Orders : EndpointGroupBase
{
    public override void Map(WebApplication app)
    {
        app.MapGroup(this)
            .MapGet(GetOrderDetails, "{id}")
            .MapPost(CreateOrder);
    }

    public async Task<Created<int>> CreateOrder(ISender sender, CreateOrderCommand command)
    {
        var id = await sender.Send(command);

        return TypedResults.Created($"/{nameof(Orders)}/{id}", id);
    }

    public async Task<Ok<OrderDetailsDto>> GetOrderDetails(ISender sender, int id)
    {
        var result = await sender.Send(new GetOrderDetailsQuery(id));

        return TypedResults.Ok(result);
    }
}
