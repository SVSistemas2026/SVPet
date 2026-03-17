using Microsoft.EntityFrameworkCore;
using SvPet.Application.DTOs.Servicos;
using SvPet.Application.Interfaces;
using SvPet.Domain.Entities;
using SvPet.Domain.Enums;

namespace SvPet.Application.Services;

public class FichaService(IAppDbContext db) : IFichaService
{
    public async Task<FichaAtendimentoDto?> ObterPorAgendamentoAsync(
        Guid agendamentoId, string userId, bool isAdmin, CancellationToken ct = default)
    {
        var ag = await db.Agendamentos
            .AsNoTracking()
            .Include(a => a.Tutor)
            .Include(a => a.Ficha)
            .FirstOrDefaultAsync(a => a.AgendamentoId == agendamentoId && !a.IsDeleted, ct)
            ?? throw new NotFoundException("Agendamento não encontrado.");

        if (!isAdmin && ag.Tutor.UsuarioId != userId)
            throw new ForbiddenException("Acesso negado.");

        if (ag.Ficha is null) return null;

        return Mapear(ag.Ficha);
    }

    public async Task<FichaAtendimentoDto> SalvarAsync(
        Guid agendamentoId, SalvarFichaDto dto, string userId, CancellationToken ct = default)
    {
        var ag = await db.Agendamentos
            .Include(a => a.Ficha)
            .FirstOrDefaultAsync(a => a.AgendamentoId == agendamentoId && !a.IsDeleted, ct)
            ?? throw new NotFoundException("Agendamento não encontrado.");

        if (ag.Status is not (StatusAgendamento.EmExecucao or StatusAgendamento.Concluido))
            throw new ValidationException(["A ficha só pode ser preenchida quando o atendimento estiver Em Execução ou Concluído."]);

        if (ag.Ficha is null)
        {
            ag.Ficha = new FichaAtendimento
            {
                FichaId = Guid.NewGuid(),
                AgendamentoId = agendamentoId,
                FuncionarioId = userId,
                CreatedAt = DateTime.UtcNow,
                CreatedBy = userId
            };
            db.FichasAtendimento.Add(ag.Ficha);
        }
        else
        {
            ag.Ficha.UpdatedAt = DateTime.UtcNow;
            ag.Ficha.UpdatedBy = userId;
        }

        ag.Ficha.PesoKg = dto.PesoKg;
        ag.Ficha.ObservacoesAtendimento = dto.ObservacoesAtendimento;
        ag.Ficha.RecomendacoesTutor = dto.RecomendacoesTutor;

        await db.SaveChangesAsync(ct);
        return Mapear(ag.Ficha);
    }

    private static FichaAtendimentoDto Mapear(FichaAtendimento f) =>
        new(f.FichaId, f.AgendamentoId, f.PesoKg,
            f.ObservacoesAtendimento, f.RecomendacoesTutor,
            f.FuncionarioId, f.CreatedAt, f.UpdatedAt);
}
