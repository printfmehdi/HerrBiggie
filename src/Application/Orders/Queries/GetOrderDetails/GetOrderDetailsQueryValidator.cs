namespace HerrBiggie.Application.Orders.Queries.GetOrderDetails
{
    class GetOrderDetailsQueryValidator : AbstractValidator<GetOrderDetailsQuery>
    {
        public GetOrderDetailsQueryValidator()
        {
            RuleFor(x => x.OrderId)
                 .NotNull().
                WithMessage("Session ID cannot be null.")
            .NotEmpty()
                .WithMessage("Session ID cannot be empty.");
        }
    }
}
