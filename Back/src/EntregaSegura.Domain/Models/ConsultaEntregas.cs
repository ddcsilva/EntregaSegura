namespace EntregaSegura.Domain.Models;

public record ConsultaEntregas(
    string Status = "todas", int? Condominio = null, int? Bloco = null, string Pesquisa = null,
    string Ordem = null, int Pagina = 1, int Itens = 10);

public record TotaisEntregas(int Todas, int Recebida, int Notificada, int Retirada, int Atrasadas, int Autorizacoes)
{
    public int Pendentes => Recebida + Notificada;
}

public record PaginaEntregas<T>(IReadOnlyList<T> Itens, int Total, TotaisEntregas Totais);
public record FilaLocal(int? Condominio, int? Bloco, int Recebidas, int Notificadas, int Atrasadas);
public record Movimento(DateOnly Data, int Total);
public record ResumoEntregas(List<FilaLocal> Locais, int RetiradasHoje, List<Movimento> Recebimentos);
