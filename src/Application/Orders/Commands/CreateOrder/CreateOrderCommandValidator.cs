namespace HerrBiggie.Application.Orders.Commands.CreateOrder
{
    public class CreateOrderCommandValidator : AbstractValidator<CreateOrderCommand>
    {
        public CreateOrderCommandValidator()
        {
            RuleFor(x => x.OrderItems)
                .NotEmpty()
                    .WithMessage("Order must contain at least one item.");

            RuleFor(x => x.CustomerNote)
                .MaximumLength(500)
                .When(x => !string.IsNullOrEmpty(x.CustomerNote))
                .WithMessage("Customer note cannot exceed 500 characters");
        }
    }
}
