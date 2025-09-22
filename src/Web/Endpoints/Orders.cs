using HerrBiggie.Application.Common.Interfaces;
using HerrBiggie.Application.Orders.Commands.CreateOrder;
using HerrBiggie.Application.Orders.Commands.DeleteOrder;
using HerrBiggie.Application.Orders.Commands.ValidateVoucher;
using HerrBiggie.Application.Orders.Commands.CreatePaymentIntent;
using HerrBiggie.Application.Orders.Dtos;
using HerrBiggie.Application.Orders.Queries.GetOrderDetails;
using HerrBiggie.Application.Orders.Queries.GetOrdersBySessionId;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Mvc;

namespace HerrBiggie.Web.Endpoints;

public class Orders : EndpointGroupBase
{
    public override void Map(WebApplication app)
    {
        app.MapGroup(this)
            .MapGet(GetOrderDetails, "{id}")
            .MapGet(GetOrdersBySessionId)
            .MapPost(CreateOrder)
            .MapDelete(DeleteOrder, "{id}")
            .MapPost(ValidateVoucher, "validate-voucher/{voucherCode}")
            .MapPost(CreatePaymentIntent, "{orderId}/payments/intents");
    }

    public async Task<Ok<GetOrdersBySessionIdDto>> GetOrdersBySessionId(
        ISender sender,
        [FromServices] IUser currentUser)
    {
        var result = await sender.Send(new GetOrdersBySessionIdQuery(currentUser.SessionId));

        return TypedResults.Ok(result);
    }

    public async Task<Ok<OrderDetailsDto>> GetOrderDetails(
        ISender sender,
        int id)
    {
        Guard.Against.Null(sender, nameof(sender));

        var result = await sender.Send(new GetOrderDetailsQuery(id));

        return TypedResults.Ok(result);
    }

    public async Task<Created<int>> CreateOrder(
        ISender sender,
        CreateOrderCommand command,
        [FromServices] IUser currentUser)
    {
        Guard.Against.Null(sender, nameof(sender));
        Guard.Against.Null(command, nameof(command));
        Guard.Against.Null(currentUser, nameof(currentUser));

        command.SessionId = currentUser.SessionId;

        var id = await sender.Send(command);

        return TypedResults.Created($"/{nameof(Orders)}/{id}", id);
    }

    public async Task<NoContent> DeleteOrder(
        ISender sender,
        int id)
    {
        Guard.Against.Null(sender, nameof(sender));

        await sender.Send(new DeleteOrderCommand(id));

        return TypedResults.NoContent();
    }

    public async Task<Ok<VoucherDto>> ValidateVoucher(
        ISender sender,
        string voucherCode)
    {
        var isValid = await sender.Send(new ValidateVoucherCommand(voucherCode));

        return TypedResults.Ok(isValid);
    }

    public async Task<Ok<PaymentIntentDto>> CreatePaymentIntent(
        ISender sender,
        int orderId,
        [FromServices] IUser currentUser)
    {
        var command = new CreatePaymentIntentCommand(orderId)
        {
            SessionId = currentUser.SessionId
        };

        var result = await sender.Send(command);

        return TypedResults.Ok(result);
    }
}
