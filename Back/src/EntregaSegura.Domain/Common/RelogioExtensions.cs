namespace EntregaSegura.Domain.Common;

public static class RelogioExtensions
{
    private static readonly TimeZoneInfo FusoDeBrasilia = TimeZoneInfo.FindSystemTimeZoneById("America/Sao_Paulo");
    public static DateTime InicioUtc(this DateOnly data) =>
        TimeZoneInfo.ConvertTimeToUtc(data.ToDateTime(TimeOnly.MinValue), FusoDeBrasilia);

    /// <summary>
    /// Data corrente no Brasil. O servidor pode estar em UTC, e depois das 21h a data dele já é a do dia seguinte.
    /// </summary>
    public static DateOnly ObterDataDeHoje(this TimeProvider relogio)
    {
        var agora = TimeZoneInfo.ConvertTime(relogio.GetUtcNow(), FusoDeBrasilia);
        return DateOnly.FromDateTime(agora.DateTime);
    }
}
