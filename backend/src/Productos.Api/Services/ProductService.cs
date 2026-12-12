using Microsoft.EntityFrameworkCore;
using Productos.Api.Contracts;
using Productos.Api.Data;
using Productos.Api.Domain;

namespace Productos.Api.Services;

public sealed class ProductService(AppDbContext db)
{
    private const int MaxPageSize = 50;

    public async Task<PagedResult<ProductDto>> GetPagedAsync(ProductQuery query, CancellationToken cancellationToken)
    {
        var page = Math.Max(query.Page, 1);
        var pageSize = Math.Clamp(query.PageSize, 1, MaxPageSize);

        var products = db.Products.AsNoTracking().AsQueryable();

        if (!string.IsNullOrWhiteSpace(query.Search))
        {
            var search = query.Search.Trim();
            // Contains se traduce a LIKE escapando los comodines (%, _, [) del texto buscado.
            products = products.Where(product =>
                product.Name.Contains(search) ||
                product.Description.Contains(search));
        }

        if (query.Type.HasValue)
        {
            products = products.Where(product => product.Type == query.Type.Value);
        }

        var totalItems = await products.CountAsync(cancellationToken);
        products = ApplySorting(products, query.SortBy, query.SortDir);

        var items = await products
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(product => new ProductDto(
                product.Id,
                product.Name,
                product.Description,
                product.Price,
                product.Stock,
                product.Type,
                product.CreatedAtUtc,
                product.UpdatedAtUtc))
            .ToListAsync(cancellationToken);

        var totalPages = (int)Math.Ceiling(totalItems / (double)pageSize);

        return new PagedResult<ProductDto>(items, page, pageSize, totalItems, totalPages);
    }

    public async Task<ProductDto?> GetByIdAsync(int id, CancellationToken cancellationToken)
    {
        return await db.Products
            .AsNoTracking()
            .Where(product => product.Id == id)
            .Select(product => new ProductDto(
                product.Id,
                product.Name,
                product.Description,
                product.Price,
                product.Stock,
                product.Type,
                product.CreatedAtUtc,
                product.UpdatedAtUtc))
            .FirstOrDefaultAsync(cancellationToken);
    }

    public async Task<ProductDto> CreateAsync(ProductRequest request, CancellationToken cancellationToken)
    {
        var now = DateTime.UtcNow;
        var product = new Product
        {
            Name = request.Name.Trim(),
            Description = request.Description.Trim(),
            Price = request.Price,
            Stock = request.Stock,
            Type = request.Type!.Value,
            CreatedAtUtc = now,
            UpdatedAtUtc = now
        };

        db.Products.Add(product);
        await db.SaveChangesAsync(cancellationToken);

        return ToDto(product);
    }

    public async Task<ProductDto?> UpdateAsync(int id, ProductRequest request, CancellationToken cancellationToken)
    {
        var product = await db.Products.FirstOrDefaultAsync(item => item.Id == id, cancellationToken);

        if (product is null)
        {
            return null;
        }

        product.Name = request.Name.Trim();
        product.Description = request.Description.Trim();
        product.Price = request.Price;
        product.Stock = request.Stock;
        product.Type = request.Type!.Value;
        product.UpdatedAtUtc = DateTime.UtcNow;

        await db.SaveChangesAsync(cancellationToken);

        return ToDto(product);
    }

    public async Task<bool> DeleteAsync(int id, CancellationToken cancellationToken)
    {
        var product = await db.Products.FirstOrDefaultAsync(item => item.Id == id, cancellationToken);

        if (product is null)
        {
            return false;
        }

        db.Products.Remove(product);
        await db.SaveChangesAsync(cancellationToken);

        return true;
    }

    public async Task<ProductStatsDto> GetStatsAsync(CancellationToken cancellationToken)
    {
        // Load the two required columns so the calculation also works on SQLite (used by tests).
        var values = await db.Products
            .AsNoTracking()
            .Select(product => new { product.Price, product.Stock })
            .ToListAsync(cancellationToken);

        return new ProductStatsDto(
            TotalProducts: values.Count,
            TotalStock: values.Sum(item => item.Stock),
            InventoryValue: values.Sum(item => item.Price * item.Stock),
            LowStock: values.Count(item => item.Stock is > 0 and <= 5),
            OutOfStock: values.Count(item => item.Stock == 0));
    }

    private static IQueryable<Product> ApplySorting(IQueryable<Product> query, string? sortBy, string? sortDir)
    {
        var descending = !string.Equals(sortDir, "asc", StringComparison.OrdinalIgnoreCase);

        return sortBy?.Trim().ToLowerInvariant() switch
        {
            "name" => descending
                ? query.OrderByDescending(product => product.Name).ThenByDescending(product => product.Id)
                : query.OrderBy(product => product.Name).ThenBy(product => product.Id),
            "price" => descending
                ? query.OrderByDescending(product => product.Price).ThenByDescending(product => product.Id)
                : query.OrderBy(product => product.Price).ThenBy(product => product.Id),
            "stock" => descending
                ? query.OrderByDescending(product => product.Stock).ThenByDescending(product => product.Id)
                : query.OrderBy(product => product.Stock).ThenBy(product => product.Id),
            _ => descending
                ? query.OrderByDescending(product => product.CreatedAtUtc).ThenByDescending(product => product.Id)
                : query.OrderBy(product => product.CreatedAtUtc).ThenBy(product => product.Id)
        };
    }

    private static ProductDto ToDto(Product product)
    {
        return new ProductDto(
            product.Id,
            product.Name,
            product.Description,
            product.Price,
            product.Stock,
            product.Type,
            product.CreatedAtUtc,
            product.UpdatedAtUtc);
    }
}
