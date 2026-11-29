import { serve } from "@hono/node-server";
import { httpApp } from "./presentation/http-app.mjs";
import { telegramApiClient } from "./adapters/telegramApiClient.mjs";

const PORT = 3000;
const HOSTNAME = "https://vatican-workforce-trans-insert.trycloudflare.com";

serve({ fetch: httpApp.fetch, port: PORT }, async () => {
         console.log(`Server listening on http://localhost:${PORT}`);


  const webhookUrl = `${HOSTNAME}/telegram/webhook`;
  const result = await telegramApiClient.setWebhook(webhookUrl);

  console.log("setWebhook:", result);
});
