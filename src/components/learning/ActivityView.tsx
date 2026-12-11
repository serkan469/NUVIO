/**
 * Öğrenme akışındaki tek bir etkinlik. Her etkileşim türü kendi bileşeninde çizilir;
 * kullanıcı etkinliği bitirince "Devam" ile onComplete(sonuç) çağrılır.
 * Sürükle-bırak yerine dokun-seç kullanılır: ekran okuyucu ve tek elle kullanımda daha erişilebilir.
 */
import * as Speech from 'expo-speech';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { Body, Caption, Heading } from '@/components/Typography';
import { gradeActivity, keywordCoverage } from '@/services/learning';
import { seededShuffle } from '@/services/text';
import { useAppTheme } from '@/theme/ThemeProvider';
import { radius } from '@/theme/tokens';
import type { Activity, ActivityOutcome } from '@/types/learning';

type Props<T extends Activity['type']> = { activity: Extract<Activity, { type: T }>; onComplete: (o: ActivityOutcome) => void };

function seedOf(id: string): number {
  let h = 2166136261;
  for (const ch of id) h = Math.imul(h ^ (ch.codePointAt(0) ?? 0), 16777619);
  return h >>> 0;
}

/** Doğru / yanlış / bilgi geri bildirim kutusu */
function Feedback({ tone, title, children }: { tone: 'good' | 'bad' | 'info'; title: string; children?: React.ReactNode }) {
  const { colors } = useAppTheme();
  const color = tone === 'good' ? colors.success : tone === 'bad' ? colors.danger : colors.primary;
  return (
    <View accessibilityLiveRegion="polite" style={[styles.feedback, { borderColor: color, backgroundColor: colors.card }]}>
      <View style={styles.row}>
        <Icon name={tone === 'good' ? 'checkmark-circle' : tone === 'bad' ? 'close-circle' : 'information-circle'} size={18} color={color} />
        <Caption color={color} style={styles.bold}>{title}</Caption>
      </View>
      {children}
    </View>
  );
}

function Next({ onPress, title = 'Devam' }: { onPress: () => void; title?: string }) {
  return <Button title={title} icon="arrow-forward" onPress={onPress} />;
}

/** Seçenek düğmesi: cevaptan sonra doğru yeşil, seçilen yanlış kırmızı */
function Option({ text, state, onPress }: { text: string; state: 'idle' | 'right' | 'wrong' | 'dim'; onPress?: () => void }) {
  const { colors } = useAppTheme();
  const border = state === 'right' ? colors.success : state === 'wrong' ? colors.danger : colors.border;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !onPress, selected: state === 'right' || state === 'wrong' }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.option,
        { borderColor: border, backgroundColor: colors.card, opacity: state === 'dim' ? 0.6 : pressed ? 0.85 : 1 },
      ]}
    >
      <Text style={[styles.optionText, { color: colors.text }]}>{text}</Text>
      {state === 'right' ? <Icon name="checkmark-circle" size={18} color={colors.success} /> : null}
      {state === 'wrong' ? <Icon name="close-circle" size={18} color={colors.danger} /> : null}
    </Pressable>
  );
}

function ChoiceBlock({
  options,
  answerIndex,
  onAnswer,
}: {
  options: string[];
  answerIndex: number;
  onAnswer: (index: number) => void;
}) {
  const [picked, setPicked] = useState<number | null>(null);
  return (
    <View style={styles.gap}>
      {options.map((o, i) => (
        <Option
          key={i}
          text={o}
          state={picked === null ? 'idle' : i === answerIndex ? 'right' : i === picked ? 'wrong' : 'dim'}
          onPress={
            picked === null
              ? () => {
                  setPicked(i);
                  onAnswer(i);
                }
              : undefined
          }
        />
      ))}
    </View>
  );
}

function ChoiceActivity({ activity, onComplete }: Props<'choice'>) {
  const [outcome, setOutcome] = useState<ActivityOutcome | null>(null);
  return (
    <View style={styles.gap}>
      <Heading>{activity.prompt}</Heading>
      <ChoiceBlock options={activity.options} answerIndex={activity.answerIndex} onAnswer={(i) => setOutcome(gradeActivity(activity, i))} />
      {outcome ? (
        <>
          <Feedback tone={outcome === 'correct' ? 'good' : 'bad'} title={outcome === 'correct' ? 'Doğru' : 'Yanlış'}>
            <Body>{activity.explain}</Body>
          </Feedback>
          <Next onPress={() => onComplete(outcome)} />
        </>
      ) : null}
    </View>
  );
}

