namespace SvPet.Domain.Enums;

public static class PerfilUsuario
{
    public const string Tutor = "Tutor";
    public const string Admin = "Admin";
    public const string Funcionario = "Funcionario";

    public static readonly string[] Todos = [Tutor, Admin, Funcionario];
}
