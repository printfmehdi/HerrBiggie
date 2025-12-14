namespace HerrBiggie.Application.Products.Queries.GetIngredientsForProduct
{
    public class GetIngredientsForProductQueryValidator : AbstractValidator<GetIngredientsForProductIdQuery>
    {
        public GetIngredientsForProductQueryValidator()
        {
            RuleFor(x => x.Id)
                .GreaterThan(0)
                .WithMessage("Product ID must be greater than zero");
        }
    }
}
