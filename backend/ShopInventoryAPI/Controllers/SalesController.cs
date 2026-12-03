using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ShopInventoryAPI.Data;
using ShopInventoryAPI.Models;

namespace ShopInventoryAPI.Controllers;

[Authorize]
[Route("api/[controller]")]
[ApiController]
public class SalesController : ControllerBase
{
    private readonly AppDbContext _context;

    public SalesController(AppDbContext context)
    {
        _context = context;
    }

    [HttpPost("checkout")]
    public async Task<IActionResult> Checkout([FromBody] CheckoutRequest request)
    {
        if (request.Items == null || request.Items.Count == 0)
            return BadRequest("Cart is empty.");

        // 1. Create the Sale record
        var sale = new Sale
        {
            PaymentMethod = request.PaymentMethod,
            TotalAmount = request.Items.Sum(i => i.Quantity * i.UnitPrice),
            Items = request.Items.Select(i => new SaleItem
            {
                ProductId = i.ProductId,
                ProductName = i.ProductName,
                Quantity = i.Quantity,
                UnitPrice = i.UnitPrice
            }).ToList()
        };

        _context.Sales.Add(sale);
        await _context.SaveChangesAsync(); // Save first to get the SaleId

        // 2. Create the StockEvents (Ledger entries) to deduct stock
        foreach (var item in sale.Items)
        {
            var stockEvent = new StockEvent
            {
                ProductId = item.ProductId,
                QuantityDelta = -item.Quantity, // NEGATIVE because it's leaving the shop
                Reason = $"Sale #{sale.Id}"
            };
            _context.StockEvents.Add(stockEvent);
        }

        await _context.SaveChangesAsync();

        return Ok(new { message = "Sale completed successfully!", saleId = sale.Id });
    }
}

public class CheckoutRequest
{
    public string PaymentMethod { get; set; } = "Cash";
    public List<CheckoutItem> Items { get; set; } = new();
}

public class CheckoutItem
{
    public int ProductId { get; set; }
    public string ProductName { get; set; } = string.Empty;
    public int Quantity { get; set; }
    public decimal UnitPrice { get; set; }
}