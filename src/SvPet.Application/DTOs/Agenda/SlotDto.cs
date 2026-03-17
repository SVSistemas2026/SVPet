namespace SvPet.Application.DTOs.Agenda;

public record SlotDto(
    DateTime DataHoraInicio,
    DateTime DataHoraFim,
    bool Disponivel
);
