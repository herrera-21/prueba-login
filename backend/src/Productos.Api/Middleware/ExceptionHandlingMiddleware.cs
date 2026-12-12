namespace Productos.Api.Middleware;

public sealed class ExceptionHandlingMiddleware(RequestDelegate next, ILogger<ExceptionHandlingMiddleware> logger)
{
    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await next(context);
        }
        catch (Exception exception) when (!context.Response.HasStarted)
        {
            logger.LogError(
                exception,
                "Error no controlado procesando {Method} {Path}",
                context.Request.Method,
                context.Request.Path);

            context.Response.Clear();
            await Results
                .Problem(
                    statusCode: StatusCodes.Status500InternalServerError,
                    title: "Error interno del servidor",
                    detail: "Ocurrió un error inesperado. Intenta nuevamente.")
                .ExecuteAsync(context);
        }
    }
}
