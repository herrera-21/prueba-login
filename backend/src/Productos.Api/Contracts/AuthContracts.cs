using System.ComponentModel.DataAnnotations;
using Productos.Api.Domain;

namespace Productos.Api.Contracts;

public sealed class LoginRequest
{
    [Required(ErrorMessage = "El correo electrónico es obligatorio.")]
    [EmailAddress(ErrorMessage = "El correo electrónico no es válido.")]
    [StringLength(180, ErrorMessage = "El correo electrónico no puede superar los 180 caracteres.")]
    public string Email { get; init; } = string.Empty;

    [Required(ErrorMessage = "La contraseña es obligatoria.")]
    [StringLength(100, MinimumLength = 1, ErrorMessage = "La contraseña no es válida.")]
    public string Password { get; init; } = string.Empty;
}

public sealed record UserDto(int Id, string FullName, string Email, IReadOnlyList<string> Roles);

public sealed record LoginResponse(string AccessToken, DateTime ExpiresAtUtc, UserDto User);

public static class AuthMappingExtensions
{
    public static UserDto ToDto(this ApplicationUser user, IEnumerable<string> roles)
    {
        return new UserDto(user.Id, user.FullName, user.Email, roles.ToArray());
    }
}
