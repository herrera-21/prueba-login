/*
===============================================================================
  Stockly - Script de creación de base de datos
  Motor: SQL Server 2022 (Express o superior)
  Base de datos: ProductosDb

  Uso:
    sqlcmd -S "localhost\SQLEXPRESS" -E -i database/init.sql
    o abrir este archivo en SQL Server Management Studio y ejecutarlo.

  Usuarios sembrados:
    admin@demo.com    / Admin123!    -> rol Admin (CRUD completo)
    usuario@demo.com  / Usuario123!  -> rol User  (solo lectura)

  El script es idempotente: se puede ejecutar varias veces sin duplicar datos.
===============================================================================
*/

IF DB_ID(N'ProductosDb') IS NULL
BEGIN
    CREATE DATABASE [ProductosDb];
END;
GO

USE [ProductosDb];
GO

SET NOCOUNT ON;
GO

/* --------------------------------------------------------------------------
   Tablas
   -------------------------------------------------------------------------- */

IF OBJECT_ID(N'dbo.Roles', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.Roles
    (
        Id   INT IDENTITY(1,1) NOT NULL,
        Name NVARCHAR(40)      NOT NULL,
        CONSTRAINT PK_Roles PRIMARY KEY (Id)
    );

    CREATE UNIQUE INDEX IX_Roles_Name ON dbo.Roles (Name);
END;
GO

IF OBJECT_ID(N'dbo.Users', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.Users
    (
        Id           INT IDENTITY(1,1) NOT NULL,
        FullName     NVARCHAR(120)     NOT NULL,
        Email        NVARCHAR(180)     NOT NULL,
        PasswordHash NVARCHAR(255)     NOT NULL,
        IsActive     BIT               NOT NULL,
        CreatedAtUtc DATETIME2         NOT NULL,
        CONSTRAINT PK_Users PRIMARY KEY (Id)
    );

    CREATE UNIQUE INDEX IX_Users_Email ON dbo.Users (Email);
END;
GO

IF OBJECT_ID(N'dbo.Products', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.Products
    (
        Id           INT IDENTITY(1,1)  NOT NULL,
        Name         NVARCHAR(120)      NOT NULL,
        Description  NVARCHAR(500)      NOT NULL,
        Price        DECIMAL(18,2)      NOT NULL,
        Stock        INT                NOT NULL,
        Type         NVARCHAR(30)       NOT NULL,
        CreatedAtUtc DATETIME2          NOT NULL,
        UpdatedAtUtc DATETIME2          NOT NULL,
        CONSTRAINT PK_Products PRIMARY KEY (Id)
    );

    CREATE INDEX IX_Products_Name ON dbo.Products (Name);
    CREATE INDEX IX_Products_Type ON dbo.Products (Type);
END;
GO

IF OBJECT_ID(N'dbo.UserRoles', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.UserRoles
    (
        UserId INT NOT NULL,
        RoleId INT NOT NULL,
        CONSTRAINT PK_UserRoles PRIMARY KEY (UserId, RoleId),
        CONSTRAINT FK_UserRoles_Users_UserId FOREIGN KEY (UserId)
            REFERENCES dbo.Users (Id) ON DELETE CASCADE,
        CONSTRAINT FK_UserRoles_Roles_RoleId FOREIGN KEY (RoleId)
            REFERENCES dbo.Roles (Id) ON DELETE CASCADE
    );

    CREATE INDEX IX_UserRoles_RoleId ON dbo.UserRoles (RoleId);
END;
GO

/* --------------------------------------------------------------------------
   Historial de migraciones de EF Core
   Permite que la API arranque sin volver a crear las tablas si el script
   se ejecutó primero.
   -------------------------------------------------------------------------- */

IF OBJECT_ID(N'dbo.__EFMigrationsHistory', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.__EFMigrationsHistory
    (
        MigrationId    NVARCHAR(150) NOT NULL,
        ProductVersion NVARCHAR(32)  NOT NULL,
        CONSTRAINT PK___EFMigrationsHistory PRIMARY KEY (MigrationId)
    );
END;
GO

IF NOT EXISTS
(
    SELECT 1
    FROM dbo.__EFMigrationsHistory
    WHERE MigrationId = N'20261211224827_InitialCreate'
)
BEGIN
    INSERT INTO dbo.__EFMigrationsHistory (MigrationId, ProductVersion)
    VALUES (N'20261211224827_InitialCreate', N'10.0.14');
END;
GO

/* --------------------------------------------------------------------------
   Datos iniciales
   -------------------------------------------------------------------------- */

BEGIN TRY
    BEGIN TRANSACTION;

    /* Roles */
    IF NOT EXISTS (SELECT 1 FROM dbo.Roles WHERE Name = N'Admin')
        INSERT INTO dbo.Roles (Name) VALUES (N'Admin');

    IF NOT EXISTS (SELECT 1 FROM dbo.Roles WHERE Name = N'User')
        INSERT INTO dbo.Roles (Name) VALUES (N'User');

    DECLARE @AdminRoleId INT = (SELECT Id FROM dbo.Roles WHERE Name = N'Admin');
    DECLARE @UserRoleId  INT = (SELECT Id FROM dbo.Roles WHERE Name = N'User');

    /* Usuarios: los hashes corresponden a Admin123! y Usuario123! */
    IF NOT EXISTS (SELECT 1 FROM dbo.Users WHERE Email = N'admin@demo.com')
    BEGIN
        INSERT INTO dbo.Users (FullName, Email, PasswordHash, IsActive, CreatedAtUtc)
        VALUES
        (
            N'Administrador del sistema',
            N'admin@demo.com',
            N'$2a$12$YqbeMi1p8t9BySdePcCqIOxN5hTeLrelgPkHlu1iRDcElN/v.xklm',
            1,
            SYSUTCDATETIME()
        );
    END;

    IF NOT EXISTS (SELECT 1 FROM dbo.Users WHERE Email = N'usuario@demo.com')
    BEGIN
        INSERT INTO dbo.Users (FullName, Email, PasswordHash, IsActive, CreatedAtUtc)
        VALUES
        (
            N'Usuario de consulta',
            N'usuario@demo.com',
            N'$2a$12$dyPbIq2MD3p1sU6Z0jUg1OQjilaT/XL1bcxnePq33bAkdSk8avPE2',
            1,
            SYSUTCDATETIME()
        );
    END;

    DECLARE @AdminUserId INT = (SELECT Id FROM dbo.Users WHERE Email = N'admin@demo.com');
    DECLARE @UserId      INT = (SELECT Id FROM dbo.Users WHERE Email = N'usuario@demo.com');

    IF NOT EXISTS
    (
        SELECT 1 FROM dbo.UserRoles
        WHERE UserId = @AdminUserId AND RoleId = @AdminRoleId
    )
    BEGIN
        INSERT INTO dbo.UserRoles (UserId, RoleId)
        VALUES (@AdminUserId, @AdminRoleId);
    END;

    IF NOT EXISTS
    (
        SELECT 1 FROM dbo.UserRoles
        WHERE UserId = @UserId AND RoleId = @UserRoleId
    )
    BEGIN
        INSERT INTO dbo.UserRoles (UserId, RoleId)
        VALUES (@UserId, @UserRoleId);
    END;

    /* Productos de demostración */
    IF NOT EXISTS (SELECT 1 FROM dbo.Products)
    BEGIN
        INSERT INTO dbo.Products
            (Name, Description, Price, Stock, Type, CreatedAtUtc, UpdatedAtUtc)
        VALUES
            (N'Laptop Pro 14',
             N'Portátil ultraligero con procesador de última generación, 16 GB de RAM y 512 GB SSD.',
             1299.99, 12, N'Electronics', SYSUTCDATETIME(), SYSUTCDATETIME()),

            (N'Auriculares Bluetooth',
             N'Auriculares inalámbricos con cancelación de ruido y hasta 30 horas de autonomía.',
             89.90, 35, N'Electronics', SYSUTCDATETIME(), SYSUTCDATETIME()),

            (N'Camiseta Casual',
             N'Camiseta de algodón orgánico, corte relajado y disponible en varios colores.',
             19.99, 80, N'Clothing', SYSUTCDATETIME(), SYSUTCDATETIME()),

            (N'Chaqueta Impermeable',
             N'Chaqueta ligera con membrana impermeable y transpirable para media montaña.',
             79.50, 18, N'Clothing', SYSUTCDATETIME(), SYSUTCDATETIME()),

            (N'Café de Origen 500g',
             N'Café tostado natural de origen único, con notas a chocolate y frutos secos.',
             12.75, 60, N'Food', SYSUTCDATETIME(), SYSUTCDATETIME()),

            (N'Pack de Snacks Saludables',
             N'Selección de barritas, frutos secos y bocadillos sin azúcar añadido.',
             15.40, 4, N'Food', SYSUTCDATETIME(), SYSUTCDATETIME()),

            (N'Lámpara de Escritorio',
             N'Lámpara LED regulable con brazo articulado, luz cálida y puerto de carga USB.',
             34.90, 22, N'Home', SYSUTCDATETIME(), SYSUTCDATETIME()),

            (N'Set de Organizadores',
             N'Juego de tres cajas apilables para organizar escritorio, cocina o baño.',
             24.99, 0, N'Home', SYSUTCDATETIME(), SYSUTCDATETIME()),

            (N'Mochila Urbana',
             N'Mochila resistente al agua con compartimento para portátil de hasta 15 pulgadas.',
             49.90, 15, N'Other', SYSUTCDATETIME(), SYSUTCDATETIME()),

            (N'Botella Térmica 1L',
             N'Botella de acero inoxidable que mantiene la temperatura durante 24 horas.',
             22.50, 3, N'Other', SYSUTCDATETIME(), SYSUTCDATETIME());
    END;

    COMMIT TRANSACTION;
END TRY
BEGIN CATCH
    IF @@TRANCOUNT > 0
        ROLLBACK TRANSACTION;

    THROW;
END CATCH;
GO

PRINT 'Base de datos ProductosDb creada y datos iniciales verificados.';
GO
