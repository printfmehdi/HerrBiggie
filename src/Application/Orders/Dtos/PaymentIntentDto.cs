using HerrBiggie.Domain.Enums;

namespace HerrBiggie.Application.Orders.Dtos;

public record PaymentIntentDto(
    string PaymentIntentId,
    PaymentStatus Status,
    string? ClientSecret,
    bool RequiresAction,
    string Provider,
    string? FailureCode,
    string? FailureMessage);
