using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace ShopInventoryAPI.Models;

public class Sale
{
    [Key]
    public int Id { get; set; }
    
    public decimal TotalAmount { get; set; }
    public string PaymentMethod { get; set; } = "Cash";
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public List<SaleItem> Items { get; set; } = new();
}

public class SaleItem
{
    [Key]
    public int Id { get; set; }
    
    public int SaleId { get; set; }
    [JsonIgnore]
    public Sale? Sale { get; set; }

    public int ProductId { get; set; }
    public string ProductName { get; set; } = string.Empty;  
    
    public int Quantity { get; set; }
    public decimal UnitPrice { get; set; }
    public decimal SubTotal => Quantity * UnitPrice;
}