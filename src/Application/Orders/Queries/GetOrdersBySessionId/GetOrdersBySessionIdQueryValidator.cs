namespace HerrBiggie.Application.Orders.Queries.GetOrdersBySessionId;

public class GetOrdersBySessionIdQueryValidator : AbstractValidator<GetOrdersBySessionIdQuery>
{
    public GetOrdersBySessionIdQueryValidator()
    {
        RuleFor(x => x.SessionId)
            .NotNull().
                WithMessage("Session ID cannot be null.")
            .NotEmpty()
                .WithMessage("Session ID cannot be empty.")
            .Length(36)
                .WithMessage("Session ID must be 36 characters long.")
            .Must(s => Guid.TryParse(s, out _))
                .WithMessage("Session ID must be a valid GUID.");
    }
}
