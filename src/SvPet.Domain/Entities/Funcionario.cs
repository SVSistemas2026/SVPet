namespace SvPet.Domain.Entities;

public class Funcionario : SoftDeleteEntity
{
    public Guid FuncionarioId { get; set; }
    public string UsuarioId { get; set; } = string.Empty;
    public ApplicationUser Usuario { get; set; } = null!;
    /// <summary>Ex: "Tosador", "Veterinário", "Recepcionista"</summary>
    public string? Cargo { get; set; }
    /// <summary>Serviços que o funcionário realiza — CSV. Ex: "Banho,Tosa,Consulta"</summary>
    public string? Especialidades { get; set; }
    public bool Ativo { get; set; } = true;
}
