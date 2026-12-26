using EntregaSegura.API.Configuracoes;
using EntregaSegura.API.Extensions;
using EntregaSegura.API.Services;
using EntregaSegura.Infra.IoC;

var builder = WebApplication.CreateBuilder(args);

builder.Services
    .AddAplicacao(builder.Configuration.GetConnectionString("DefaultConnection"))
    .AddApi()
    .AddHostedService<AgendadorDeLembretes>()
    .AddAutenticacao(builder.Configuration)
    .AddEmail(builder.Configuration, builder.Environment)
    .AddModoDeTeste(builder.Configuration, builder.Environment)
    .AddCorsDoFrontEnd(builder.Configuration)
    .AddLimiteDeAutenticacao(builder.Configuration)
    .AddSwagger()
    .Configure<InicializacaoOptions>(builder.Configuration.GetSection(InicializacaoOptions.Secao));

var app = builder.Build();

app.UseCabecalhosDeSeguranca();
app.UseExceptionHandler(_ => { });

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}
else
{
    app.UseHsts();
}

app.UseHttpsRedirection();
app.UseFotos();
app.UseRouting();
app.UseCors();
app.UseRateLimiter();
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();

if (args.Contains("--conferir-pendencias"))
{
    await app.ConferirAsync(args.SingleOrDefault(a => a.StartsWith("--lote="))?[7..]);
    return;
}

var ampliarDemo = args.Contains("--ampliar-demo");
if (ampliarDemo && !app.Environment.IsDevelopment())
    throw new InvalidOperationException("A demonstração ampliada exige o ambiente Development.");

await app.InicializarBancoAsync(ampliarDemo);
if (ampliarDemo) return;

await app.RunAsync();
