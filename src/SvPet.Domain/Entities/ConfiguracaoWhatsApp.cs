namespace SvPet.Domain.Entities;

// Singleton — sempre Id = 1, criado no seed
public class ConfiguracaoWhatsApp : BaseEntity
{
    public int Id { get; set; }

    /// <summary>URL base da instância Evolution API (ex: http://localhost:8080).</summary>
    public string InstanceUrl { get; set; } = string.Empty;

    /// <summary>Chave de API da instância.</summary>
    public string ApiKey { get; set; } = string.Empty;

    /// <summary>Nome da instância no Evolution API.</summary>
    public string InstanceName { get; set; } = string.Empty;

    /// <summary>Quantas horas antes do agendamento enviar o lembrete.</summary>
    public int HorasAntesLembrete { get; set; } = 24;

    public bool Ativo { get; set; } = false;
}
