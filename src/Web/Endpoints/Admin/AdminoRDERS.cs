using HerrBiggie.Application.Admin.Orders.Dtos;
using HerrBiggie.Application.Admin.Orders.Queries.GetOrders;
using HerrBiggie.Application.Orders.Commands.UpdateStatus;
using Microsoft.AspNetCore.Http.HttpResults;

namespace HerrBiggie.Web.Endpoints.Admin;

public class AdminOrders : EndpointGroupBase
{
    public override void Map(WebApplication app)
    {
        var group = app.MapGroup(this)
            .RequireAuthorization(policyBuilder =>
                policyBuilder.RequireRole("Kitchen"));

        group.MapGet("orders", GetOrders);
        group.MapPut(UpdateOrderStatus, "orders/{id}/status");
    }

    public async Task<Ok<AdminOrdersDto>> GetOrders(ISender sender)
    {
        var result = await sender.Send(new GetAdminOrdersQuery());

        return TypedResults.Ok(result);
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
}
