using Microsoft.OpenApi;

namespace EntregaSegura.API.Extensions;

public static class SwaggerExtensions
{
    private const string Esquema = "Bearer";

    public static IServiceCollection AddSwagger(this IServiceCollection services)
    {
        return services.AddSwaggerGen(options =>
        {
            options.SwaggerDoc("v1", new OpenApiInfo
            {
                Title = "EntregaSegura.API",
                Version = "v1",
                Description = "API para o projeto EntregaSegura",
                Contact = new OpenApiContact
                {
                    Name = "Danilo Silva",
                    Email = "danilo.silva@msn.com"
                }
            });

            options.AddSecurityDefinition(Esquema, new OpenApiSecurityScheme
            {
                Description = "Informe o token obtido em POST api/usuario/autenticacao.",
                Type = SecuritySchemeType.Http,
                Scheme = "bearer",
                BearerFormat = "JWT"
            });

            options.AddSecurityRequirement(documento => new OpenApiSecurityRequirement
            {
                [new OpenApiSecuritySchemeReference(Esquema, documento)] = []
            });
        });
    }
}
