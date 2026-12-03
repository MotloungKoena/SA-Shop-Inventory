using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ShopInventoryAPI.Data;

namespace ShopInventoryAPI.Controllers;

[Authorize]
[Route("api/[controller]")]
[ApiController]
public class DashboardController : ControllerBase
{
    private readonly AppDbContext _context;

    public DashboardController(AppDbContext context)
    {
        _context = context;
    }

    [HttpGet("stats")]
    public async Task<IActionResult> GetStats()
    {
        var today = DateTime.UtcNow.Date;

        // 1. Calculate Today's Sales
        var todaysSales = await _context.Sales
            .Where(s => s.CreatedAt >= today)
            .SumAsync(s => s.TotalAmount);

        // 2. Count Total Products
        var totalProducts = await _context.Products.CountAsync();

        // 3. Calculate Low Stock Alerts
        // We need to find products where the sum of StockEvents <= ReorderPoint
        var lowStockCount = await _context.Products
            .Where(p => p.StockEvents.Sum(e => e.QuantityDelta) <= p.ReorderPoint)
            .CountAsync();

        return Ok(new
        {
            todaysSales = todaysSales,
            totalProducts = totalProducts,
            lowStockCount = lowStockCount
        });
    }
}