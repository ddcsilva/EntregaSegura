using EntregaSegura.Application.DTOs;
using EntregaSegura.Domain.Entities;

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
        NomeCondominio = unidade.Condominio?.Nome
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

    public static EntregaDTO ParaDTO(this Entrega entrega) => new()
    {
        Id = entrega.Id,
        Descricao = entrega.Descricao,
        DataRecebimento = entrega.DataRecebimento,
        TransportadoraId = entrega.TransportadoraId,
        MoradorId = entrega.MoradorId,
        DataRetirada = entrega.DataRetirada,
        Status = entrega.Status,
        NomeTransportadora = entrega.Transportadora.Nome,
        NomeMorador = entrega.Morador.Pessoa.Nome,
        EmailMorador = entrega.Morador.Pessoa.Email,
        DescricaoUnidade = entrega.Morador.Unidade.Descricao,
        FuncionarioId = entrega.FuncionarioId,
        NomeFuncionario = entrega.Funcionario.Pessoa.Nome
    };

    public static UsuarioLogadoDTO ParaDTO(this Usuario usuario) => new()
    {
        Nome = usuario.Pessoa.Nome,
        Email = usuario.Pessoa.Email,
        Perfil = usuario.Perfil,
        Foto = usuario.Foto,
        DeveTrocarSenha = usuario.DeveTrocarSenha
    };
}
