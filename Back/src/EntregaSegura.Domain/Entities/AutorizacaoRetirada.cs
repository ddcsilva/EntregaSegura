using System.Security.Cryptography;

namespace EntregaSegura.Domain.Entities;

public sealed class AutorizacaoRetirada : EntityBase
{
    private AutorizacaoRetirada() { }

    internal AutorizacaoRetirada(int titular, int? morador, string nome, string email, string codigo, DateTime agora)
    {
        TitularId = titular;
        MoradorId = morador;
        Nome = nome;
        Email = email;
        Codigo = codigo;
        ExpiraEm = agora.AddHours(24);
        if (morador == null) Token = Convert.ToHexString(RandomNumberGenerator.GetBytes(32));
    }

    public int EntregaId { get; private set; }
    public int TitularId { get; private set; }
    public int? MoradorId { get; private set; }
    public string Nome { get; private set; }
    public string Email { get; private set; }
    public string Codigo { get; private set; }
    public string Token { get; private set; }
    public DateTime ExpiraEm { get; private set; }
    public DateTime? EncerradaEm { get; private set; }
    public bool Utilizada { get; private set; }
    public bool Enviada { get; private set; }
    public bool Ativa(DateTime agora) => EncerradaEm == null && ExpiraEm > agora;
    public void RegistrarEnvio(bool sucesso) => Enviada = sucesso;
    internal void Encerrar(DateTime agora, bool usada)
    {
        EncerradaEm = agora;
        Utilizada = usada;
        Token = null;
        Codigo = null;
    }
}

public sealed record CorrecaoDestino(int MoradorAnteriorId, int NovoMoradorId, int UsuarioId, DateTime Instante);
