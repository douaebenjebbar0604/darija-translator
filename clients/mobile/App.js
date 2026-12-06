import React, { useEffect, useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ActivityIndicator,
  ScrollView, KeyboardAvoidingView, Platform, StyleSheet, StatusBar,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { translate } from './src/api/translatorApi';
import { DEFAULT_SETTINGS, loadSettings, saveSettings } from './src/storage/settings';
import ResultCard from './src/components/ResultCard';
import SettingsPanel from './src/components/SettingsPanel';
import { useTheme } from './src/theme';

export default function App() {
  const t = useTheme();
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [text, setText] = useState('');
  const [result, setResult] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => { loadSettings().then(setSettings); }, []);

  const onTranslate = async () => {
    if (!text.trim() || loading) return;
    setLoading(true); setError(''); setResult('');
    try {
      setResult(await translate(text.trim(), settings));
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const onSaveSettings = async (next) => { await saveSettings(next); setSettings(next); };

  return (
    <SafeAreaProvider>
      <SafeAreaView style={[s.screen, { backgroundColor: t.paper }]}>
        <StatusBar barStyle={t.paper === '#0F1722' ? 'light-content' : 'dark-content'} />
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
            <Text style={[s.title, { color: t.ink }]}>
              Darija Translator <Text style={{ color: t.cobalt }}>دارجة</Text>
            </Text>

            <TextInput
              style={[s.input, { color: t.ink, borderColor: t.line, backgroundColor: t.panel }]}
              multiline
              value={text}
              onChangeText={setText}
              placeholder="Type or paste the text to translate"
              placeholderTextColor={t.muted}
            />
            <TouchableOpacity style={[s.primary, { backgroundColor: t.cobalt, opacity: loading ? 0.6 : 1 }]}
              onPress={onTranslate} disabled={loading}>
              {loading
                ? <ActivityIndicator color={t.onCobalt} />
                : <Text style={[s.primaryText, { color: t.onCobalt }]}>Translate</Text>}
            </TouchableOpacity>

            {!!error && <Text style={[s.error, { color: t.danger }]}>{error}</Text>}
            <ResultCard text={result} />
            <SettingsPanel settings={settings} onSave={onSaveSettings} />
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: 20, paddingBottom: 48 },
  title: { fontSize: 26, fontWeight: '700', marginBottom: 16 },
  input: { minHeight: 110, padding: 14, borderWidth: 1, borderRadius: 10, fontSize: 17, textAlignVertical: 'top' },
  primary: { marginTop: 12, paddingVertical: 12, borderRadius: 8, alignItems: 'center' },
  primaryText: { fontSize: 16, fontWeight: '600' },
  error: { marginTop: 14 },
});