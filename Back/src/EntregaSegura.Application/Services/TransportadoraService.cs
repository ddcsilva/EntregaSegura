using EntregaSegura.Application.DTOs;
using EntregaSegura.Application.Interfaces;
using EntregaSegura.Application.Mappings;
using EntregaSegura.Domain.Entities;
using EntregaSegura.Domain.Enums;
using EntregaSegura.Domain.Interfaces;
using EntregaSegura.Domain.Validations;

namespace EntregaSegura.Application.Services;

public class TransportadoraService : BaseService, ITransportadoraService
{
    private readonly ITransportadoraRepository _transportadoraRepository;
    private readonly IEntregaRepository _entregaRepository;

    public TransportadoraService(ITransportadoraRepository transportadoraRepository,
                                 IEntregaRepository entregaRepository,
                                 INotificadorErros notificador) : base(notificador)
    {
        _transportadoraRepository = transportadoraRepository;
        _entregaRepository = entregaRepository;
    }

    public async Task<IEnumerable<TransportadoraDTO>> ObterTodasAsync()
    {
        var transportadoras = await _transportadoraRepository.BuscarTodosAsync();
        return transportadoras.Select(t => t.ParaDTO());
    }

    public async Task<TransportadoraDTO> ObterPorIdAsync(int id)
    {
        var transportadora = await BuscarAsync(id);
        return transportadora?.ParaDTO();
    }

    public async Task<TransportadoraDTO> AdicionarAsync(TransportadoraDTO dto)
    {
        var transportadora = new Transportadora(dto.Nome, dto.Cnpj, dto.Telefone, dto.Email);

        if (!await ValidarAsync(transportadora)) return null;

        _transportadoraRepository.Adicionar(transportadora);
        await _transportadoraRepository.SalvarAlteracoesAsync();

        return transportadora.ParaDTO();
    }

    public async Task<TransportadoraDTO> AtualizarAsync(int id, TransportadoraDTO dto)
    {
        var transportadora = await BuscarAsync(id, rastrearAlteracoes: true);

        if (transportadora is null) return null;

        transportadora.Atualizar(dto.Nome, dto.Cnpj, dto.Telefone, dto.Email);

        if (!await ValidarAsync(transportadora)) return null;

        await _transportadoraRepository.SalvarAlteracoesAsync();

        return transportadora.ParaDTO();
    }

    public async Task<bool> RemoverAsync(int id)
    {
        var transportadora = await BuscarAsync(id, rastrearAlteracoes: true);

        if (transportadora is null) return false;

        if (await _entregaRepository.ExisteAsync(e => e.TransportadoraId == id))
        {
            Notificar("Esta transportadora não pode ser removida pois existem registros associados a ela.", TipoErro.Conflito);
            return false;
        }

        _transportadoraRepository.Remover(transportadora);
        await _transportadoraRepository.SalvarAlteracoesAsync();

        return true;
    }

    private async Task<Transportadora> BuscarAsync(int id, bool rastrearAlteracoes = false)
    {
        var transportadora = await _transportadoraRepository.BuscarPorIdAsync(id, rastrearAlteracoes);

        if (transportadora is null) Notificar("Transportadora não encontrada.", TipoErro.NaoEncontrado);

        return transportadora;
    }

    private async Task<bool> ValidarAsync(Transportadora transportadora)
    {
        if (!ExecutarValidacao(new TransportadoraValidator(), transportadora)) return false;

        if (await _transportadoraRepository.ExisteAsync(t => t.Nome == transportadora.Nome && t.Id != transportadora.Id))
        {
            Notificar("Já existe uma transportadora com este nome.", TipoErro.Conflito);
            return false;
        }

        // CNPJ, telefone e e-mail são opcionais: só há conflito quando foram informados
        if (transportadora.Cnpj is not null
            && await _transportadoraRepository.ExisteAsync(t => t.Cnpj == transportadora.Cnpj && t.Id != transportadora.Id))
        {
            Notificar("Já existe uma transportadora com este CNPJ.", TipoErro.Conflito);
            return false;
        }

        if (transportadora.Telefone is not null
            && await _transportadoraRepository.ExisteAsync(t => t.Telefone == transportadora.Telefone && t.Id != transportadora.Id))
        {
            Notificar("Já existe uma transportadora com este telefone.", TipoErro.Conflito);
            return false;
        }

        if (transportadora.Email is not null
            && await _transportadoraRepository.ExisteAsync(t => t.Email == transportadora.Email && t.Id != transportadora.Id))
        {
            Notificar("Já existe uma transportadora com este e-mail.", TipoErro.Conflito);
            return false;
        }

        return true;
    }
}
