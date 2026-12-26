using EntregaSegura.Application.DTOs;
using EntregaSegura.Domain.Entities;
using EntregaSegura.Domain.Models;

namespace EntregaSegura.Application.Mappings;

public static class MapeamentoExtensions
{
    public static CondominioDTO ParaDTO(this Condominio condominio) => new()
    {
        Id = condominio.Id,
        Nome = condominio.Nome,
        Cnpj = condominio.Cnpj,
        Telefone = condominio.Telefone,
        Email = condominio.Email,
        Logradouro = condominio.Logradouro,
        Numero = condominio.Numero,
        Cep = condominio.Cep,
        Bairro = condominio.Bairro,
        Cidade = condominio.Cidade,
        Estado = condominio.Estado,
        QuantidadeUnidades = condominio.QuantidadeUnidades,
        QuantidadeAndares = condominio.QuantidadeAndares,
        DiasParaAtraso = condominio.DiasParaAtraso,
        HorasParaLembrete = condominio.HorasParaLembrete,
        QuantidadeBlocos = condominio.QuantidadeBlocos
    };

    public static TransportadoraDTO ParaDTO(this Transportadora transportadora) => new()
    {
        Id = transportadora.Id,
        Nome = transportadora.Nome,
        Cnpj = transportadora.Cnpj,
        Telefone = transportadora.Telefone,
        Email = transportadora.Email
    };

    public static UnidadeDTO ParaDTO(this Unidade unidade) => new()
    {
        Id = unidade.Id,
        Bloco = unidade.Bloco,
        Andar = unidade.Andar,
        Numero = unidade.Numero,
        CondominioId = unidade.CondominioId,
        DescricaoUnidade = unidade.Descricao,
        NomeCondominio = unidade.Condominio?.Nome,
        QuantidadeMoradores = unidade.Moradores?.Count ?? 0
    };

    public static PessoaDTO ParaDTO(this Pessoa pessoa) => new()
    {
        Nome = pessoa.Nome,
        Cpf = pessoa.Cpf,
        Telefone = pessoa.Telefone,
        Email = pessoa.Email
    };

    public static MoradorDTO ParaDTO(this Morador morador) => new()
    {
        Id = morador.Id,
        Ramal = morador.Ramal,
        UnidadeId = morador.UnidadeId,
        Pessoa = morador.Pessoa.ParaDTO(),
        CondominioId = morador.Unidade.CondominioId,
        NomeCondominio = morador.Unidade.Condominio?.Nome,
        DescricaoUnidade = morador.Unidade.Descricao
    };

    public static MoradorResumoDTO ParaResumoDTO(this Morador morador) => new()
    {
        Id = morador.Id,
        Nome = morador.Pessoa.Nome,
        DescricaoUnidade = morador.Unidade.Descricao
    };

    public static FuncionarioDTO ParaDTO(this Funcionario funcionario) => new()
    {
        Id = funcionario.Id,
        DataAdmissao = funcionario.DataAdmissao,
        DataDemissao = funcionario.DataDemissao,
        Cargo = funcionario.Cargo,
        CondominioId = funcionario.CondominioId,
        Pessoa = funcionario.Pessoa.ParaDTO(),
        NomeCondominio = funcionario.Condominio?.Nome
    };

    public static EntregaDTO ParaDTO(this Entrega entrega, bool incluirCodigoRetirada = false,
        bool incluirHistorico = false)
    {
        var condominio = entrega.Portaria;
        var avisos = entrega.Avisos.Where(a => a.MoradorId == entrega.MoradorId)
            .OrderBy(a => a.Id).Select(a => new AvisoEntregaDTO(a.Tipo, a.Instante, a.Enviado)).ToArray();

        return new EntregaDTO
        {
            DiasParaAtraso = condominio?.DiasParaAtraso ?? 3,
            UltimoAviso = avisos.LastOrDefault(),
            HistoricoAvisos = incluirHistorico ? avisos : null,
            PrevisaoLembrete = incluirHistorico ? entrega.PrevisaoLembrete(condominio?.HorasParaLembrete ?? 0) : null,
            Id = entrega.Id,
            Descricao = entrega.Descricao,
            DataRecebimento = entrega.DataRecebimento,
            Observacoes = entrega.Observacoes,
            TransportadoraId = entrega.TransportadoraId,
            MoradorId = entrega.MoradorId,
            DataHoraRegistro = entrega.DataCriacao,
            DataNotificacao = entrega.DataNotificacao,
            DataRetirada = entrega.DataRetirada,
            Status = entrega.Status,
            CondominioId = entrega.PortariaId ?? 0,
            NomeCondominio = condominio?.Nome ?? "Portaria não confirmada",
            CondominioOrigem = entrega.CondominioOrigem,
            UnidadeOrigemId = entrega.UnidadeOrigemId,
            BlocoOrigem = entrega.BlocoOrigem,
            DocumentoConferido = entrega.DocumentoConferido,
            MotivoSemCodigo = incluirCodigoRetirada ? null : entrega.MotivoSemCodigo,
            Correcoes = incluirHistorico ? entrega.Correcoes.Select(c => c.Instante).ToArray() : null,
            NomeTransportadora = entrega.Transportadora.Nome,
            NomeMorador = entrega.Morador.Pessoa.Nome,
            EmailMorador = entrega.Morador.Pessoa.Email,
            DescricaoUnidade = entrega.EnderecoOrigem ?? "Endereço no recebimento não registrado",
            FuncionarioId = entrega.FuncionarioId,
            NomeFuncionario = entrega.Funcionario.Pessoa.Nome,
            CodigoRetirada = incluirCodigoRetirada && !entrega.FoiRetirada && entrega.PortariaId != null ? entrega.CodigoRetirada : null,
            RetiradoPor = entrega.RetiradoPor,
            FuncionarioRetiradaId = entrega.FuncionarioRetiradaId,
            NomeFuncionarioRetirada = entrega.FuncionarioRetirada?.Pessoa?.Nome
        };
    }

    public static UsuarioLogadoDTO ParaDTO(this ContextoDoUsuario contexto) => new()
    {
        Nome = contexto.Nome,
        Email = contexto.Email,
        Telefone = contexto.Telefone,
        Perfil = contexto.Perfil,
        Foto = contexto.Foto,
        DeveTrocarSenha = contexto.DeveTrocarSenha,
        CondominioId = contexto.CondominioId,
        NomeCondominio = contexto.NomeCondominio,
        DescricaoUnidade = contexto.DescricaoUnidade,
        Ramal = contexto.Ramal,
        Cargo = contexto.Cargo,
        DataAdmissao = contexto.DataAdmissao
    };
}