function PredictActivity({ activity, onComplete }: Props<'predict'>) {
  const [outcome, setOutcome] = useState<ActivityOutcome | null>(null);
  return (
    <View style={styles.gap}>
      <Caption>Bilmiyor olabilirsin; önce tahmin et, sonra doğrusunu gör.</Caption>
      <Heading>{activity.question}</Heading>
      <ChoiceBlock options={activity.options} answerIndex={activity.answerIndex} onAnswer={(i) => setOutcome(gradeActivity(activity, i))} />
      {outcome ? (
        <>
          <Feedback tone={outcome === 'correct' ? 'good' : 'info'} title={outcome === 'correct' ? 'Tahminin doğru' : 'Doğrusu şu'}>
            <Body>{activity.reveal}</Body>
          </Feedback>
          <Next onPress={() => onComplete(outcome)} />
        </>
      ) : null}
    </View>
  );
}

function FillActivity({ activity, onComplete }: Props<'fill'>) {
  const [picked, setPicked] = useState<string | null>(null);
  const [before, after] = activity.sentence.split('___');
  const { colors } = useAppTheme();
  const outcome = picked === null ? null : gradeActivity(activity, picked);
  return (
    <View style={styles.gap}>
      <Caption>Boşluğa uyan seçeneği seç.</Caption>
      <Text style={[styles.sentence, { color: colors.text }]}>
        {before}
        <Text style={{ color: picked ? (outcome === 'correct' ? colors.success : colors.danger) : colors.primary, fontWeight: '800' }}>
          {picked ?? ' ____ '}
        </Text>
        {after}
      </Text>
      <View style={styles.wrap}>
        {activity.options.map((o) => (
          <Option
            key={o}
            text={o}
            state={picked === null ? 'idle' : o === activity.answer ? 'right' : o === picked ? 'wrong' : 'dim'}
            onPress={picked === null ? () => setPicked(o) : undefined}
          />
        ))}
      </View>
      {outcome ? (
        <>
          <Feedback tone={outcome === 'correct' ? 'good' : 'bad'} title={outcome === 'correct' ? 'Doğru' : `Doğrusu: ${activity.answer}`}>
            <Body>{activity.explain}</Body>
          </Feedback>
          <Next onPress={() => onComplete(outcome)} />
        </>
      ) : null}
    </View>
  );
}

function RecallActivity({ activity, onComplete }: Props<'recall'>) {
  const [shown, setShown] = useState(false);
  const { colors } = useAppTheme();
  return (
    <View style={styles.gap}>
      <Heading>{activity.prompt}</Heading>
      <Caption>Cevabı önce aklından söyle ya da bir yere yaz; sonra aç ve kendini dürüstçe değerlendir.</Caption>
      {shown ? (
        <>
          <View style={[styles.reveal, { backgroundColor: colors.primarySoft }]}>
            <Body style={{ color: colors.text, fontWeight: '700' }}>{activity.answer}</Body>
            {activity.explain ? <Caption>{activity.explain}</Caption> : null}
          </View>
          <View style={styles.row2}>
            <Button title="Bilemedim" variant="secondary" onPress={() => onComplete(gradeActivity(activity, false))} />
            <Button title="Bildim" variant="success" onPress={() => onComplete(gradeActivity(activity, true))} />
          </View>
        </>
      ) : (
        <Button title="Cevabı göster" icon="eye-outline" variant="secondary" onPress={() => setShown(true)} />
      )}
    </View>
  );
}

