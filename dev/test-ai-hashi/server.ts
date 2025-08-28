import { serve } from "@hono/node-server";
import { Hono } from "hono";

import * as line from "@line/bot-sdk";
import { lineBotMiddleware } from "hono-linebot-middleware";

const app = new Hono();

const lineConfig = {
  channelSecret: "a72f57bfbac29fc096eca285eea0f403",
};

const client = new line.messagingApi.MessagingApiClient({
  channelAccessToken:
    "kFCjt+QW+aTSEv6pkTwqeXVbDgb3x3dmELM04eeL+/IkJTCCsQ+eotoddZ9vXA2k0MkrXMJyULznDKqsjlBB33yMQCAHypkQgUFx7j252sGoiQIFYRM55f959cqv2TOUTnfrLLGgfxDa9m8CVuq3sAdB04t89/1O/w1cDnyilFU=",
});

async function handleEvent(event: line.WebhookEvent) {
  console.log(event);
  if (event.type !== "message" || event.message.type !== "text") return;

  await client.replyMessage({
    replyToken: event.replyToken,
    messages: [
      {
        type: "text",
        text: `え、「${event.message.text}」って言った？`, //聞き返すBOT
      },
    ],
  });
}

app.get("/", (c) => {
  console.log("access");
  return c.text("LINE Bot is running");
});
app.post("/callback", lineBotMiddleware(lineConfig), async (c) => {
  console.log("received post");
  try {
    const { events } = c.get("body");
    await Promise.all(events.map(handleEvent));
    return c.json({ status: "success" }); // 必ず Response を返す
  } catch (err) {
    console.error(err);
    return c.json({ status: "error" }, 500); // エラー時も Response を返す
  }
});

serve(app, (info) => {
  console.log(`Listening on http://localhost:${info.port}`);
});
