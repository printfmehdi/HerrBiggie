using HerrBiggie.Domain.Enums;

namespace HerrBiggie.Application.Orders.Dtos;

public record OrderDetailsDto(
    int Id,
    int CustomerId,
    decimal TotalPrice,
    OrderStatus Status,
    PaymentStatus PaymentStatus,
    PaymentMethod PaymentMethod,
    DateTimeOffset? PaidAt,
    string? PaymentFailureCode,
    string? PaymentFailureMessage,
    string? CustomerNote,
    List<OrderItemDto> Items
);