function MemoryActivity({ activity, onComplete }: Props<'memory'>) {
  const { colors } = useAppTheme();
  const [phase, setPhase] = useState<'ready' | 'show' | 'answer' | 'done'>('ready');
  const [left, setLeft] = useState(activity.seconds);
  const [text, setText] = useState('');
  useEffect(() => {
    if (phase !== 'show') return;
    const t = setTimeout(() => {
      if (left <= 1) setPhase('answer');
      setLeft((v) => v - 1);
    }, 1000);
    return () => clearTimeout(t);
  }, [phase, left]);
  const outcome = phase === 'done' ? gradeActivity(activity, text) : null;
  return (
    <View style={styles.gap}>
      <Heading>{activity.prompt}</Heading>
      {phase === 'ready' ? <Button title={`Başlat (${activity.seconds} sn)`} icon="play" onPress={() => setPhase('show')} /> : null}
      {phase === 'show' ? (
        <>
          <View style={styles.wrap} accessibilityLabel={`Akılda tut: ${activity.items.join(' ')}`}>
            {activity.items.map((it, i) => (
              <View key={i} style={[styles.tile, { backgroundColor: colors.primarySoft }]}>
                <Text style={[styles.tileText, { color: colors.primary }]}>{it}</Text>
              </View>
            ))}
          </View>
          <Caption>{`${left} sn`}</Caption>
        </>
      ) : null}
      {phase === 'answer' || phase === 'done' ? (
        <TextInput
          value={text}
          onChangeText={setText}
          editable={phase === 'answer'}
          autoCapitalize="characters"
          autoCorrect={false}
          placeholder="Hatırladığın sırayla yaz"
          placeholderTextColor={colors.text2}
          accessibilityLabel="Hatırladığın dizi"
          style={[styles.input, { borderColor: colors.border, color: colors.text, backgroundColor: colors.card }]}
        />
      ) : null}
      {phase === 'answer' ? <Button title="Kontrol et" onPress={() => setPhase('done')} disabled={!text.trim()} /> : null}
      {outcome ? (
        <>
          <Feedback tone={outcome === 'correct' ? 'good' : 'bad'} title={outcome === 'correct' ? 'Tamamı doğru' : `Doğrusu: ${activity.items.join(' ')}`}>
            {activity.hint ? <Body>{activity.hint}</Body> : null}
          </Feedback>
          <Next onPress={() => onComplete(outcome)} />
        </>
      ) : null}
    </View>
  );
}

function AnalogyActivity({ activity, onComplete }: Props<'analogy'>) {
  const { colors } = useAppTheme();
  return (
    <View style={styles.gap}>
      <Caption color={colors.primary} style={styles.bold}>{activity.concept}</Caption>
      <Body style={{ color: colors.text }}>{activity.analogy}</Body>
      <Feedback tone="info" title="Benzetmenin sınırı">
        <Body>{activity.limit}</Body>
      </Feedback>
      <Next onPress={() => onComplete('done')} title="Anladım" />
    </View>
  );
}

function StoryActivity({ activity, onComplete }: Props<'story'>) {
  const { colors } = useAppTheme();
  return (
    <View style={styles.gap}>
      <Heading>{activity.title}</Heading>
      <Body selectable style={{ color: colors.text, lineHeight: 24 }}>{activity.text}</Body>
      <Next onPress={() => onComplete('done')} />
    </View>
  );
}

function OrderActivity({ activity, onComplete }: Props<'order'>) {
  const { colors } = useAppTheme();
  const shuffled = useMemo(() => {
    let s = seededShuffle(activity.items, seedOf(activity.id));
    if (s.every((x, i) => x === activity.items[i])) s = [...s.slice(1), s[0]];
    return s;
  }, [activity.id, activity.items]);
  const [seq, setSeq] = useState<string[]>([]);
  const done = seq.length === activity.items.length;
  const outcome = done ? gradeActivity(activity, seq) : null;
  return (
    <View style={styles.gap}>
      <Heading>{activity.prompt}</Heading>
      <Caption>Doğru sıraya göre öğelere tek tek dokun.</Caption>
      <View style={styles.gap}>
        {seq.map((s, i) => (
          <View key={s} style={[styles.option, { borderColor: done ? (s === activity.items[i] ? colors.success : colors.danger) : colors.primary, backgroundColor: colors.card }]}>
            <Text style={[styles.optionText, { color: colors.text }]}>{`${i + 1}. ${s}`}</Text>
          </View>
        ))}
      </View>
      {!done ? (
        <View style={styles.wrap}>
          {shuffled.filter((s) => !seq.includes(s)).map((s) => (
            <Option key={s} text={s} state="idle" onPress={() => setSeq((q) => [...q, s])} />
          ))}
        </View>
      ) : null}
      {seq.length && !done ? <Button title="Geri al" variant="ghost" icon="arrow-undo" onPress={() => setSeq((q) => q.slice(0, -1))} /> : null}
      {outcome ? (
        <>
          <Feedback tone={outcome === 'correct' ? 'good' : 'bad'} title={outcome === 'correct' ? 'Sıralama doğru' : 'Doğru sıra'}>
            {outcome !== 'correct' ? <Body>{activity.items.map((s, i) => `${i + 1}. ${s}`).join('\n')}</Body> : null}
            {activity.explain ? <Body>{activity.explain}</Body> : null}
          </Feedback>
          <Next onPress={() => onComplete(outcome)} />
        </>
      ) : null}
    </View>
  );
}

