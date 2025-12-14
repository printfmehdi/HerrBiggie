namespace HerrBiggie.Application.Orders.Commands.CreateOrder
{
    public class CreateOrderCommandValidator : AbstractValidator<CreateOrderCommand>
    {
        public CreateOrderCommandValidator()
        {
            RuleFor(x => x.SessionId)
                .NotNull()
                    .WithMessage("Session ID cannot be null.")
                .NotEmpty()
                    .WithMessage("Session ID cannot be empty.")
                .Length(36)
                    .WithMessage("Session ID must be 36 characters long.")
                .Must(s => Guid.TryParse(s, out _))
                    .WithMessage("Session ID must be a valid GUID.");
            RuleFor(x => x.OrderItems)
                .NotNull()
                    .WithMessage("Order items cannot be null.")
                .NotEmpty()
                    .WithMessage("Order must contain at least one item.");
        }
    }
}
