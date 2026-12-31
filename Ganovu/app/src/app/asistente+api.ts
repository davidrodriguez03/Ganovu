import { answerQuestion, parseConversation } from '@/data/assistant';

export async function POST(request: Request) {
  const url = new URL(request.url);
  if (process.env.NODE_ENV !== 'development' || !['localhost', '127.0.0.1', '[::1]'].includes(url.hostname) ||
      request.headers.get('origin') !== url.origin) {
    return Response.json({ error: 'El asistente está disponible en la vista local.' }, { status: 403 });
  }

  const input: unknown = await request.json().catch(() => null);
  const messages = parseConversation(input);
  if (!messages) {
    return Response.json({ error: 'Revisa el mensaje e inténtalo de nuevo.' }, { status: 400 });
  }

  try {
    return Response.json(await answerQuestion(messages));
  } catch {
    return Response.json({ error: 'El asistente está temporalmente ocupado. Intenta de nuevo.' }, { status: 503 });
  }
}
