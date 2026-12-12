using System.Net;
using System.Net.Http.Json;
using Microsoft.AspNetCore.Mvc;
using Productos.Api.Contracts;

namespace Productos.Api.Tests;

public sealed class AuthTests(ApiFactory factory) : IClassFixture<ApiFactory>
{
    [Fact]
    public async Task Login_WithAdminCredentials_ReturnsJwtAndRoles()
    {
        var client = factory.CreateClient();

        var response = await client.PostAsJsonAsync(
            "/api/auth/login",
            new { email = "admin@demo.com", password = "Admin123!" },
            ApiFactory.JsonOptions);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);

        var payload = await response.Content.ReadFromJsonAsync<LoginResponse>(
            ApiFactory.JsonOptions);

        Assert.NotNull(payload);
        Assert.False(string.IsNullOrWhiteSpace(payload!.AccessToken));
        Assert.Contains("Admin", payload.User.Roles);
        Assert.True(payload.ExpiresAtUtc > DateTime.UtcNow);
    }

    [Theory]
    [InlineData("admin@demo.com", "clave-incorrecta")]
    [InlineData("noexiste@demo.com", "Admin123!")]
    public async Task Login_WithInvalidCredentials_ReturnsUnauthorized(
        string email,
        string password)
    {
        var client = factory.CreateClient();

        var response = await client.PostAsJsonAsync(
            "/api/auth/login",
            new { email, password });

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Fact]
    public async Task Login_WithInvalidEmail_ReturnsValidationError()
    {
        var client = factory.CreateClient();

        var response = await client.PostAsJsonAsync(
            "/api/auth/login",
            new { email = "correo-invalido", password = "Admin123!" });

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);

        var problem = await response.Content.ReadFromJsonAsync<ValidationProblemDetails>();

        Assert.NotNull(problem);
        Assert.Contains("Email", problem!.Errors.Keys);
    }

    [Fact]
    public async Task Me_WithoutToken_ReturnsUnauthorized()
    {
        var client = factory.CreateClient();

        var response = await client.GetAsync("/api/auth/me");

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Fact]
    public async Task Me_WithToken_ReturnsCurrentUser()
    {
        var client = await factory.CreateAuthenticatedClientAsync(
            "admin@demo.com",
            "Admin123!");

        var response = await client.GetAsync("/api/auth/me");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);

        var user = await response.Content.ReadFromJsonAsync<UserDto>(
            ApiFactory.JsonOptions);

        Assert.NotNull(user);
        Assert.Equal("admin@demo.com", user!.Email);
        Assert.Contains("Admin", user.Roles);
    }
}
