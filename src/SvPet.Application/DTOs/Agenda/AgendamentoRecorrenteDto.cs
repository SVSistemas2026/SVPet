using SvPet.Domain.Enums;

namespace SvPet.Application.DTOs.Agenda;

public record AgendamentoRecorrenteDto(
    Guid   AgendamentoRecorrenteId,
    Guid   TutorId,
    string TutorNome,
    Guid   PetId,
    string PetNome,
    string PetEspecie,
    Guid?  ServicoId,
    string? ServicoNome,
    int    DiaSemana,
    string DiaSemanaLabel,
    string HoraInicio,
    FrequenciaRecorrencia Frequencia,
    string FrequenciaLabel,
    DateOnly DataInicio,
    DateOnly DataFim,
    bool   Ativo,
    string? Observacoes,
    DateTime CreatedAt
);

public record CriarAgendamentoRecorrenteDto(
    Guid   TutorId,
    Guid   PetId,
    Guid?  ServicoId,
    int    DiaSemana,
    string HoraInicio,
    FrequenciaRecorrencia Frequencia,
    DateOnly DataInicio,
    DateOnly DataFim,
    string? Observacoes
);
