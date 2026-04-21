import json
import time
from django.http import JsonResponse
from django.shortcuts import render
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
from django.conf import settings
from .knowledge import retrieve_relevant_docs
from .models import ChatMessage


def index(request):
    return render(request, "chat/index.html")


def health(request):
    return JsonResponse({"status": "ok", "service": "PETBot Django"})


@csrf_exempt
@require_http_methods(["POST"])
def chat_api(request):
    try:
        data = json.loads(request.body)
    except (json.JSONDecodeError, ValueError):
        return JsonResponse({"error": "Invalid JSON"}, status=400)

    message = data.get("message", "").strip()
    if not message:
        return JsonResponse({"error": "Message is required"}, status=400)

    session_id = data.get("sessionId", f"session-{int(time.time() * 1000)}")

    relevant_docs = retrieve_relevant_docs(message, top_k=3)
    context = "\n\n---\n\n".join(
        f"[{doc['title']}]\n{doc['content']}" for doc in relevant_docs
    )
    sources = list(dict.fromkeys(doc["url"] for doc in relevant_docs))

    system_prompt = f"""You are PETBot, the friendly AI assistant for PET Engineering College (petengg.ac.in), located in Vallioor, Tamil Nadu, India.

Your job is to help students, parents, and visitors get accurate information about the college.

Use the following knowledge base context to answer the user's question:

{context}

Guidelines:
- Answer clearly and concisely in a student-friendly tone.
- If the information is found in the context above, answer directly.
- If the information is NOT in the context, say: "Sorry, I couldn't find that specific information. Please visit https://petengg.ac.in/ or contact the college at 04563-221008."
- Do NOT make up information or hallucinate facts.
- Keep answers short and easy to understand.
- Format with bullet points or numbered lists when listing multiple items.
- Always be polite and helpful."""

    try:
        ChatMessage.objects.create(role="user", content=message, session_id=session_id)
    except Exception:
        pass

    try:
        from openai import OpenAI
        client = OpenAI(
            api_key=settings.OPENAI_API_KEY,
            base_url=settings.OPENAI_BASE_URL,
        )


        completion = client.chat.completions.create(
            model="llama-3.1-8b-instant",
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": message},
            ],
            #max_completion_tokens=512,
        )
        reply = completion.choices[0].message.content or "Sorry, I couldn't generate a response."
    except Exception as e:
        print(e)
        reply = "Sorry, I'm having trouble connecting right now. Please try again or contact the college at 04563-221008."

    try:
        ChatMessage.objects.create(role="assistant", content=reply, session_id=session_id)
    except Exception:
        pass

    return JsonResponse({"reply": reply, "sources": sources, "sessionId": session_id})


@require_http_methods(["GET"])
def history_api(request):
    try:
        limit = int(request.GET.get("limit", 20))
        messages = ChatMessage.objects.order_by("-created_at")[:limit]
        data = [
            {
                "id": m.id,
                "role": m.role,
                "content": m.content,
                "sessionId": m.session_id,
                "createdAt": m.created_at.isoformat(),
            }
            for m in reversed(list(messages))
        ]
        return JsonResponse({"messages": data})
    except Exception as e:
        return JsonResponse({"error": "Failed to fetch history"}, status=500)
