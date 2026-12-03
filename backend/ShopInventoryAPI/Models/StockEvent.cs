using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace ShopInventoryAPI.Models;

public class StockEvent
{
    [Key]
    public int Id { get; set; }

    public int ProductId { get; set; }
    
    [JsonIgnore] // Prevents infinite loops when fetching data
    public Product? Product { get; set; }

    public int QuantityDelta { get; set; } // e.g., +10 for delivery, -1 for sale
    
    public string Reason { get; set; } = string.Empty; // e.g., "Initial Stock", "Delivery", "Damaged"

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}