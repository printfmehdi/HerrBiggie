using HerrBiggie.Application.Admin.Orders.Dtos;
using HerrBiggie.Application.Admin.Orders.Queries.GetOrder;
using HerrBiggie.Application.Admin.Orders.Queries.GetOrders;
using HerrBiggie.Application.Orders.Commands.UpdateStatus;
using HerrBiggie.Application.Admin.Vouchers.Commands.CreateVoucher;
using HerrBiggie.Application.Admin.Vouchers.Commands.DeleteVoucher;
using HerrBiggie.Application.Admin.Vouchers.Dtos;
using HerrBiggie.Application.Admin.Vouchers.Queries.GetVouchers;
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
        group.MapGet("orders/{id}", GetOrder);
        group.MapPut(UpdateOrderStatus, "orders/{id}/status");
        group.MapPost(CreateVoucher, "vouchers");
        group.MapGet("vouchers", GetVouchers);
        group.MapDelete(DeleteVoucher, "vouchers/{id}");
    }

    public async Task<Ok<AdminOrdersDto>> GetOrders(ISender sender)
    {
        var result = await sender.Send(new GetAdminOrdersQuery());

        return TypedResults.Ok(result);
    }

    public async Task<Ok<OrderDto>> GetOrder(
        ISender sender,
        int id)
    {
        var result = await sender.Send(new GetAdminOrderQuery(id));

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

    public async Task<Created<int>> CreateVoucher(
        ISender sender,
        CreateVoucherCommand command)
    {
        var id = await sender.Send(command);

        return TypedResults.Created($"/api/AdminOrders/vouchers/{id}", id);
    }

    public async Task<Ok<List<VoucherDto>>> GetVouchers(ISender sender)
    {
        var result = await sender.Send(new GetVouchersQuery());
        return TypedResults.Ok(result);
    }

    public async Task<Results<NoContent, NotFound>> DeleteVoucher(
        ISender sender,
        int id)
    {
        var success = await sender.Send(new DeleteVoucherCommand(id));

        return success ? TypedResults.NoContent() : TypedResults.NotFound();
    }
}
