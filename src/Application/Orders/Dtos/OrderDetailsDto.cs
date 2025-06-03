using HerrBiggie.Domain.Enums;

namespace HerrBiggie.Application.Orders.Dtos;

public record OrderDetailsDto(
    int Id,
    int CustomerId,
    decimal TotalPrice,
    OrderStatus Status,
    List<OrderItemDto> Items
);
