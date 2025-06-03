using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace HerrBiggie.Infrastructure.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddExtraPriceToOrderItemIngredientModification : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<decimal>(
                name: "ExtraPrice",
                table: "OrderItemIngredientModifications",
                type: "decimal(18,2)",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "ExtraPrice",
                table: "OrderItemIngredientModifications");
        }
    }
}
