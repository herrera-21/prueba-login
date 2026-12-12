using Microsoft.EntityFrameworkCore;
using Productos.Api.Data;
using Productos.Api.Domain;

namespace Productos.Api.Services;

public sealed record AuthenticatedUser(ApplicationUser User, IReadOnlyList<string> Roles);

public sealed class AuthService(AppDbContext db)
{
    private static readonly string DummyPasswordHash =
        BCrypt.Net.BCrypt.HashPassword("dummy-password-used-for-timing-only", DbSeeder.PasswordWorkFactor);

    public async Task<AuthenticatedUser?> AuthenticateAsync(string email, string password, CancellationToken cancellationToken)
    {
        var normalizedEmail = email.Trim().ToLowerInvariant();

        var user = await db.Users
            .AsNoTracking()
            .Include(item => item.UserRoles)
            .ThenInclude(userRole => userRole.Role)
            .FirstOrDefaultAsync(item => item.Email == normalizedEmail && item.IsActive, cancellationToken);

        if (user is null)
        {
            // Keep the response time similar whether the email exists or not.
            BCrypt.Net.BCrypt.Verify(password, DummyPasswordHash);
            return null;
        }

        if (!BCrypt.Net.BCrypt.Verify(password, user.PasswordHash))
        {
            return null;
        }

        var roles = user.UserRoles
            .Select(userRole => userRole.Role.Name)
            .OrderBy(role => role)
            .ToArray();

        return new AuthenticatedUser(user, roles);
    }

    public async Task<AuthenticatedUser?> GetCurrentUserAsync(int userId, CancellationToken cancellationToken)
    {
        var user = await db.Users
            .AsNoTracking()
            .Include(item => item.UserRoles)
            .ThenInclude(userRole => userRole.Role)
            .FirstOrDefaultAsync(item => item.Id == userId && item.IsActive, cancellationToken);

        if (user is null)
        {
            return null;
        }

        var roles = user.UserRoles
            .Select(userRole => userRole.Role.Name)
            .OrderBy(role => role)
            .ToArray();

        return new AuthenticatedUser(user, roles);
    }
}
