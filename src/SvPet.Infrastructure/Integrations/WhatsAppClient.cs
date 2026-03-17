using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using SvPet.Application.Interfaces;
using SvPet.Infrastructure.Data;

namespace SvPet.Infrastructure.Integrations;

/// <summary>
/// Cliente HTTP para a Evolution API (https://github.com/EvolutionAPI/evolution-api).
/// Cada request inclui o header ApiKey e a URL base configurada no banco.
/// </summary>
public class WhatsAppClient(IHttpClientFactory httpFactory, AppDbContext db) : IWhatsAppClient
{
    public async Task EnviarMensagemAsync(
        string numero, string mensagem, CancellationToken ct = default)
    {
        var cfg = await db.ConfiguracaoWhatsApp.AsNoTracking().FirstOrDefaultAsync(ct)
            ?? throw new InvalidOperationException("Configuração WhatsApp não encontrada.");

        if (!cfg.Ativo)
            throw new InvalidOperationException("Integração WhatsApp está desativada.");

        var client = httpFactory.CreateClient("WhatsApp");

        // Evolution API: POST {instanceUrl}/message/sendText/{instanceName}
        var url = $"{cfg.InstanceUrl.TrimEnd('/')}/message/sendText/{cfg.InstanceName}";

        var payload = new
        {
            number = numero,
            textMessage = new { text = mensagem }
        };

        var request = new HttpRequestMessage(HttpMethod.Post, url)
        {
            Content = JsonContent.Create(payload)
        };
        request.Headers.Add("apikey", cfg.ApiKey);

        var response = await client.SendAsync(request, ct);

        if (!response.IsSuccessStatusCode)
        {
            var body = await response.Content.ReadAsStringAsync(ct);
            throw new HttpRequestException(
                $"WhatsApp API retornou {(int)response.StatusCode}: {body}");
        }
    }
}
