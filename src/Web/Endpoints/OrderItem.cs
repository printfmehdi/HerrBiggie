using HerrBiggie.Application.OrderItems.Command;
using Microsoft.AspNetCore.Http.HttpResults;

namespace HerrBiggie.Web.Endpoints;

public class OrderItems : EndpointGroupBase
{
    public override void Map(WebApplication app)
    {
        app.MapGroup(this)
            .MapPut(UpdateOrderItemQuantity, "UpdateQuantity/{id}")
            .MapDelete(DeleteOrderItem, "{id}");
    }

    public async Task<Results<NoContent, BadRequest>> UpdateOrderItemQuantity(
        ISender sender,
        int id,
        UpdateOrderItemQuantityCommand command)
    {
        await sender.Send(command);

        return TypedResults.NoContent();
    }

    public async Task<Results<NoContent, BadRequest>> DeleteOrderItem(
        ISender sender,
        int id)
    {
        await sender.Send(new DeleteOrderItemCommand(id));

        return TypedResults.NoContent();
    }
}
