using Microsoft.AspNetCore.Identity;

namespace SvPet.Domain.Entities;

// Decisão pragmática: ApplicationUser vive no Domain pois todos os módulos
// referenciam esta entidade. Identity é uma dependência de infra aceita aqui.
public class ApplicationUser : IdentityUser
{
    public string Nome { get; set; } = string.Empty;

    // Auditoria
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? UpdatedAt { get; set; }
    public string? CreatedBy { get; set; }
    public string? UpdatedBy { get; set; }

    // Soft delete
    public bool IsDeleted { get; set; }
    public DateTime? DeletedAt { get; set; }

    // Refresh token
    public string? RefreshToken { get; set; }
    public DateTime? RefreshTokenExpiry { get; set; }
}
