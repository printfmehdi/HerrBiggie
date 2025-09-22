using HerrBiggie.Domain.Enums;

namespace HerrBiggie.Application.Orders.Dtos;

public record OrderDetailsDto(
    int Id,
    int CustomerId,
    decimal TotalPrice,
    OrderStatus Status,
    OrderPaymentDetailsDto Payment,
    string? CustomerNote,
    List<OrderItemDto> Items
);
