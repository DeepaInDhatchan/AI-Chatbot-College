import { Router, type Request, type Response } from "express";
import { openai } from "@workspace/integrations-openai-ai-server";
import { db } from "@workspace/db";
import { chatMessagesTable } from "@workspace/db";
import { desc, eq } from "drizzle-orm";
import { SendChatMessageBody, GetChatHistoryQueryParams } from "@workspace/api-zod";
import { retrieveRelevantDocs } from "../lib/knowledge";

const chatRouter = Router();

chatRouter.post("/chat", async (req: Request, res: Response) => {
  const parsed = SendChatMessageBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const { message, sessionId = `session-${Date.now()}` } = parsed.data;

  try {
    const relevantDocs = retrieveRelevantDocs(message, 3);

    const context = relevantDocs
      .map(doc => `[${doc.title}]\n${doc.content}`)
      .join("\n\n---\n\n");

    const sources = [...new Set(relevantDocs.map(d => d.url))];

    const systemPrompt = `You are PETBot, the friendly AI assistant for PET Engineering College (petengg.ac.in), located in Rajapalaiyam, Tamil Nadu, India.

Your job is to help students, parents, and visitors get accurate information about the college.

Use the following knowledge base context to answer the user's question:

${context}

Guidelines:
- Answer clearly and concisely in a student-friendly tone.
- If the information is found in the context above, answer directly.
- If the information is NOT in the context, say: "Sorry, I couldn't find that specific information. Please visit https://petengg.ac.in/ or contact the college at 04563-221008."
- Do NOT make up information or hallucinate facts.
- Keep answers short and easy to understand.
- Format with bullet points or numbered lists when listing multiple items.
- Always be polite and helpful.`;

    await db.insert(chatMessagesTable).values({
      role: "user",
      content: message,
      sessionId,
    });

    const completion = await openai.chat.completions.create({
      model: "gpt-5-mini",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: message }
      ],
      max_completion_tokens: 512,
    });

    const reply = completion.choices[0]?.message?.content ?? "Sorry, I couldn't generate a response. Please try again.";

    await db.insert(chatMessagesTable).values({
      role: "assistant",
      content: reply,
      sessionId,
    });

    res.json({ reply, sources, sessionId });
  } catch (err) {
    req.log.error({ err }, "Chat error");
    res.status(500).json({ error: "Failed to process your message. Please try again." });
  }
});

chatRouter.get("/chat/history", async (req: Request, res: Response) => {
  const parsed = GetChatHistoryQueryParams.safeParse(req.query);
  const limit = parsed.success ? (parsed.data.limit ?? 20) : 20;

  try {
    const messages = await db
      .select()
      .from(chatMessagesTable)
      .orderBy(desc(chatMessagesTable.createdAt))
      .limit(limit);

    res.json({
      messages: messages.reverse().map(m => ({
        id: m.id,
        role: m.role,
        content: m.content,
        sessionId: m.sessionId,
        createdAt: m.createdAt.toISOString(),
      }))
    });
  } catch (err) {
    req.log.error({ err }, "Error fetching chat history");
    res.status(500).json({ error: "Failed to fetch history" });
  }
});

export default chatRouter;
