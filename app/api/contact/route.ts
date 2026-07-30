import { NextRequest, NextResponse } from "next/server";
import { Client } from "node-mailjet";

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function POST(req: NextRequest) {
  const publicKey = process.env.MAILJET_API_KEY;
  const privateKey = process.env.MAILJET_API_SECRET;

  if (!publicKey || !privateKey) {
    console.error("Mailjet credentials are missing");
    return NextResponse.json(
      { error: "Email service unavailable" },
      { status: 500 }
    );
  }

  try {
    const data = await req.json();
    const message =
      typeof data?.message === "string" ? data.message.trim() : "";

    if (!message || message.length > 5000) {
      return NextResponse.json({ error: "Invalid message" }, { status: 400 });
    }

    const mailjet = Client.apiConnect(publicKey, privateKey);
    await mailjet.post("send").request({
      FromEmail: "johnsonevans686@gmail.com",
      FromName: "BNEX",
      Subject: "Message de client depuis le portfolio!",
      "Text-part": message,
      "Html-part": "<p>" + escapeHtml(message) + "</p>",
      Recipients: [{ Email: "johnsonevans686@gmail.com" }],
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to send" }, { status: 400 });
  }
}
