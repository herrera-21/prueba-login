using Microsoft.EntityFrameworkCore;
using Productos.Api.Domain;

namespace Productos.Api.Data;

public static class DbSeeder
{
    public const string AdminEmail = "admin@demo.com";
    public const string AdminPassword = "Admin123!";
    public const string UserEmail = "usuario@demo.com";
    public const string UserPassword = "Usuario123!";
    public const int PasswordWorkFactor = 12;

    public static async Task SeedAsync(AppDbContext db, CancellationToken cancellationToken = default)
    {
        var roles = await db.Roles.ToDictionaryAsync(role => role.Name, cancellationToken);

        foreach (var roleName in new[] { "Admin", "User" })
        {
            if (!roles.ContainsKey(roleName))
            {
                var role = new Role { Name = roleName };
                db.Roles.Add(role);
                roles[roleName] = role;
            }
        }

        await db.SaveChangesAsync(cancellationToken);

        if (!await db.Users.AnyAsync(user => user.Email == AdminEmail, cancellationToken))
        {
            var admin = new ApplicationUser
            {
                FullName = "Administrador del sistema",
                Email = AdminEmail,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(AdminPassword, PasswordWorkFactor),
                IsActive = true
            };
            admin.UserRoles.Add(new UserRole { RoleId = roles["Admin"].Id });
            db.Users.Add(admin);
        }

        if (!await db.Users.AnyAsync(user => user.Email == UserEmail, cancellationToken))
        {
            var user = new ApplicationUser
            {
                FullName = "Usuario de consulta",
                Email = UserEmail,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(UserPassword, PasswordWorkFactor),
                IsActive = true
            };
            user.UserRoles.Add(new UserRole { RoleId = roles["User"].Id });
            db.Users.Add(user);
        }

        await db.SaveChangesAsync(cancellationToken);

        if (!await db.Products.AnyAsync(cancellationToken))
        {
            db.Products.AddRange(
                new Product
                {
                    Name = "Laptop Pro 14",
                    Description = "Portátil ultraligero con procesador de última generación, 16 GB de RAM y 512 GB SSD.",
                    Price = 1299.99m,
                    Stock = 12,
                    Type = ProductType.Electronics
                },
                new Product
                {
                    Name = "Auriculares Bluetooth",
                    Description = "Auriculares inalámbricos con cancelación de ruido y hasta 30 horas de autonomía.",
                    Price = 89.90m,
                    Stock = 35,
                    Type = ProductType.Electronics
                },
                new Product
                {
                    Name = "Camiseta Casual",
                    Description = "Camiseta de algodón orgánico, corte relajado y disponible en varios colores.",
                    Price = 19.99m,
                    Stock = 80,
                    Type = ProductType.Clothing
                },
                new Product
                {
                    Name = "Chaqueta Impermeable",
                    Description = "Chaqueta ligera con membrana impermeable y transpirable para media montaña.",
                    Price = 79.50m,
                    Stock = 18,
                    Type = ProductType.Clothing
                },
                new Product
                {
                    Name = "Café de Origen 500g",
                    Description = "Café tostado natural de origen único, con notas a chocolate y frutos secos.",
                    Price = 12.75m,
                    Stock = 60,
                    Type = ProductType.Food
                },
                new Product
                {
                    Name = "Pack de Snacks Saludables",
                    Description = "Selección de barritas, frutos secos y bocadillos sin azúcar añadido.",
                    Price = 15.40m,
                    Stock = 4,
                    Type = ProductType.Food
                },
                new Product
                {
                    Name = "Lámpara de Escritorio",
                    Description = "Lámpara LED regulable con brazo articulado, luz cálida y puerto de carga USB.",
                    Price = 34.90m,
                    Stock = 22,
                    Type = ProductType.Home
                },
                new Product
                {
                    Name = "Set de Organizadores",
                    Description = "Juego de tres cajas apilables para organizar escritorio, cocina o baño.",
                    Price = 24.99m,
                    Stock = 0,
                    Type = ProductType.Home
                },
                new Product
                {
                    Name = "Mochila Urbana",
                    Description = "Mochila resistente al agua con compartimento para portátil de hasta 15 pulgadas.",
                    Price = 49.90m,
                    Stock = 15,
                    Type = ProductType.Other
                },
                new Product
                {
                    Name = "Botella Térmica 1L",
                    Description = "Botella de acero inoxidable que mantiene la temperatura durante 24 horas.",
                    Price = 22.50m,
                    Stock = 3,
                    Type = ProductType.Other
                });
        }

        await db.SaveChangesAsync(cancellationToken);
    }
}
