using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Productos.Api.Contracts;
using Productos.Api.Services;

namespace Productos.Api.Controllers;

[ApiController]
[Route("api/auth")]
[Produces("application/json")]
public sealed class AuthController(AuthService authService, TokenService tokenService) : ControllerBase
{
    [HttpPost("login")]
    [AllowAnonymous]
    [EnableRateLimiting("login")]
    [ProducesResponseType(typeof(LoginResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status429TooManyRequests)]
    public async Task<ActionResult<LoginResponse>> Login(
        [FromBody] LoginRequest request,
        CancellationToken cancellationToken)
    {
        var authenticatedUser = await authService.AuthenticateAsync(request.Email, request.Password, cancellationToken);

        if (authenticatedUser is null)
        {
            return Problem(
                statusCode: StatusCodes.Status401Unauthorized,
                title: "Credenciales inválidas",
                detail: "El correo electrónico o la contraseña no son correctos.");
        }

        var (token, expiresAtUtc) = tokenService.CreateToken(authenticatedUser.User, authenticatedUser.Roles);

        return Ok(new LoginResponse(
            token,
            expiresAtUtc,
            authenticatedUser.User.ToDto(authenticatedUser.Roles)));
    }

    [HttpGet("me")]
    [Authorize]
    [ProducesResponseType(typeof(UserDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<ActionResult<UserDto>> Me(CancellationToken cancellationToken)
    {
        var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (!int.TryParse(userIdClaim, out var userId))
        {
            return Unauthorized();
        }

        var authenticatedUser = await authService.GetCurrentUserAsync(userId, cancellationToken);

        if (authenticatedUser is null)
        {
            return Unauthorized();
        }

        return Ok(authenticatedUser.User.ToDto(authenticatedUser.Roles));
    }
}
