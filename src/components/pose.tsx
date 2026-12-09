import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';

import { poseImage } from '@/model/poseImages';
import { theme } from '@/theme';

function StickFigure({ name }: { name: string }) {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 160 120" accessibilityRole="image">
      <Line x1="80" y1="18" x2="80" y2="78" stroke={theme.accent} strokeWidth="3" strokeLinecap="round" />
      <Circle cx="80" cy="14" r="8" stroke={theme.text} strokeWidth="2" fill="none" />
      {name === 'neckSide' ? <Line x1="80" y1="14" x2="58" y2="28" stroke={theme.text} strokeWidth="2" /> : null}
      {name === 'neckTurn' ? <Path d="M88 14h16" stroke={theme.text} strokeWidth="2" /> : null}
      {name === 'breath' ? <Path d="M68 48c8 10 16 10 24 0" stroke={theme.text} strokeWidth="2" fill="none" /> : null}
      {name === 'wall' || name === 'wty' || name === 'plank' ? (
        <Path d="M58 36h44M62 52h36" stroke={theme.text} strokeWidth="2" />
      ) : null}
      {name === 'band' || name === 'squeeze' ? <Path d="M52 40c20 16 36 16 56 0" stroke={theme.text} strokeWidth="2" fill="none" /> : null}
      {name === 'nerve' ? <Path d="M96 28c12 8 18 8 22 20" stroke={theme.text} strokeWidth="2" fill="none" /> : null}
      {name === 'suboccipital' ? <Path d="M80 14c-6 8-4 12 0 14" stroke={theme.text} strokeWidth="2" fill="none" /> : null}
      {name === 'openBook' || name === 'threadNeedle' ? (
        <Path d="M52 48c18-18 38-18 56 0" stroke={theme.text} strokeWidth="2" fill="none" />
      ) : null}
      <Line x1="80" y1="40" x2="52" y2="58" stroke={theme.accent} strokeWidth="3" strokeLinecap="round" />
      <Line x1="80" y1="40" x2="108" y2="58" stroke={theme.accent} strokeWidth="3" strokeLinecap="round" />
      <Line x1="80" y1="78" x2="62" y2="108" stroke={theme.accent} strokeWidth="3" strokeLinecap="round" />
      <Line x1="80" y1="78" x2="98" y2="108" stroke={theme.accent} strokeWidth="3" strokeLinecap="round" />
    </Svg>
  );
}

export function Pose({ name }: { name: string }) {
  const photo = poseImage(name);
  if (photo) {
    return (
      <View style={styles.frame}>
        <Image source={photo} style={styles.photo} contentFit="contain" transition={200} accessibilityLabel={`${name} demonstration`} />
      </View>
    );
  }
  return (
    <View style={styles.fallback}>
      <StickFigure name={name} />
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    width: '100%',
    aspectRatio: 16 / 10,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: theme.card,
    borderWidth: 1,
    borderColor: theme.line,
  },
  photo: {
    width: '100%',
    height: '100%',
  },
  fallback: {
    width: 160,
    height: 120,
    alignSelf: 'center',
    flexShrink: 0,
  },
});
