// using Microsoft.AspNetCore.Authorization;
// using Microsoft.AspNetCore.Mvc;
// using Microsoft.EntityFrameworkCore;
// using System.Linq;
// using System.Threading.Tasks;

// namespace HerrBeggie.WebUI.Endpoints
// {
//    public static class AdminOrdersEndpoints
//    {
//        public static void MapAdminOrdersEndpoints(this WebApplication app)
//        {
//            app.MapGet("/api/admin/orders", GetOrders)
//                .WithName("GetAdminOrders")
//                .WithTags("AdminOrders")
//                .RequireAuthorization(new AuthorizeAttribute { Roles = "Kitchen" });

//            app.MapGet("/api/admin/orders/{id}", GetOrderById)
//                .WithName("GetAdminOrderById")
//                .WithTags("AdminOrders")
//                .RequireAuthorization(new AuthorizeAttribute { Roles = "Kitchen" });

//            app.MapPut("/api/admin/orders/{id}/status", UpdateOrderStatus)
//                .WithName("UpdateOrderStatus")
//                .WithTags("AdminOrders")
//                .RequireAuthorization(new AuthorizeAttribute { Roles = "Kitchen" });
//        }

//        private static async Task<IResult> GetOrders(
//            [FromQuery] string? status,
//            [FromServices] IApplicationDbContext context,
//            [FromServices] ICurrentUserService currentUser)
//        {
//            var query = context.Orders
//                .Include(o => o.Items)
//                    .ThenInclude(i => i.IngredientModifications)
//                .AsQueryable();

//            // Filter by status if provided
//            if (!string.IsNullOrEmpty(status))
//            {
//                if (Enum.TryParse<OrderStatus>(status, true, out var orderStatus))
//                {
//                    query = query.Where(o => o.Status == orderStatus);
//                }
//            }

//            // Order by creation date (newest first)
//            query = query.OrderByDescending(o => o.Created);

//            var orders = await query.ToListAsync();
//            var orderDtos = orders.Select(o => new OrderDto
//            {
//                Id = o.Id,
//                Status = o.Status.ToString(),
//                Items = o.Items.Select(i => new OrderItemDto
//                {
//                    Id = i.Id,
//                    Name = i.Product.Name,
//                    Quantity = i.Quantity,
//                    Price = i.Price,
//                    Modifications = i.IngredientModifications.Select(m => new IngredientModificationDto
//                    {
//                        Id = m.Id,
//                        Type = m.IsAdded ? "added" : "removed",
//                        Name = m.Ingredient.Name
//                    }).ToList()
//                }).ToList(),
//                TotalPrice = o.TotalPrice,
//                CreatedAt = o.Created,
//                UpdatedAt = o.LastModified,
//                CustomerName = o.Customer?.Name,
//                CustomerPhone = o.Customer?.PhoneNumber,
//                CustomerEmail = o.Customer?.Email,
//                Notes = o.Notes
//            });

//            return Results.Ok(new
//            {
//                Orders = orderDtos,
//                TotalCount = orderDtos.Count()
//            });
//        }

//        private static async Task<IResult> GetOrderById(
//            int id,
//            [FromServices] IApplicationDbContext context)
//        {
//            var order = await context.Orders
//                .Include(o => o.Items)
//                    .ThenInclude(i => i.Product)
//                .Include(o => o.Items)
//                    .ThenInclude(i => i.IngredientModifications)
//                        .ThenInclude(m => m.Ingredient)
//                .Include(o => o.Customer)
//                .FirstOrDefaultAsync(o => o.Id == id);

//            if (order == null)
//            {
//                return Results.NotFound();
//            }

