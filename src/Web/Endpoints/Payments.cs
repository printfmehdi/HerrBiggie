using System;
using System.IO;
using HerrBiggie.Application.Orders.Commands.ProcessPaymentWebhook;
using HerrBiggie.Infrastructure.Payments.Options;
using Microsoft.Extensions.Options;
using Microsoft.AspNetCore.Mvc;

namespace HerrBiggie.Web.Endpoints;

public class Payments : EndpointGroupBase
{
    public override void Map(WebApplication app)
    {
        app.MapGroup(this)
            .MapPost(HandleStripeWebhook, "providers/stripe/webhook")
            .MapGet(GetStripePublishableKey, "providers/stripe/publishable-key");
    }

    public async Task<IResult> HandleStripeWebhook(
        HttpRequest request,
        ISender sender,
        [FromServices] ILogger<Payments> logger,
        CancellationToken cancellationToken)
    {
        using var reader = new StreamReader(request.Body);
        var payload = await reader.ReadToEndAsync(cancellationToken);

        if (!request.Headers.TryGetValue("Stripe-Signature", out var signature))
        {
            logger.LogWarning("Stripe webhook received without signature header.");
            return Results.BadRequest();
        }

        var command = new ProcessPaymentWebhookCommand("Stripe", payload, signature!);

        try
        {
            await sender.Send(command, cancellationToken);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Failed to process Stripe webhook.");
            return Results.BadRequest();
        }

        return Results.Ok();
    }

    public IResult GetStripePublishableKey([FromServices] IOptions<PaymentOptions> options)
    {
        var publishableKey = options.Value.Stripe.PublishableKey;
        return Results.Ok(new { publishableKey });
    }
}
