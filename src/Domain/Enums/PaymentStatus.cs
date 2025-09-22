namespace HerrBiggie.Domain.Enums;

public enum PaymentStatus
{
    Pending = 0,
    RequiresAction = 1,
    Processing = 2,
    Succeeded = 3,
    Failed = 4,
    Canceled = 5
}
