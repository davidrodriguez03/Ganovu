import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { Screen, SecondaryButton, Subtitle, Title } from '@/components/ui';
import { palette, radius, spacing } from '@/constants/theme';
import type { ChatMessage } from '@/data/assistant';

export default function AssistantScreen() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [mode, setMode] = useState<'guide' | 'ai' | null>(null);
  const inFlight = useRef(false);

  async function send() {
    const content = draft.trim();
    if (!content || inFlight.current) return;
    inFlight.current = true;
    const conversation: ChatMessage[] = [...messages, { role: 'user', content }];
    setPending(true);
    setError('');

    try {
      const response = await fetch('/asistente', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(conversation.slice(-9)),
      });
      const result = await response.json();
      if (!response.ok) {
        setError(result.error || 'No se pudo enviar el mensaje.');
        return;
      }
      setMessages([...conversation, { role: 'assistant', content: result.answer }]);
      setMode(result.mode);
      setDraft('');
    } catch {
      setError('No se pudo conectar. Revisa tu conexión e inténtalo de nuevo.');
    } finally {
      inFlight.current = false;
      setPending(false);
    }
  }

  return (
    <Screen>
      <SecondaryButton onPress={() => router.back()}>Volver</SecondaryButton>
      <Title>Asistente Ganovu</Title>
      <Subtitle>Pregunta sobre Ganovu o sobre el manejo general de tu finca. Para atención clínica, consulta a tu veterinario.</Subtitle>
      {mode && <Text style={styles.status}>{mode === 'guide' ? 'Guía local · IA sin configurar' : 'Asistente con IA'}</Text>}
      {messages.map((message, index) => (
        <View key={index} style={[styles.bubble, message.role === 'user' && styles.userBubble]}>
          <Text style={styles.label}>{message.role === 'user' ? 'Tú' : 'Ganovu'}</Text>
          <Text selectable style={styles.message}>{message.content}</Text>
        </View>
      ))}
      <TextInput
        accessibilityLabel="Tu pregunta"
        placeholder="¿Cómo registro un ordeño?"
        placeholderTextColor={palette.muted}
        value={draft}
        editable={!pending}
        onChangeText={setDraft}
        maxLength={1000}
        multiline
        style={styles.input}
      />
      {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
      <SecondaryButton onPress={send}>{pending ? 'Enviando…' : 'Enviar'}</SecondaryButton>
      {messages.length > 0 && !pending && (
        <SecondaryButton onPress={() => { setMessages([]); setError(''); setMode(null); }}>
          Borrar conversación
        </SecondaryButton>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  status: { color: palette.muted, marginVertical: spacing.md },
  bubble: { backgroundColor: palette.white, borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.sm },
  userBubble: { backgroundColor: palette.sage100 },
  label: { color: palette.forest800, fontWeight: '700', marginBottom: spacing.sm },
  message: { color: palette.ink },
  input: { color: palette.ink, borderWidth: 1, borderColor: palette.line, borderRadius: radius.md, padding: spacing.md, marginVertical: spacing.md, minHeight: 72 },
  error: { color: palette.red, marginBottom: spacing.sm },
});