function FeynmanActivity({ activity, onComplete }: Props<'feynman'>) {
  const { colors } = useAppTheme();
  const [text, setText] = useState('');
  const [checked, setChecked] = useState(false);
  const cov = keywordCoverage(text, activity.keywords);
  return (
    <View style={styles.gap}>
      <Heading>{activity.prompt}</Heading>
      <Caption>{`İpucu: ${activity.hint}`}</Caption>
      <TextInput
        value={text}
        onChangeText={setText}
        multiline
        editable={!checked}
        placeholder="Kendi cümlelerinle yaz…"
        placeholderTextColor={colors.text2}
        accessibilityLabel="Kendi açıklaman"
        style={[styles.input, styles.multiline, { borderColor: colors.border, color: colors.text, backgroundColor: colors.card }]}
      />
      <Caption>Yazdıkların kaydedilmez ve hiçbir yere gönderilmez.</Caption>
      {!checked ? <Button title="Karşılaştır" onPress={() => setChecked(true)} disabled={text.trim().length < 15} /> : null}
      {checked ? (
        <>
          <Feedback tone="info" title={`Anahtar kavramlar: ${cov.found.length}/${activity.keywords.length}`}>
            <View style={styles.wrap}>
              {activity.keywords.map((k) => (
                <View key={k} style={[styles.pill, { borderColor: cov.found.includes(k) ? colors.success : colors.border }]}>
                  <Caption color={cov.found.includes(k) ? colors.success : colors.text2}>{`${cov.found.includes(k) ? '✓' : '○'} ${k}`}</Caption>
                </View>
              ))}
            </View>
            <Caption>Bu yalnızca bir ipucudur; açıklamanın doğru olup olmadığını değerlendirmez. Aşağıdaki sade açıklamayla kendininkini karşılaştır.</Caption>
          </Feedback>
          <View style={[styles.reveal, { backgroundColor: colors.primarySoft }]}>
            <Caption color={colors.primary} style={styles.bold}>Daha sade bir açıklama</Caption>
            <Body style={{ color: colors.text }}>{activity.simpler}</Body>
          </View>
          <Next onPress={() => onComplete('done')} />
        </>
      ) : null}
    </View>
  );
}

function AttentionActivity({ activity, onComplete }: Props<'attention'>) {
  const { colors } = useAppTheme();
  const grid = useMemo(() => {
    const cells: string[] = Array.from({ length: activity.size }, (_, i) =>
      i < activity.count ? activity.target : activity.distractors[i % activity.distractors.length],
    );
    return seededShuffle(cells, seedOf(activity.id));
  }, [activity]);
  const [phase, setPhase] = useState<'ready' | 'run' | 'answer' | 'done'>('ready');
  const [left, setLeft] = useState(activity.seconds);
  const [guess, setGuess] = useState(0);
  useEffect(() => {
    if (phase !== 'run') return;
    const t = setTimeout(() => {
      if (left <= 1) setPhase('answer');
      setLeft((v) => v - 1);
    }, 1000);
    return () => clearTimeout(t);
  }, [phase, left]);
  const outcome = phase === 'done' ? gradeActivity(activity, guess) : null;
  return (
    <View style={styles.gap}>
      <Heading>{activity.prompt}</Heading>
      <Caption>{`Hedef: ${activity.target}`}</Caption>
      {phase === 'ready' ? <Button title={`Başlat (${activity.seconds} sn)`} icon="play" onPress={() => setPhase('run')} /> : null}
      {phase === 'run' ? (
        <>
          <View style={styles.grid}>
            {grid.map((c, i) => (
              <Text key={i} style={[styles.cell, { color: colors.text }]}>{c}</Text>
            ))}
          </View>
          <View style={styles.row2}>
            <Caption>{`${left} sn`}</Caption>
            <Button title="Saydım" variant="secondary" onPress={() => setPhase('answer')} />
          </View>
        </>
      ) : null}
      {phase === 'answer' || phase === 'done' ? (
        <View style={styles.stepper}>
          <Button title="−" variant="secondary" onPress={() => setGuess((g) => Math.max(0, g - 1))} disabled={phase === 'done'} />
          <Text accessibilityLabel={`Tahminin ${guess}`} style={[styles.count, { color: colors.text }]}>{guess}</Text>
          <Button title="+" variant="secondary" onPress={() => setGuess((g) => g + 1)} disabled={phase === 'done'} />
        </View>
      ) : null}
      {phase === 'answer' ? <Button title="Kontrol et" onPress={() => setPhase('done')} /> : null}
      {outcome ? (
        <>
          <Feedback tone={outcome === 'correct' ? 'good' : 'bad'} title={outcome === 'correct' ? 'Doğru saydın' : `Doğrusu: ${activity.count}`}>
            <Caption>Bu kısa egzersiz dersteki fikri deneyimlemek içindir; genel dikkat kapasitesini ölçmez.</Caption>
          </Feedback>
          <Next onPress={() => onComplete(outcome)} />
        </>
      ) : null}
    </View>
  );
}

