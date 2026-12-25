using EntregaSegura.API.Configuracoes;
using EntregaSegura.API.Extensions;
using EntregaSegura.Infra.IoC;

var builder = WebApplication.CreateBuilder(args);

builder.Services
    .AddAplicacao(builder.Configuration.GetConnectionString("DefaultConnection"))
    .AddApi()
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

await app.InicializarBancoAsync();
await app.RunAsync();
