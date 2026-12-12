using System.ComponentModel.DataAnnotations;
using Productos.Api.Domain;
using Productos.Api.Validation;

namespace Productos.Api.Contracts;

public sealed class ProductRequest
{
    [Required(ErrorMessage = "El nombre es obligatorio.")]
    [NotWhiteSpace(ErrorMessage = "El nombre es obligatorio.")]
    [StringLength(120, MinimumLength = 2, ErrorMessage = "El nombre debe tener entre 2 y 120 caracteres.")]
    public string Name { get; init; } = string.Empty;

    [Required(ErrorMessage = "La descripción es obligatoria.")]
    [NotWhiteSpace(ErrorMessage = "La descripción es obligatoria.")]
    [StringLength(500, MinimumLength = 5, ErrorMessage = "La descripción debe tener entre 5 y 500 caracteres.")]
    public string Description { get; init; } = string.Empty;

    [Range(typeof(decimal), "0.01", "1000000", ErrorMessage = "El precio debe ser mayor que 0 y menor o igual a 1,000,000.")]
    [DecimalPlaces(2, ErrorMessage = "El precio admite como máximo 2 decimales.")]
    public decimal Price { get; init; }

    [Range(0, 1000000, ErrorMessage = "El stock debe estar entre 0 y 1,000,000.")]
    public int Stock { get; init; }

    [Required(ErrorMessage = "El tipo de producto es obligatorio.")]
    [EnumDataType(typeof(ProductType), ErrorMessage = "Selecciona un tipo de producto válido.")]
    public ProductType? Type { get; init; }
}

public sealed class ProductQuery
{
    [Range(1, int.MaxValue, ErrorMessage = "La página debe ser mayor que 0.")]
    public int Page { get; init; } = 1;

    [Range(1, 50, ErrorMessage = "El tamaño de página debe estar entre 1 y 50.")]
    public int PageSize { get; init; } = 8;

    [StringLength(100, ErrorMessage = "La búsqueda no puede superar los 100 caracteres.")]
    public string? Search { get; init; }

    public ProductType? Type { get; init; }

    public string? SortBy { get; init; } = "recent";

    public string? SortDir { get; init; } = "desc";
}

public sealed record ProductDto(
    int Id,
    string Name,
    string Description,
    decimal Price,
    int Stock,
    ProductType Type,
    DateTime CreatedAtUtc,
    DateTime UpdatedAtUtc);

public sealed record PagedResult<T>(
    IReadOnlyList<T> Items,
    int Page,
    int PageSize,
    int TotalItems,
    int TotalPages);

public sealed record ProductStatsDto(
    int TotalProducts,
    int TotalStock,
    decimal InventoryValue,
    int LowStock,
    int OutOfStock);
