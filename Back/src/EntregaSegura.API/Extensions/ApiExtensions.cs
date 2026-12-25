using System.Globalization;
using System.Text.Json.Serialization;
using System.Threading.RateLimiting;
using EntregaSegura.API.Configuracoes;
using EntregaSegura.API.Erros;
using EntregaSegura.API.Services;
using EntregaSegura.Application.Interfaces;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.ModelBinding;
using Microsoft.AspNetCore.Mvc.ModelBinding.Metadata;
using Microsoft.AspNetCore.StaticFiles;
using Microsoft.Extensions.FileProviders;

namespace EntregaSegura.API.Extensions;

public static class ApiExtensions
{
    public const string LimiteDeAutenticacao = "autenticacao";

    public static IServiceCollection AddApi(this IServiceCollection services)
    {
        services.AddControllers(options => TraduzirMensagens(options.ModelBindingMessageProvider))
            .AddJsonOptions(options => options.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter()))
            .ConfigureApiBehaviorOptions(options => options.InvalidModelStateResponseFactory = CriarRespostaDeModeloInvalido);

        services.AddExceptionHandler<TratadorDeExcecoes>();
        services.AddSingleton<IArmazenamentoDeFotos, ArmazenamentoDeFotosEmDisco>();

        return services;
    }

    public static IServiceCollection AddEmail(this IServiceCollection services, IConfiguration configuration, IHostEnvironment ambiente)
    {
        if (ambiente.IsDevelopment())
            return services.AddSingleton<IEmailService, EmailNoLogService>();

        services.AddOptions<EmailOptions>()
            .Bind(configuration.GetSection(EmailOptions.Secao))
            .ValidateDataAnnotations()
            .ValidateOnStart();

        return services.AddSingleton<IEmailService, EmailSmtpService>();
    }

    public static IServiceCollection AddCorsDoFrontEnd(this IServiceCollection services, IConfiguration configuration)
    {
        var origens = configuration.GetSection("Cors:Origens").Get<string[]>() ?? [];

        return services.AddCors(options => options.AddDefaultPolicy(politica => politica
            .WithOrigins(origens)
            .WithMethods(HttpMethods.Get, HttpMethods.Post, HttpMethods.Put, HttpMethods.Delete)
            .WithHeaders("Authorization", "Content-Type")));
    }

    /// <summary>Dificulta a descoberta de senhas por tentativa e erro.</summary>
    public static IServiceCollection AddLimiteDeAutenticacao(this IServiceCollection services, IConfiguration configuration)
    {
        var tentativasPorMinuto = configuration.GetValue("LimiteDeAutenticacao:TentativasPorMinuto", 10);

        return services.AddRateLimiter(options =>
        {
            options.AddPolicy(LimiteDeAutenticacao, contexto => RateLimitPartition.GetFixedWindowLimiter(
                contexto.Connection.RemoteIpAddress?.ToString() ?? "desconhecido",
                _ => new FixedWindowRateLimiterOptions
                {
                    PermitLimit = tentativasPorMinuto,
                    Window = TimeSpan.FromMinutes(1)
                }));

            options.OnRejected = async (contexto, _) =>
            {
                if (contexto.Lease.TryGetMetadata(MetadataName.RetryAfter, out var espera))
                    contexto.HttpContext.Response.Headers.RetryAfter =
                        Math.Ceiling(espera.TotalSeconds).ToString(CultureInfo.InvariantCulture);

                await RespostaDeErro.EscreverAsync(contexto.HttpContext.Response, StatusCodes.Status429TooManyRequests,
                    new RespostaDeErro("Muitas tentativas. Aguarde um minuto e tente novamente."));
            };
        });
    }

    public static WebApplication UseCabecalhosDeSeguranca(this WebApplication app)
    {
        app.Use((contexto, proximo) =>
        {
            contexto.Response.Headers.XContentTypeOptions = "nosniff";
            contexto.Response.Headers.XFrameOptions = "DENY";
            contexto.Response.Headers["Referrer-Policy"] = "no-referrer";

            return proximo(contexto);
        });

        return app;
    }

    /// <summary>Serve as fotos enviadas, e nada além de imagens.</summary>
    public static WebApplication UseFotos(this WebApplication app)
    {
        var pasta = Path.Combine(app.Environment.ContentRootPath, ArmazenamentoDeFotosEmDisco.PastaPublica);
        Directory.CreateDirectory(pasta);

        app.UseStaticFiles(new StaticFileOptions
        {
            FileProvider = new PhysicalFileProvider(pasta),
            RequestPath = $"/{ArmazenamentoDeFotosEmDisco.PastaPublica}",
            ContentTypeProvider = new FileExtensionContentTypeProvider(new Dictionary<string, string>
            {
                [".jpg"] = "image/jpeg",
                [".png"] = "image/png",
                [".webp"] = "image/webp"
            })
        });

        return app;
    }

    private static BadRequestObjectResult CriarRespostaDeModeloInvalido(ActionContext contexto)
    {
        var erros = contexto.ModelState
            .Where(campo => campo.Value.ValidationState == ModelValidationState.Invalid)
            .SelectMany(campo => campo.Value.Errors.Select(erro => ObterMensagem(campo.Key, erro)))
            .Distinct()
            .ToArray();

        return new BadRequestObjectResult(new RespostaDeErro(erros));
    }

    private static string ObterMensagem(string campo, ModelError erro)
    {
        // Erros de leitura do JSON vêm em inglês e citam tipos internos da API
        if (campo.StartsWith('$'))
        {
            var nome = campo.TrimStart('$', '.');
            return nome.Length == 0 ? "O corpo da requisição é inválido." : $"O campo {nome} possui um valor inválido.";
        }

        return string.IsNullOrEmpty(erro.ErrorMessage) ? "A requisição é inválida." : erro.ErrorMessage;
    }

    private static void TraduzirMensagens(DefaultModelBindingMessageProvider mensagens)
    {
        mensagens.SetMissingRequestBodyRequiredValueAccessor(() => "O corpo da requisição deve ser informado.");
        mensagens.SetMissingBindRequiredValueAccessor(campo => $"O campo {campo} deve ser informado.");
        mensagens.SetMissingKeyOrValueAccessor(() => "Um valor deve ser informado.");
        mensagens.SetValueMustNotBeNullAccessor(_ => "O valor informado é inválido.");
        mensagens.SetAttemptedValueIsInvalidAccessor((_, campo) => $"O campo {campo} possui um valor inválido.");
        mensagens.SetNonPropertyAttemptedValueIsInvalidAccessor(_ => "O valor informado é inválido.");
        mensagens.SetUnknownValueIsInvalidAccessor(campo => $"O campo {campo} possui um valor inválido.");
        mensagens.SetValueIsInvalidAccessor(_ => "O valor informado é inválido.");
        mensagens.SetValueMustBeANumberAccessor(campo => $"O campo {campo} deve ser um número.");
    }
}
