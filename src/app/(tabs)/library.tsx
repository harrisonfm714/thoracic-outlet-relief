import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Muted, Title } from '@/components/ui';
import { exercises } from '@/model/exercises';
import { lowerBack } from '@/model/lowerBack';
import { neckCare } from '@/model/neckCare';
import type { Level } from '@/model/types';
import { levelColor, theme } from '@/theme';

const FILTERS = ['all', 'beginner', 'intermediate', 'advanced'] as const;

function filterColor(item: (typeof FILTERS)[number]): string {
  if (item === 'all') return theme.accent;
  return levelColor(item);
}

export default function LibraryScreen() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('all');
  const groups = [
    ['Neck', exercises.filter((item) => item.category === 'neck')],
    ['Shoulder', exercises.filter((item) => item.category === 'shoulder')],
    ['Low back', [...exercises.filter((item) => item.category === 'lowBack'), ...lowerBack]],
    ['Nerve glides', exercises.filter((item) => item.category === 'nerve')],
    [
      'Orthotic & neck care',
      [
        { id: 'orthotic', title: 'Cervical orthotic', level: 'beginner' as Level },
        ...neckCare.map((item) => ({ id: item.id, title: item.title, level: item.level })),
      ],
    ],
  ] as const;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
      <ScrollView contentContainerStyle={{ padding: 24, gap: 16 }}>
        <Title>Library</Title>
        <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
          {FILTERS.map((item) => (
            <Pressable key={item} onPress={() => setFilter(item)}>
              <Text style={{ color: filter === item ? filterColor(item) : theme.muted, fontSize: 16 }}>
                {item === 'all' ? 'All' : item[0].toUpperCase() + item.slice(1)}
              </Text>
            </Pressable>
          ))}
        </View>
        {groups.map(([label, rows]) => (
          <View key={label} style={{ gap: 8 }}>
            <Muted>{label}</Muted>
            {rows
              .filter((row) => filter === 'all' || row.id === 'orthotic' || lowerBack.some((item) => item.id === row.id) || row.level === filter)
              .map((row) => (
                <Pressable key={row.id} onPress={() => router.push({ pathname: '/exercise/[id]', params: { id: row.id } })}>
                  <Text style={{ color: theme.text, fontSize: 18 }}>{row.title}</Text>
                </Pressable>
              ))}
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