function ScenarioActivity({ activity, onComplete }: Props<'scenario'>) {
  const { colors } = useAppTheme();
  const [picked, setPicked] = useState<number | null>(null);
  const noBest = activity.options.every((o) => o.best === null);
  return (
    <View style={styles.gap}>
      <View style={[styles.reveal, { backgroundColor: colors.surface2 }]}>
        <Body style={{ color: colors.text }}>{activity.situation}</Body>
      </View>
      {activity.options.map((o, i) => (
        <View key={i} style={styles.gap}>
          <Option
            text={o.text}
            state={picked === null ? 'idle' : noBest ? (i === picked ? 'right' : 'dim') : o.best ? 'right' : i === picked ? 'wrong' : 'dim'}
            onPress={picked === null ? () => setPicked(i) : undefined}
          />
          {picked !== null && (i === picked || o.best) ? <Caption style={styles.indent}>{o.feedback}</Caption> : null}
        </View>
      ))}
      {picked !== null ? (
        <>
          {activity.note ? (
            <Feedback tone="info" title="Not">
              <Body>{activity.note}</Body>
            </Feedback>
          ) : null}
          <Next onPress={() => onComplete(gradeActivity(activity, picked))} />
        </>
      ) : null}
    </View>
  );
}

function CompareActivity({ activity, onComplete }: Props<'compare'>) {
  const { colors } = useAppTheme();
  return (
    <View style={styles.gap}>
      <View style={styles.row2}>
        <View style={[styles.colHead, { backgroundColor: colors.primaryFill }]}>
          <Text style={styles.colHeadText}>{activity.left}</Text>
        </View>
        <View style={[styles.colHead, { backgroundColor: colors.secondary }]}>
          <Text style={styles.colHeadText}>{activity.right}</Text>
        </View>
      </View>
      {activity.rows.map(([label, a, b]) => (
        <View key={label} style={[styles.compareRow, { borderColor: colors.border }]}>
          <Caption style={styles.bold}>{label}</Caption>
          <View style={styles.row2}>
            <View style={styles.flex1}>
              <Body style={{ color: colors.text }}>{a}</Body>
            </View>
            <View style={styles.flex1}>
              <Body style={{ color: colors.text }}>{b}</Body>
            </View>
          </View>
        </View>
      ))}
      {activity.note ? <Caption>{activity.note}</Caption> : null}
      <Next onPress={() => onComplete('done')} />
    </View>
  );
}

