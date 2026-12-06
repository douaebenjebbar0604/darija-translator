import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import * as Speech from 'expo-speech';
import * as Clipboard from 'expo-clipboard';
import { useTheme } from '../theme';

async function speak(text) {
  // Prefer a Moroccan voice, then any Arabic voice
  let language = 'ar';
  try {
    const voices = await Speech.getAvailableVoicesAsync();
    const ma = voices.find((v) => v.language?.replace('_', '-').startsWith('ar-MA'));
    const ar = voices.find((v) => v.language?.startsWith('ar'));
    language = (ma || ar)?.language || 'ar';
  } catch { /* use the default */ }
  Speech.stop();
  Speech.speak(text, { language });
}

export default function ResultCard({ text }) {
  const t = useTheme();
  return (
    <View style={[s.card, { backgroundColor: t.wash }]}>
      <Text style={[s.output, { color: text ? t.ink : t.muted, borderRightColor: t.saffron }]}>
        {text || 'الترجمة غادي تبان هنا'}
      </Text>
      <View style={s.row}>
        <TouchableOpacity disabled={!text} style={[s.btn, { borderColor: t.line, opacity: text ? 1 : 0.45 }]}
          onPress={() => Clipboard.setStringAsync(text)}>
          <Text style={{ color: t.ink }}>Copy</Text>
        </TouchableOpacity>
        <TouchableOpacity disabled={!text} style={[s.btn, { borderColor: t.line, opacity: text ? 1 : 0.45 }]}
          onPress={() => speak(text)}>
          <Text style={{ color: t.ink }}>Read aloud</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  card: { marginTop: 20, padding: 16, borderRadius: 10 },
  output: {
    minHeight: 80, paddingRight: 14, borderRightWidth: 4,
    fontSize: 26, lineHeight: 44, textAlign: 'right', writingDirection: 'rtl',
  },
  row: { flexDirection: 'row', gap: 8, marginTop: 14 },
  btn: { paddingVertical: 8, paddingHorizontal: 16, borderWidth: 1, borderRadius: 6 },
});