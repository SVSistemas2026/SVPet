namespace SvPet.Domain.Entities;

public class Tutor : SoftDeleteEntity
{
    public Guid TutorId { get; set; }

    // 1:1 com ApplicationUser
    public string UsuarioId { get; set; } = string.Empty;
    public ApplicationUser Usuario { get; set; } = null!;

    // Contato
    public string? Telefone { get; set; }

    // Endereço
    public string? Cep { get; set; }
    public string? Logradouro { get; set; }
    public string? Numero { get; set; }
    public string? Complemento { get; set; }
    public string? Bairro { get; set; }
    public string? Cidade { get; set; }
    public string? Estado { get; set; }

    // Navegação
    public ICollection<Pet> Pets { get; set; } = [];
}