//            var orderDto = new OrderDto
//            {
//                Id = order.Id,
//                Status = order.Status.ToString(),
//                Items = order.Items.Select(i => new OrderItemDto
//                {
//                    Id = i.Id,
//                    Name = i.Product.Name,
//                    Quantity = i.Quantity,
//                    Price = i.Price,
//                    Modifications = i.IngredientModifications.Select(m => new IngredientModificationDto
//                    {
//                        Id = m.Id,
//                        Type = m.IsAdded ? "added" : "removed",
//                        Name = m.Ingredient.Name
//                    }).ToList()
//                }).ToList(),
//                TotalPrice = order.TotalPrice,
//                CreatedAt = order.Created,
//                UpdatedAt = order.LastModified,
//                CustomerName = order.Customer?.Name,
//                CustomerPhone = order.Customer?.PhoneNumber,
//                CustomerEmail = order.Customer?.Email,
//                Notes = order.Notes
//            };

//            return Results.Ok(orderDto);
//        }

//        private static async Task<IResult> UpdateOrderStatus(
//            int id,
//            UpdateOrderStatusCommand command,
//            [FromServices] IApplicationDbContext context,
//            [FromServices] IOrderHub orderHub)
//        {
//            var order = await context.Orders
//                .Include(o => o.Items)
//                    .ThenInclude(i => i.Product)
//                .Include(o => o.Items)
//                    .ThenInclude(i => i.IngredientModifications)
//                        .ThenInclude(m => m.Ingredient)
//                .FirstOrDefaultAsync(o => o.Id == id);

//            if (order == null)
//            {
//                return Results.NotFound();
//            }

//            // Parse and validate the new status
//            if (!Enum.TryParse<OrderStatus>(command.Status, true, out var newStatus))
//            {
//                return Results.BadRequest("Invalid order status");
//            }

//            // Update the order status
//            order.Status = newStatus;
//            order.LastModified = DateTime.UtcNow;

//            await context.SaveChangesAsync();

//            // Broadcast the update via SignalR
//            var orderDto = new OrderDto
//            {
//                Id = order.Id,
//                Status = order.Status.ToString(),
//                Items = order.Items.Select(i => new OrderItemDto
//                {
//                    Id = i.Id,
//                    Name = i.Product.Name,
//                    Quantity = i.Quantity,
//                    Price = i.Price,
//                    Modifications = i.IngredientModifications.Select(m => new IngredientModificationDto
//                    {
//                        Id = m.Id,
//                        Type = m.IsAdded ? "added" : "removed",
//                        Name = m.Ingredient.Name
//                    }).ToList()
//                }).ToList(),
//                TotalPrice = order.TotalPrice,
//                CreatedAt = order.Created,
//                UpdatedAt = order.LastModified,
//                CustomerName = order.Customer?.Name,
//                CustomerPhone = order.Customer?.PhoneNumber,
//                CustomerEmail = order.Customer?.Email,
//                Notes = order.Notes
//            };

//            await orderHub.OrderUpdated(orderDto);

//            return Results.NoContent();
//        }
//    }

//    public class UpdateOrderStatusCommand
//    {
//        public string Status { get; set; } = default!;
//    }

//    public class OrderDto
//    {
//        public int Id { get; set; }
//        public string Status { get; set; } = default!;
//        public List<OrderItemDto> Items { get; set; } = new();
//        public decimal TotalPrice { get; set; }
//        public DateTime CreatedAt { get; set; }
//        public DateTime? UpdatedAt { get; set; }
//        public string? CustomerName { get; set; }
//        public string? CustomerPhone { get; set; }
//        public string? CustomerEmail { get; set; }
//        public string? Notes { get; set; }
//    }

//    public class OrderItemDto
//    {
//        public int Id { get; set; }
//        public string Name { get; set; } = default!;
//        public int Quantity { get; set; }
//        public decimal Price { get; set; }
//        public List<IngredientModificationDto>? Modifications { get; set; }
//    }

//    public class IngredientModificationDto
//    {
//        public int Id { get; set; }
//        public string Type { get; set; } = default!;
//        public string Name { get; set; } = default!;
//    }
// }

