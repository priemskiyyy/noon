import { check } from "noon-everywhere-tests";
import { useEffect, useState } from "react";
import {
  Button,
  Platform,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from "react-native";

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "white" },
  content: { padding: 16, paddingTop: 72, gap: 6 },
  line: { fontSize: 13, color: "black" },
  wrong: { fontSize: 13, color: "#b00020", fontWeight: "bold" },
});

const run = () => {
  const start = Date.now();
  const lines = check(start);
  const seconds = ((Date.now() - start) / 1000).toFixed(1);

  return [
    `    ${Platform.OS} ${Platform.Version}, counted in ${seconds} s`,
    ...lines,
  ];
};

const getStyle = (line: string) => {
  if (line.startsWith("NO")) {
    return styles.wrong;
  }

  return styles.line;
};

const COUNTING = ["Counting. A slow phone needs a while."];

/** What `tests/everywhere` says about this phone. The button sends it to whoever has to know. */
export const Screen: React.FunctionComponent = () => {
  const [lines, setLines] = useState(COUNTING);
  const [round, setRound] = useState(1);

  useEffect(() => {
    // After the first picture, because the phone answers nobody while it counts.
    const timer = setTimeout(() => {
      const counted = run();

      setLines(counted);
      // For who reads the log of the phone from a computer.
      console.info(counted.join("\n"));
    }, 100);

    return () => clearTimeout(timer);
  }, [round]);

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        {lines.map((line) => (
          <Text key={line} selectable style={getStyle(line)}>
            {line}
          </Text>
        ))}
        <Button
          title="Share the lines"
          onPress={() => {
            Share.share({ message: lines.join("\n") }).catch(
              (error: unknown) => {
                setLines([...lines, `    Nobody got them: ${String(error)}`]);
              },
            );
          }}
        />
        <Button
          title="Count again"
          onPress={() => {
            setLines(COUNTING);
            setRound(round + 1);
          }}
        />
      </ScrollView>
    </View>
  );
};
