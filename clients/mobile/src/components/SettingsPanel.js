import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { useTheme } from '../theme';

export default function SettingsPanel({ settings, onSave }) {
  const t = useTheme();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(settings);
  const [saved, setSaved] = useState(false);

  useEffect(() => setDraft(settings), [settings]);

  const field = (key, label, extra = {}) => (
    <TextInput
      style={[s.input, { color: t.ink, borderColor: t.line, backgroundColor: t.panel }]}
      value={draft[key]}
      onChangeText={(v) => { setSaved(false); setDraft({ ...draft, [key]: v }); }}
      placeholder={label}
      placeholderTextColor={t.muted}
      autoCapitalize="none"
      autoCorrect={false}
      {...extra}
    />
  );

  return (
    <View style={[s.wrap, { borderTopColor: t.line }]}>
      <TouchableOpacity onPress={() => setOpen(!open)}>
        <Text style={{ color: t.muted }}>{open ? '▾' : '▸'} Settings</Text>
      </TouchableOpacity>
      {open && (
        <View style={{ marginTop: 10 }}>
          {field('url', 'Endpoint URL', { keyboardType: 'url' })}
          {field('user', 'Username')}
          {field('pass', 'Password', { secureTextEntry: true })}
          <TouchableOpacity style={[s.btn, { borderColor: t.line }]}
            onPress={async () => { await onSave(draft); setSaved(true); }}>
            <Text style={{ color: t.ink }}>{saved ? 'Saved' : 'Save settings'}</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { marginTop: 28, paddingTop: 14, borderTopWidth: 1 },
  input: { borderWidth: 1, borderRadius: 8, padding: 10, marginBottom: 8, fontSize: 15 },
  btn: { alignSelf: 'flex-start', paddingVertical: 8, paddingHorizontal: 16, borderWidth: 1, borderRadius: 6 },
});