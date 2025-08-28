import { useEffect, useRef, useState, useCallback, useMemo } from "react";
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  TouchableOpacity,
  SafeAreaView,
  Image,
} from "react-native";
import { Audio } from "expo-av";
import transcript from "./transcript.json";
import { flattenTranscript } from "./utils/phrases";
import icons from "./constants/icons";
import colors from "./constants/colors";
import { capitalize, formatTime } from "./utils/stringFormat";

/**
 * Main App component for audio player with transcript highlighting.
 */
type TranscriptPhrase = {
  speaker: string;
  words: string;
  duration: number;
  start: number;
};

export default function App() {
  // State for flattened transcript, current phrase index, audio position, and play state
  const [flatTranscript, setFlatTranscript] = useState<TranscriptPhrase[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [position, setPosition] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const soundRef = useRef<Audio.Sound | null>(null);
  const pause = transcript.pause || 0;

  // Memoized total duration of the audio
  const totalDuration = useMemo(
    () =>
      flatTranscript.length
        ? flatTranscript[flatTranscript.length - 1].start +
          flatTranscript[flatTranscript.length - 1].duration
        : 0,
    [flatTranscript]
  );

  // Load and flatten transcript on mount
  useEffect(() => {
    setFlatTranscript(flattenTranscript(transcript) as TranscriptPhrase[]);
  }, []);

  // Load audio and set up playback status listener
  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const { sound } = await Audio.Sound.createAsync(
          require("./assets/audio/sample.mp3"),
          { shouldPlay: false, progressUpdateIntervalMillis: 200 }
        );
        soundRef.current = sound;
        sound.setOnPlaybackStatusUpdate((status) => {
          if (!status.isLoaded) return;
          if (mounted) {
            setPosition(status.positionMillis);
            setIsPlaying(status.isPlaying);
            if (flatTranscript.length) {
              const idx = findCurrentIndex(
                status.positionMillis,
                flatTranscript,
                pause
              );
              setCurrentIndex(idx);
            }
          }
        });
      } catch (e) {
        // TODO: Show error UI
        console.log("Audio load error", e);
      }
    };
    load();
    return () => {
      mounted = false;
      if (soundRef.current) {
        soundRef.current.unloadAsync && soundRef.current.unloadAsync();
      }
    };
  }, [flatTranscript, pause]);

  /**
   * Find the current phrase index based on audio position.
   */
  const findCurrentIndex = useCallback(
    (pos: number, flatList: TranscriptPhrase[], pauseMs: number) => {
      if (!flatList || flatList.length === 0) return 0;
      for (let i = 0; i < flatList.length; i++) {
        const start = flatList[i].start;
        const duration = flatList[i].duration;
        const endWithPause = start + duration + pauseMs;
        if (pos >= start && pos < endWithPause) return i;
      }
      return flatList.length - 1;
    },
    []
  );

  /**
   * Play audio.
   */
  const onPlay = useCallback(async () => {
    if (soundRef.current && soundRef.current.playAsync) await soundRef.current.playAsync();
  }, []);

  /**
   * Pause audio.
   */
  const onPause = useCallback(async () => {
    if (soundRef.current && soundRef.current.pauseAsync) await soundRef.current.pauseAsync();
  }, []);

  /**
   * Rewind to previous or start of current phrase.
   */
  const onRewind = useCallback(async () => {
    if (!soundRef.current || !soundRef.current.setPositionAsync) return;
    const idx = findCurrentIndex(position, flatTranscript, pause);
    const phrase = flatTranscript[idx];
    if (!phrase) return;
    if (flatTranscript[idx - 1]) {
      await soundRef.current.setPositionAsync(flatTranscript[idx - 1].start);
    }
  }, [position, flatTranscript, pause, findCurrentIndex]);

  /**
   * Forward to next phrase.
   */
  const onForward = useCallback(async () => {
    if (!soundRef.current || !soundRef.current.setPositionAsync) return;
    const idx = findCurrentIndex(position, flatTranscript, pause);
    const nextIdx = Math.min(flatTranscript.length - 1, idx + 1);
    if (flatTranscript[nextIdx]) {
      await soundRef.current.setPositionAsync(flatTranscript[nextIdx].start);
    }
  }, [position, flatTranscript, pause, findCurrentIndex]);

  /**
   * Render a transcript message row.
   */
  const renderItem = useCallback(
    ({ item, index }: { item: TranscriptPhrase; index: number }) => {
      const isCurrent = index === currentIndex;
      const isLeft = item.speaker === transcript.speakers[0].name;
      return (
        <View
          style={[
            styles.messageRow,
            isLeft ? styles.justifyStart : styles.justifyEnd,
          ]}
        >
          <View style={styles.messageBubbleWrap}>
            <Text
              style={[
                styles.speaker,
                isCurrent && styles.currentWords,
                isLeft ? styles.textLeft : styles.textRight,
              ]}
            >
              {item.speaker}
            </Text>
            <View style={[styles.bubble, isCurrent && styles.currentBubble]}>
              <Text style={[styles.words, isCurrent && styles.currentWords]}>
                {capitalize(item.words)}
              </Text>
            </View>
          </View>
        </View>
      );
    },
    [currentIndex]
  );

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={flatTranscript}
        keyExtractor={(_, idx) => String(idx)}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
      />
      <View style={styles.progressBarBg}>
        <View
          style={[
            styles.progressBar,
            {
              width: totalDuration
                ? `${(position / totalDuration) * 100}%`
                : "0%",
            },
          ]}
        />
      </View>
      <View style={styles.timeBar}>
        <Text style={styles.time}>{formatTime(position)}</Text>
        <Text style={styles.time}>{formatTime(totalDuration)}</Text>
      </View>
      <View style={styles.controlsBar}>
        <TouchableOpacity
          testID="rewind-btn"
          onPress={onRewind}
          style={styles.controlBtn}
          accessibilityLabel="Rewind"
        >
          <Image source={icons.rewind} style={styles.icon} />
        </TouchableOpacity>
        <TouchableOpacity
         testID="play-pause-btn"
          onPress={isPlaying ? onPause : onPlay}
          style={styles.playBtn}
        >
          <Image
            source={isPlaying ? icons.pause : icons.play}
            style={styles.icon}
          />
        </TouchableOpacity>
        <TouchableOpacity
         testID="forward-btn"
          onPress={onForward}
          style={styles.controlBtn}
          accessibilityLabel="Forward"
        >
          <Image source={icons.forward} style={styles.icon} />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingTop: 40,
  },
  listContent: {
    padding: 16,
    paddingBottom: 120,
  },
  messageRow: {
    flexDirection: "row",
    marginBottom: 12,
  },
  justifyStart: {
    justifyContent: "flex-start",
  },
  justifyEnd: {
    justifyContent: "flex-end",
  },
  messageBubbleWrap: {
    maxWidth: "75%",
  },
  speaker: {
    fontWeight: "600",
    marginBottom: 10,
    fontSize: 14,
    color: colors.text,
  },
  bubble: {
    borderWidth: 0.5,
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 12,
    elevation: 1,
    borderColor: colors.border,
    backgroundColor: colors.messageBubble,
    minWidth: "100%",
  },
  currentBubble: {
    borderColor: colors.border,
    backgroundColor: colors.messageBubbleCurrent,
  },
  words: {
    fontSize: 16,
    color: colors.text,
    fontWeight: "600",
  },
  currentWords: {
    color: colors.textCurrent,
  },
  textLeft: {
    textAlign: "left",
  },
  textRight: {
    textAlign: "right",
  },
  progressBarBg: {
    width: "100%",
    backgroundColor: colors.progressBarBg,
  },
  progressBar: {
    height: 9,
    backgroundColor: colors.progressBar,
    borderTopEndRadius: 10,
    borderBottomEndRadius: 10,
  },
  timeBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 15,
    paddingTop: 8,
    backgroundColor: colors.controlsBar,
  },
  controlsBar: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingBottom: 12,
    backgroundColor: colors.controlsBar,
  },
  controlBtn: {
    padding: 10,
  },
  playBtn: {
    padding: 14,
    borderRadius: 12,
    backgroundColor: colors.playBtnBg,
    marginHorizontal: 22,
  },
  icon: {
    width: 20,
    height: 20,
  },
  time: {
    fontSize: 8.5,
    fontWeight: "500",
    color: colors.time,
  },
});
