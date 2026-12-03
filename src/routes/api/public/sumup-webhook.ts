import { createFileRoute } from "@tanstack/react-router";
import { CAMPAIGN } from "@/lib/campaign";
export const Route = createFileRoute("/api/public/sumup-webhook")({
  staticData: { sitemap: false },
  server: {
    handlers: {
      POST: async ({ request }) => {
        if (CAMPAIGN.demo && Date.now()>=Date.parse("2026-11-16T00:00:00Z"))
          return new Response(null,{status:204});
        if (!CAMPAIGN.demo && !CAMPAIGN.livePayments) return new Response(null,{status:204});
        if (CAMPAIGN.demo) {
          try {
            const {paymentQaProviderActive}=await import("@/lib/payment-qa-active.server");
            if (!(await paymentQaProviderActive("sumup")))
              return new Response(null,{status:204});
          } catch { return new Response("QA audit unavailable",{status:503}); }
        }

        try {
          const { handleSumupWebhook } = await import("@/lib/payments.server");
          // The provider ID is reconciled independently against both registries.
          // An unrelated public-gift payment never becomes a Santa visit payment.
          await handleSumupWebhook(request.clone(), CAMPAIGN.demo);
          if (!CAMPAIGN.demo) {
            const {handleSantaSumupWebhook}=await import("@/lib/santa-payment.functions");
            await handleSantaSumupWebhook(request);
          }
          return new Response(null, { status: 204 });
        } catch {
          return new Response("Notification not processed; retry required", { status: 503 });
        }
      },
    },
  },
});
