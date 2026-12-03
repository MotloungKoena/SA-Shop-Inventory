using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ShopInventoryAPI.Data;
using ShopInventoryAPI.Models;
using Microsoft.AspNetCore.Authorization;

namespace ShopInventoryAPI.Controllers;

[Authorize]
[Route("api/[controller]")]
[ApiController]
public class ProductsController : ControllerBase
{
    private readonly AppDbContext _context;

    public ProductsController(AppDbContext context)
    {
        _context = context;
    }

    // GET: api/products
    [HttpGet]
    public async Task<ActionResult<IEnumerable<object>>> GetProducts()
    {
        var products = await _context.Products
            .Select(p => new
            {
                p.Id,
                p.Name,
                p.Category,
                p.CostPrice,
                p.SellingPrice,
                p.ReorderPoint,
                CurrentStock = p.StockEvents.Sum(e => e.QuantityDelta)
            })
            .ToListAsync();

        return Ok(products);
    }

    // POST: api/products
    [Authorize(Roles = "Owner")]   
    [HttpPost]
    public async Task<ActionResult<Product>> AddProduct(Product product)
    {
        _context.Products.Add(product);
        await _context.SaveChangesAsync();
        return Ok(product);
    }

    // POST: api/products/{id}/adjust-stock
    [Authorize(Roles = "Owner")]  
    [HttpPost("{id}/adjust-stock")]
    public async Task<IActionResult> AdjustStock(int id, [FromBody] StockAdjustmentRequest request)
    {
        var product = await _context.Products.FindAsync(id);
        if (product == null) return NotFound("Product not found");

        var stockEvent = new StockEvent
        {
            ProductId = id,
            QuantityDelta = request.QuantityDelta,
            Reason = request.Reason
        };

        _context.StockEvents.Add(stockEvent);
        await _context.SaveChangesAsync();

        return Ok(new { message = "Stock adjusted successfully" });
    }
}

public class StockAdjustmentRequest
{
    public int QuantityDelta { get; set; }
    public string Reason { get; set; } = "Adjustment";
}