using HerrBiggie.Domain.Enums;

namespace HerrBiggie.Application.Orders.Dtos;

public record OrderPaymentDetailsDto(
    PaymentStatus Status,
    PaymentMethod Method,
    string? Provider,
    string? IntentId,
    DateTimeOffset? PaidAt,
    string? FailureCode,
    string? FailureMessage);
