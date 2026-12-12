using System.Net;
using System.Net.Http.Json;
using Microsoft.AspNetCore.Mvc;
using Productos.Api.Contracts;
using Productos.Api.Domain;

namespace Productos.Api.Tests;

public sealed class ProductsTests(ApiFactory factory) : IClassFixture<ApiFactory>
{
    [Fact]
    public async Task GetProducts_WithoutToken_ReturnsUnauthorized()
    {
        var client = factory.CreateClient();

        var response = await client.GetAsync("/api/products");

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Fact]
    public async Task GetProducts_WithUserRole_ReturnsSeededProducts()
    {
        var client = await factory.CreateAuthenticatedClientAsync(
            "usuario@demo.com",
            "Usuario123!");

        var response = await client.GetAsync("/api/products?page=1&pageSize=8");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);

        var page = await response.Content.ReadFromJsonAsync<PagedResult<ProductDto>>(
            ApiFactory.JsonOptions);

        Assert.NotNull(page);
        Assert.Equal(1, page!.Page);
        Assert.True(page.TotalItems >= 10);
        Assert.NotEmpty(page.Items);
    }

    [Fact]
    public async Task CreateProduct_WithUserRole_ReturnsForbidden()
    {
        var client = await factory.CreateAuthenticatedClientAsync(
            "usuario@demo.com",
            "Usuario123!");

        var response = await client.PostAsJsonAsync("/api/products", new
        {
            name = "Producto no permitido",
            description = "Un usuario de consulta no debería crear productos.",
            price = 10.00m,
            stock = 1,
            type = "Other"
        });

        Assert.Equal(HttpStatusCode.Forbidden, response.StatusCode);
    }

    [Fact]
    public async Task Admin_CanCreateUpdateAndDeleteProduct()
    {
        var client = await factory.CreateAuthenticatedClientAsync(
            "admin@demo.com",
            "Admin123!");

        var createResponse = await client.PostAsJsonAsync("/api/products", new
        {
            name = "Producto de prueba",
            description = "Descripción válida para el producto de prueba.",
            price = 99.99m,
            stock = 7,
            type = "Electronics"
        });

        Assert.Equal(HttpStatusCode.Created, createResponse.StatusCode);

        var created = await createResponse.Content.ReadFromJsonAsync<ProductDto>(
            ApiFactory.JsonOptions);

        Assert.NotNull(created);
        Assert.Equal(ProductType.Electronics, created!.Type);

        var getResponse = await client.GetAsync($"/api/products/{created.Id}");
        Assert.Equal(HttpStatusCode.OK, getResponse.StatusCode);

        var updateResponse = await client.PutAsJsonAsync(
            $"/api/products/{created.Id}",
            new
            {
                name = "Producto actualizado",
                description = "Descripción actualizada del producto de prueba.",
                price = 109.50m,
                stock = 3,
                type = "Home"
            });

        Assert.Equal(HttpStatusCode.OK, updateResponse.StatusCode);

        var updated = await updateResponse.Content.ReadFromJsonAsync<ProductDto>(
            ApiFactory.JsonOptions);

        Assert.NotNull(updated);
        Assert.Equal("Producto actualizado", updated!.Name);
        Assert.Equal(109.50m, updated.Price);
        Assert.Equal(ProductType.Home, updated.Type);

        var deleteResponse = await client.DeleteAsync($"/api/products/{created.Id}");
        Assert.Equal(HttpStatusCode.NoContent, deleteResponse.StatusCode);

        var getDeletedResponse = await client.GetAsync($"/api/products/{created.Id}");
        Assert.Equal(HttpStatusCode.NotFound, getDeletedResponse.StatusCode);
    }

    [Fact]
    public async Task CreateProduct_WithInvalidPayload_ReturnsValidationError()
    {
        var client = await factory.CreateAuthenticatedClientAsync(
            "admin@demo.com",
            "Admin123!");

        var response = await client.PostAsJsonAsync("/api/products", new
        {
            name = "A",
            description = "Cor",
            price = 0,
            stock = -5
        });

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);

        var problem = await response.Content.ReadFromJsonAsync<ValidationProblemDetails>();

        Assert.NotNull(problem);
        Assert.Contains("Name", problem!.Errors.Keys);
        Assert.Contains("Description", problem.Errors.Keys);
        Assert.Contains("Price", problem.Errors.Keys);
        Assert.Contains("Stock", problem.Errors.Keys);
        Assert.Contains("Type", problem.Errors.Keys);
    }

    [Fact]
    public async Task GetProducts_CanSearchAndFilter()
    {
        var client = await factory.CreateAuthenticatedClientAsync(
            "admin@demo.com",
            "Admin123!");

        var response = await client.GetAsync(
            "/api/products?search=Laptop&type=Electronics&pageSize=5");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);

        var page = await response.Content.ReadFromJsonAsync<PagedResult<ProductDto>>(
            ApiFactory.JsonOptions);

        Assert.NotNull(page);
        Assert.All(page!.Items, product => Assert.Contains("Laptop", product.Name));
        Assert.All(page.Items, product => Assert.Equal(ProductType.Electronics, product.Type));
    }

    [Fact]
    public async Task GetStats_ReturnsInventorySummary()
    {
        var client = await factory.CreateAuthenticatedClientAsync(
            "usuario@demo.com",
            "Usuario123!");

        var response = await client.GetAsync("/api/products/stats");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);

        var stats = await response.Content.ReadFromJsonAsync<ProductStatsDto>(
            ApiFactory.JsonOptions);

        Assert.NotNull(stats);
        Assert.True(stats!.TotalProducts >= 10);
        Assert.True(stats.TotalStock > 0);
        Assert.True(stats.InventoryValue > 0);
        Assert.True(stats.LowStock >= 1);
        Assert.True(stats.OutOfStock >= 1);
    }
}
