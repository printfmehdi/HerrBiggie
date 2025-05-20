using HerrBiggie.Application.Orders.Commands.CreateOrder;
using HerrBiggie.Application.Orders.Commands.DeleteOrder;
using HerrBiggie.Application.Orders.Commands.UpdateStatus;
using HerrBiggie.Application.Orders.Dtos;
using HerrBiggie.Application.Orders.Queries.GetOrderDetails;
using HerrBiggie.Application.Orders.Queries.GetOrdersBySessionId;
using Microsoft.AspNetCore.Http.HttpResults;

namespace HerrBiggie.Web.Endpoints;

public class Orders : EndpointGroupBase
{
    public override void Map(WebApplication app)
    {
        app.MapGroup(this)
            .MapGet(GetOrderDetails, "{id}")
            .MapGet(GetOrdersBySessionId, "Session/{sessionId}")
            .MapPost(CreateOrder)
            .MapPut(UpdateOrderStatus, "UpdateStatus/{id}")
            .MapDelete(DeleteOrder, "{id}");
    }

    public async Task<Ok<OrderDetailsDto>> GetOrderDetails(
        ISender sender,
        int id)
    {
        var result = await sender.Send(new GetOrderDetailsQuery(id));

        return TypedResults.Ok(result);
    }

    public async Task<Ok<GetOrdersBySessionIdDto>> GetOrdersBySessionId(
        ISender sender,
        string sessionId)
    {
        var result = await sender.Send(new GetOrdersBySessionIdQuery(sessionId));

        return TypedResults.Ok(result);
    }


    public async Task<Created<int>> CreateOrder(
        ISender sender,
        CreateOrderCommand command)
    {
        var id = await sender.Send(command);

        return TypedResults.Created($"/{nameof(Orders)}/{id}", id);
    }

    public async Task<Results<NoContent, BadRequest>> UpdateOrderStatus(
       ISender sender,
       int id,
       UpdateOrderStatusCommand command)
    {
        if (id != command.OrderId)
            return TypedResults.BadRequest();

        await sender.Send(command);

        return TypedResults.NoContent();
    }

    public async Task<NoContent> DeleteOrder(
        ISender sender,
        int id)
    {
        await sender.Send(new DeleteOrderCommand(id));

        return TypedResults.NoContent();
    }
}
