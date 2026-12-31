export type ChatMessage = { role: 'user' | 'assistant'; content: string };

const guidance = `Eres el asistente de Ganovu para ganaderos colombianos. Responde en español claro y breve.
Ayuda con los registros de finca y con información general sobre ganadería. Aclara cuando no tengas información suficiente. No inventes fuentes.
No diagnostiques, prescribas ni recomiendes dosis, tratamientos o tiempos de retiro. Ante una consulta clínica deriva a un veterinario.
No tienes acceso a registros privados, cuentas ni acciones de la app. No solicites datos personales.
Flujos del prototipo: en Mi finca se puede buscar y registrar animales. En Ordeño se abre un turno, se registran litros y se confirma el resumen. El calendario muestra eventos de ejemplo. El mercado guarda avisos en el dispositivo. La sincronización es simulada.`;

export function parseConversation(input: unknown): ChatMessage[] | null {
  if (!Array.isArray(input) || !input.length || input.length > 9) return null;

  const messages: ChatMessage[] = [];
  for (const message of input) {
    const role = messages.length % 2 === 0 ? 'user' : 'assistant';
    if (message?.role !== role || typeof message.content !== 'string') return null;
    const content = message.content.trim();
    if (!content || content.length > (role === 'user' ? 1000 : 3000)) return null;
    messages.push({ role, content });
  }

  return messages.at(-1)?.role === 'user' ? messages : null;
}

export async function answerQuestion(messages: ChatMessage[]) {
  const key = process.env.OPENAI_API_KEY;
  const model = process.env.GANOVU_OPENAI_MODEL;
  if (!key || !model) {
    const question = messages.at(-1)?.content.toLowerCase() ?? '';
    let answer = 'La guía local cubre el registro de animales y de ordeños. Para otras preguntas se requiere activar la IA. Si tu consulta es sobre la salud de un animal, contacta a un veterinario.';
    if (/orde[ñn]|litros/.test(question) && !/retiro|medic|dosis|enferm|tratamiento|mastitis/.test(question)) {
      answer = 'Entra a Mi finca → Ordeño. Abre el turno, selecciona el animal y registra sus litros. Revisa los pendientes y confirma el resumen para cerrar.';
    } else if (/arete|registr(?:o|ar) (un )?animal|busc(?:o|ar) (un )?animal/.test(question) && !/retiro|medic|dosis|enferm|tratamiento|mastitis/.test(question)) {
      answer = 'Entra a Mi finca → Animales. Puedes buscar por nombre o arete y usar el botón de alta para registrar un animal.';
    }
    return { answer, mode: 'guide' };
  }

  const response = await fetch('https://api.openai.com/v1/responses', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model,
      instructions: guidance,
      input: messages,
      max_output_tokens: 600,
      store: false,
    }),
    signal: AbortSignal.timeout(25000),
  });

  if (!response.ok) throw new Error('Provider request failed');

  const result: { output?: { type: string; content?: { type: string; text?: string; refusal?: string }[] }[] } = await response.json();
  const answer = result.output
    ?.filter((item) => item.type === 'message')
    .flatMap((item) => item.content ?? [])
    .map((part) => part.type === 'output_text' ? part.text : part.refusal)
    .filter(Boolean)
    .join('\n')
    .trim();

  if (!answer) throw new Error('Empty provider response');
  return { answer: answer.slice(0, 3000), mode: 'ai' };
}
