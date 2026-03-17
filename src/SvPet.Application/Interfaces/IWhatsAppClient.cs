namespace SvPet.Application.Interfaces;

public interface IWhatsAppClient
{
    /// <summary>
    /// Envia mensagem de texto para o número informado.
    /// </summary>
    /// <param name="numero">Número no formato E.164 sem o '+' (ex: 5511999998888).</param>
    /// <param name="mensagem">Corpo da mensagem.</param>
    Task EnviarMensagemAsync(string numero, string mensagem, CancellationToken ct = default);
}
