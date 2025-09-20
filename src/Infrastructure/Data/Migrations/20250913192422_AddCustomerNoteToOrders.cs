using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace HerrBiggie.Infrastructure.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddCustomerNoteToOrders : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "CustomerNote",
                table: "Orders",
                type: "nvarchar(max)",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "CustomerNote",
                table: "Orders");
        }
    }
}