function MatchActivity({ activity, onComplete }: Props<'match'>) {
  const { colors } = useAppTheme();
  const rights = useMemo(() => seededShuffle([...new Set(activity.pairs.map((p) => p[1]))], seedOf(activity.id)), [activity]);
  const [selected, setSelected] = useState<number | null>(null);
  const [matched, setMatched] = useState<Set<number>>(new Set());
  const [wrongFlash, setWrongFlash] = useState<string | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const done = matched.size === activity.pairs.length;
  const pick = (right: string) => {
    if (selected === null) return;
    if (activity.pairs[selected][1] === right) {
      setMatched((m) => new Set(m).add(selected));
      setSelected(null);
    } else {
      setMistakes((m) => m + 1);
      setWrongFlash(right);
      setTimeout(() => setWrongFlash(null), 600);
    }
  };
  return (
    <View style={styles.gap}>
      <Heading>{activity.prompt}</Heading>
      <Caption>Önce soldan bir öğe, sonra sağdan eşini seç.</Caption>
      <View style={styles.row2}>
        <View style={[styles.flex1, styles.gap]}>
          {activity.pairs.map(([left], i) => (
            <Pressable
              key={i}
              accessibilityRole="button"
              accessibilityState={{ selected: selected === i, disabled: matched.has(i) }}
              onPress={matched.has(i) ? undefined : () => setSelected(i)}
              style={[
                styles.matchCell,
                {
                  borderColor: matched.has(i) ? colors.success : selected === i ? colors.primary : colors.border,
                  backgroundColor: selected === i ? colors.primarySoft : colors.card,
                  opacity: matched.has(i) ? 0.6 : 1,
                },
              ]}
            >
              <Text style={[styles.matchText, { color: colors.text }]}>{left}</Text>
            </Pressable>
          ))}
        </View>
        <View style={[styles.flex1, styles.gap]}>
          {rights.map((r) => {
            const used = activity.pairs.every((p, i) => p[1] !== r || matched.has(i));
            return (
              <Pressable
                key={r}
                accessibilityRole="button"
                accessibilityState={{ disabled: used || selected === null }}
                onPress={used ? undefined : () => pick(r)}
                style={[
                  styles.matchCell,
                  { borderColor: used ? colors.success : wrongFlash === r ? colors.danger : colors.border, backgroundColor: colors.card, opacity: used ? 0.6 : 1 },
                ]}
              >
                <Text style={[styles.matchText, { color: colors.text }]}>{r}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>
      {done ? (
        <>
          <Feedback tone={mistakes === 0 ? 'good' : 'info'} title={mistakes === 0 ? 'Hepsi ilk denemede doğru' : `${mistakes} yanlış denemeyle tamamlandı`} />
          <Next onPress={() => onComplete(gradeActivity(activity, mistakes === 0))} />
        </>
      ) : null}
    </View>
  );
}

function MindmapActivity({ activity, onComplete }: Props<'mindmap'>) {
  const { colors } = useAppTheme();
  return (
    <View style={styles.gap}>
      <View style={[styles.center, { backgroundColor: colors.primaryFill }]}>
        <Text style={styles.centerText}>{activity.center}</Text>
      </View>
      {activity.branches.map(([label, items]) => (
        <View key={label} style={[styles.branch, { borderLeftColor: colors.secondary }]}>
          <Caption color={colors.primary} style={styles.bold}>{label}</Caption>
          <View style={styles.wrap}>
            {items.map((it) => (
              <View key={it} style={[styles.pill, { borderColor: colors.border, backgroundColor: colors.card }]}>
                <Caption color={colors.text}>{it}</Caption>
              </View>
            ))}
          </View>
        </View>
      ))}
      {activity.note ? <Caption>{activity.note}</Caption> : null}
      <Next onPress={() => onComplete('done')} />
    </View>
  );
}

function TimelineActivity({ activity, onComplete }: Props<'timeline'>) {
  const { colors } = useAppTheme();
  return (
    <View style={styles.gap}>
      <Heading>{activity.title}</Heading>
      {activity.events.map(([when, what], i) => (
        <View key={i} style={styles.tlRow}>
          <View style={styles.tlRail}>
            <View style={[styles.tlDot, { backgroundColor: colors.primaryFill }]} />
            {i < activity.events.length - 1 ? <View style={[styles.tlLine, { backgroundColor: colors.accentSoft }]} /> : null}
          </View>
          <View style={[styles.flex1, styles.tlBody]}>
            <Caption color={colors.primary} style={styles.bold}>{when}</Caption>
            <Body style={{ color: colors.text }}>{what}</Body>
          </View>
        </View>
      ))}
      <Next onPress={() => onComplete('done')} />
    </View>
  );
}

function ListenActivity({ activity, onComplete }: Props<'listen'>) {
  const { colors } = useAppTheme();
  const [showText, setShowText] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => () => void Speech.stop(), []);
  const play = (rate: number) => {
    setError(null);
    Speech.stop();
    setSpeaking(true);
    Speech.speak(activity.text, {
      language: activity.lang,
      rate,
      onDone: () => setSpeaking(false),
      onStopped: () => setSpeaking(false),
      onError: () => {
        setSpeaking(false);
        setError('Cihazda bu dil için ses bulunamadı. Metni göstererek devam edebilirsin.');
      },
    });
  };
  return (
    <View style={styles.gap}>
      <Caption>Önce metne bakmadan dinle; sonra metni açıp kontrol et. Ses, cihazının kendi konuşma motoruyla çevrimdışı üretilir.</Caption>
      <View style={styles.row2}>
        <Button title={speaking ? 'Çalıyor…' : 'Dinle'} icon="volume-high-outline" onPress={() => play(0.95)} />
        <Button title="Yavaş" variant="secondary" icon="hourglass-outline" onPress={() => play(0.6)} />
      </View>
      {error ? <Caption color={colors.warning}>{error}</Caption> : null}
      {showText ? (
        <View style={[styles.reveal, { backgroundColor: colors.primarySoft }]}>
          <Body style={{ color: colors.text, fontWeight: '700' }}>{activity.text}</Body>
          <Caption>{activity.translation}</Caption>
        </View>
      ) : (
        <Button title="Metni göster" variant="ghost" icon="eye-outline" onPress={() => setShowText(true)} />
      )}
      <Next onPress={() => onComplete('done')} />
    </View>
  );
}

function DialogActivity({ activity, onComplete }: Props<'dialog'>) {
  const { colors } = useAppTheme();
  const [outcome, setOutcome] = useState<ActivityOutcome | null>(null);
  const [picked, setPicked] = useState<number | null>(null);
  return (
    <View style={styles.gap}>
      <Heading>{activity.title}</Heading>
      {activity.lines.map(([who, line], i) => {
        const mine = who === 'Sen';
        const text = line === '___' ? (picked !== null ? activity.options[picked] : '…') : line;
        return (
          <View key={i} style={[styles.bubble, mine ? styles.bubbleMine : null, { backgroundColor: mine ? colors.primarySoft : colors.surface2 }]}>
            <Caption style={styles.bold}>{who}</Caption>
            <Body style={{ color: colors.text }}>{text}</Body>
          </View>
        );
      })}
      <Caption>Boş bırakılan repliği seç.</Caption>
      <ChoiceBlock
        options={activity.options}
        answerIndex={activity.answerIndex}
        onAnswer={(i) => {
          setPicked(i);
          setOutcome(gradeActivity(activity, i));
        }}
      />
      {outcome ? (
        <>
          <Feedback tone={outcome === 'correct' ? 'good' : 'bad'} title={outcome === 'correct' ? 'Doğru' : 'Daha uygun bir seçenek var'}>
            <Body>{activity.explain}</Body>
          </Feedback>
          <Next onPress={() => onComplete(outcome)} />
        </>
      ) : null}
    </View>
  );
}

function SocraticActivity({ activity, onComplete }: Props<'socratic'>) {
  const { colors } = useAppTheme();
  const [step, setStep] = useState(0);
  const last = step >= activity.questions.length - 1;
  return (
    <View style={styles.gap}>
      <Caption>Her soruda bir süre düşün. Tek doğru cevap aranmıyor; amaç gerekçeni görmek.</Caption>
      {activity.questions.slice(0, step + 1).map((q, i) => (
        <View key={i} style={[styles.reveal, { backgroundColor: i === step ? colors.primarySoft : colors.surface2 }]}>
          <Caption color={colors.primary} style={styles.bold}>{`Soru ${i + 1}`}</Caption>
          <Body style={{ color: colors.text }}>{q}</Body>
        </View>
      ))}
      {last ? <Next onPress={() => onComplete('done')} /> : <Button title="Düşündüm, sonraki soru" variant="secondary" onPress={() => setStep((s) => s + 1)} />}
    </View>
  );
}

export function ActivityView({ activity, onComplete }: { activity: Activity; onComplete: (o: ActivityOutcome) => void }) {
  switch (activity.type) {
    case 'choice':
      return <ChoiceActivity activity={activity} onComplete={onComplete} />;
    case 'predict':
      return <PredictActivity activity={activity} onComplete={onComplete} />;
    case 'fill':
      return <FillActivity activity={activity} onComplete={onComplete} />;
    case 'recall':
      return <RecallActivity activity={activity} onComplete={onComplete} />;
    case 'memory':
      return <MemoryActivity activity={activity} onComplete={onComplete} />;
    case 'analogy':
      return <AnalogyActivity activity={activity} onComplete={onComplete} />;
    case 'story':
      return <StoryActivity activity={activity} onComplete={onComplete} />;
    case 'order':
      return <OrderActivity activity={activity} onComplete={onComplete} />;
    case 'feynman':
      return <FeynmanActivity activity={activity} onComplete={onComplete} />;
    case 'attention':
      return <AttentionActivity activity={activity} onComplete={onComplete} />;
    case 'scenario':
      return <ScenarioActivity activity={activity} onComplete={onComplete} />;
    case 'compare':
      return <CompareActivity activity={activity} onComplete={onComplete} />;
    case 'match':
      return <MatchActivity activity={activity} onComplete={onComplete} />;
    case 'mindmap':
      return <MindmapActivity activity={activity} onComplete={onComplete} />;
    case 'timeline':
      return <TimelineActivity activity={activity} onComplete={onComplete} />;
    case 'listen':
      return <ListenActivity activity={activity} onComplete={onComplete} />;
    case 'dialog':
      return <DialogActivity activity={activity} onComplete={onComplete} />;
    case 'socratic':
      return <SocraticActivity activity={activity} onComplete={onComplete} />;
  }
}

const styles = StyleSheet.create({
  gap: { gap: 10 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  row2: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  bold: { fontWeight: '700' },
  flex1: { flex: 1 },
  indent: { paddingHorizontal: 6 },
  feedback: { borderWidth: 1.5, borderRadius: radius.md, padding: 12, gap: 6 },
  option: { flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1.5, borderRadius: radius.md, paddingVertical: 12, paddingHorizontal: 14 },
  optionText: { flexShrink: 1, fontSize: 15, fontWeight: '600' },
  sentence: { fontSize: 18, lineHeight: 28, fontWeight: '600' },
  reveal: { borderRadius: radius.md, padding: 14, gap: 6 },
  input: { borderWidth: 1, borderRadius: radius.md, paddingHorizontal: 14, paddingVertical: 12, fontSize: 16 },
  multiline: { minHeight: 110, textAlignVertical: 'top' },
  pill: { borderWidth: 1, borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 5 },
  tile: { borderRadius: 12, width: 44, height: 52, alignItems: 'center', justifyContent: 'center' },
  tileText: { fontSize: 24, fontWeight: '800' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, justifyContent: 'center' },
  cell: { width: '15%', textAlign: 'center', fontSize: 26, paddingVertical: 4 },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 16, justifyContent: 'center' },
  count: { fontSize: 32, fontWeight: '800', minWidth: 48, textAlign: 'center' },
  colHead: { flex: 1, borderRadius: radius.md, padding: 10 },
  colHeadText: { color: '#FFFFFF', fontWeight: '800', fontSize: 14, textAlign: 'center' },
  compareRow: { borderBottomWidth: 1, paddingBottom: 8, gap: 4 },
  matchCell: { borderWidth: 1.5, borderRadius: radius.md, padding: 10, minHeight: 52, justifyContent: 'center' },
  matchText: { fontSize: 14, fontWeight: '600' },
  center: { alignSelf: 'center', borderRadius: radius.pill, paddingHorizontal: 20, paddingVertical: 12 },
  centerText: { color: '#FFFFFF', fontWeight: '800', fontSize: 17, textAlign: 'center' },
  branch: { borderLeftWidth: 3, paddingLeft: 12, gap: 6 },
  tlRow: { flexDirection: 'row', gap: 12 },
  tlRail: { width: 14, alignItems: 'center' },
  tlDot: { width: 14, height: 14, borderRadius: 7, marginTop: 4 },
  tlLine: { width: 2, flex: 1, marginTop: 2 },
  tlBody: { paddingBottom: 14, gap: 2 },
  bubble: { borderRadius: radius.md, padding: 10, maxWidth: '85%', alignSelf: 'flex-start', gap: 2 },
  bubbleMine: { alignSelf: 'flex-end' },
});
