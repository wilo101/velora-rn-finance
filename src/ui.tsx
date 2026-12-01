import React, {useRef} from 'react';
import {Animated, Image, Pressable, StyleSheet, Text, TextStyle, View, ViewStyle} from 'react-native';
import {C, F} from './theme';
import {IMG, ImgName} from './img';

export const row: ViewStyle = {flexDirection: 'row', alignItems: 'center'};
const APress = Animated.createAnimatedComponent(Pressable);
export function Tap({children, onPress, style, disabled, ...rest}: {children: React.ReactNode; onPress?: () => void; style?: ViewStyle | ViewStyle[]; disabled?: boolean; [k: string]: any}) {
  const s = useRef(new Animated.Value(1)).current;
  const to = (v: number) => Animated.timing(s, {toValue: v, duration: 90, useNativeDriver: false}).start();
  return (
    <APress onPress={disabled ? undefined : onPress} onPressIn={() => to(0.97)} onPressOut={() => to(1)} {...rest} style={[style as any, {transform: [{scale: s}]}]}>
      {children}
    </APress>
  );
}
export const T = ({children, style, ...r}: {children?: React.ReactNode; style?: TextStyle | TextStyle[]; [k: string]: any}) => {
  const flat: any = StyleSheet.flatten(style as any) ?? {};
  const light = typeof flat.color === 'string' && (flat.color === '#fff' || flat.color.startsWith('rgba(255,255,255'));
  return <Text {...r} style={[{fontFamily: F.reg, color: C.ink, fontSize: 14}, light ? {textShadowColor: 'rgba(14,24,60,0.4)', textShadowOffset: {width: 0, height: 1}, textShadowRadius: 3} : null, style as any]}>{children}</Text>;
};
export const Ic = ({n, c = 'k', s = 22, style}: {n: string; c?: 'k' | 'w' | 'b' | 'g'; s?: number; style?: any}) => <Image source={IMG[`i_${n}_${c}` as ImgName]} style={[{width: s, height: s}, style]} resizeMode="contain" />;
export const Bg = () => <Image source={IMG.bg} resizeMode="stretch" style={{position: 'absolute', left: 0, top: 0, right: 0, bottom: 0, width: '100%', height: '100%'}} />;
export const Btn = ({label, onPress, style, disabled, icon, ghost}: {label: string; onPress?: () => void; style?: ViewStyle; disabled?: boolean; icon?: string; ghost?: boolean}) => (
  <Tap onPress={onPress} disabled={disabled} accessibilityRole="button" accessibilityLabel={label} style={{height: 54, borderRadius: 27, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', opacity: disabled ? 0.5 : 1, backgroundColor: ghost ? 'rgba(255,255,255,0.7)' : 'transparent', ...(style as object)}}>
    {!ghost ? <Image source={IMG.btn} resizeMode="stretch" style={{position: 'absolute', left: 0, top: 0, width: '100%', height: '100%'}} /> : null}
    <View style={row}>
      {icon ? <Ic n={icon} c={ghost ? 'k' : 'w'} s={20} style={{marginRight: 8}} /> : null}
      <T style={{fontFamily: F.semi, fontSize: 16, color: ghost ? C.ink : '#fff'}}>{label}</T>
    </View>
  </Tap>
);
export const Sim = ({text}: {text?: string}) => (
  <View style={{backgroundColor: '#FFF6D6', borderRadius: 10, paddingVertical: 6, paddingHorizontal: 12}} accessibilityRole="alert">
    <T style={{fontSize: 11, color: '#5A4300', fontFamily: F.med}}>{text ?? 'Local simulation: no real bank, card or money. All figures, including % changes, are fixed sample data.'}</T>
  </View>
);
export const Avatar = ({t, size = 44, bg = C.blueSoft, fg = C.blue}: {t: string; size?: number; bg?: string; fg?: string}) => (
  <View style={{width: size, height: size, borderRadius: size / 2, backgroundColor: bg, alignItems: 'center', justifyContent: 'center'}}>
    <T style={{fontFamily: F.semi, fontSize: size * 0.34, color: fg}}>{t}</T>
  </View>
);
export const Circle = ({children, size = 40, bg = '#fff', onPress, label}: {children: React.ReactNode; size?: number; bg?: string; onPress?: () => void; label?: string}) => (
  <Tap onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={{width: size, height: size, borderRadius: size / 2, backgroundColor: bg, alignItems: 'center', justifyContent: 'center'}}>{children}</Tap>
);

// Charts drawn from plain Views so they render the same on Android and web.
export function LineChart({data, w, h, color = C.blue, markers = true}: {data: number[]; w: number; h: number; color?: string; markers?: boolean}) {
  const mn = Math.min(...data), mx = Math.max(...data), rng = mx - mn || 1; const step = w / (data.length - 1);
  const pts = data.map((v, i) => ({x: i * step, y: h - 8 - ((v - mn) / rng) * (h - 20)}));
  const cols: React.ReactNode[] = []; const cw = 3;
  for (let x = 0; x < w; x += cw) { const i = Math.min(data.length - 2, Math.floor(x / step)); const t = (x - pts[i].x) / step; const y = pts[i].y + (pts[i + 1].y - pts[i].y) * t; cols.push(<View key={x} style={{position: 'absolute', left: x, top: y, width: cw, height: h - y, backgroundColor: color, opacity: 0.1}} />); }
  const segs = pts.slice(1).map((p, i) => { const a = pts[i]; const len = Math.hypot(p.x - a.x, p.y - a.y); const ang = Math.atan2(p.y - a.y, p.x - a.x);
    return <View key={`s${i}`} style={{position: 'absolute', left: (a.x + p.x) / 2 - len / 2, top: (a.y + p.y) / 2 - 1.25, width: len + 0.5, height: 2.5, borderRadius: 1.25, backgroundColor: color, transform: [{rotate: `${ang}rad`}]}} />; });
  const hi = data.indexOf(mx), lo = data.indexOf(mn);
  return (
    <View style={{width: w, height: h}}>
      {[0, 1, 2, 3].map(i => <View key={`g${i}`} style={{position: 'absolute', left: 0, right: 0, top: 8 + i * ((h - 20) / 3), height: 1, backgroundColor: C.line}} />)}
      {cols}{segs}
      {markers ? <><View style={{position: 'absolute', left: pts[hi].x - 5, top: pts[hi].y - 5, width: 10, height: 10, borderRadius: 5, backgroundColor: C.green, borderWidth: 2, borderColor: '#fff'}} /><View style={{position: 'absolute', left: pts[lo].x - 5, top: pts[lo].y - 5, width: 10, height: 10, borderRadius: 5, backgroundColor: C.red, borderWidth: 2, borderColor: '#fff'}} /></> : null}
    </View>
  );
}
export function Candles({data, w, h}: {data: {o: number; c: number; h: number; l: number}[]; w: number; h: number}) {
  const mn = Math.min(...data.map(d => d.l)), mx = Math.max(...data.map(d => d.h)), rng = mx - mn || 1; const step = w / data.length; const Y = (v: number) => h - 4 - ((v - mn) / rng) * (h - 8);
  return (
    <View style={{width: w, height: h}}>
      {[0, 1, 2, 3].map(i => <View key={i} style={{position: 'absolute', left: 0, right: 0, top: 4 + i * ((h - 8) / 3), height: 1, backgroundColor: C.line}} />)}
      {data.map((d, i) => { const up = d.c >= d.o; const col = up ? '#2F6FE4' : C.red; const x = i * step + step / 2;
        return (<View key={i}><View style={{position: 'absolute', left: x - 0.75, top: Y(d.h), width: 1.5, height: Math.max(2, Y(d.l) - Y(d.h)), backgroundColor: col}} /><View style={{position: 'absolute', left: x - 2.5, top: Y(Math.max(d.o, d.c)), width: 5, height: Math.max(2, Math.abs(Y(d.o) - Y(d.c))), backgroundColor: col, borderRadius: 1}} /></View>); })}
    </View>
  );
}
export function Bars({data, h, color = C.blue, hi}: {data: number[]; h: number; color?: string; hi?: number}) {
  const mx = Math.max(...data, 1);
  return (
    <View style={{flexDirection: 'row', alignItems: 'flex-end', height: h, gap: 5}}>
      {data.map((v, i) => <View key={i} style={{flex: 1, height: Math.max(3, (v / mx) * h), borderRadius: 3, backgroundColor: i === hi ? color : '#CFE0FF'}} />)}
    </View>
  );
}

// Stable translucent backing so white text on the gradient keeps 4.5:1 wherever it scrolls.
export const Panel = ({children, style}: {children: React.ReactNode; style?: ViewStyle}) => (
  <View style={{backgroundColor: 'rgba(12,24,78,0.7)', borderRadius: 22, paddingHorizontal: 14, paddingVertical: 8, ...(style as object)}}>{children}</View>
);
export const Chip = ({children, style}: {children: React.ReactNode; style?: ViewStyle}) => (
  <View style={{backgroundColor: 'rgba(12,24,78,0.7)', borderRadius: 8, paddingHorizontal: 6, paddingVertical: 1, ...(style as object)}}>{children}</View>
);

// Original geometric "V" mark drawn with two rounded bars (not the reference's logo).
export function Logo({size = 28, bg = '#1F4FD8', fg = '#fff'}: {size?: number; bg?: string; fg?: string}) {
  const bar = {position: 'absolute' as const, width: size * 0.17, height: size * 0.62, borderRadius: size * 0.09, backgroundColor: fg, top: size * 0.2};
  return (
    <View accessibilityLabel="VELORA logo" style={{width: size, height: size, borderRadius: size * 0.28, backgroundColor: bg, overflow: 'hidden'}}>
      <View style={{...bar, left: size * 0.3, transform: [{rotate: '-22deg'}]}} />
      <View style={{...bar, right: size * 0.3, opacity: 0.8, transform: [{rotate: '22deg'}]}} />
    </View>
  );
}
