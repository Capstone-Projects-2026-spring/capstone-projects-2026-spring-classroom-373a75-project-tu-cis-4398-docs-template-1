import { useCallback, useMemo, useRef, useState } from 'react';
import { Text, TouchableOpacity, ScrollView, Image, View, ActivityIndicator, StyleSheet } from 'react-native';
import styles from '../styles/appStyles';
import { usePictogram } from '../hooks/usePictogram';
import { getFitzgeraldColorForWord } from '../utils/fitzgeraldKey';

/**
 * PictogramTile
 * -------------
 * Fetches and renders the ARASAAC pictogram for a single word label.
 * Shows a spinner while loading; falls back to the word's initial letter on error.
 */
function PictogramTile({ label, arasaacId, color, onPress, uiScale, tileSize }) {
  // arasaacId (optional): when set, bypasses the API search entirely
  const { uri, loading, error } = usePictogram(label, arasaacId);
  const pictogramSize = Math.round(Math.max(44, Math.min(84, 60 * uiScale)));
  const tilePadding = Math.round(1 * uiScale);
  const labelFontSize = Math.round(13 * uiScale);
  const tileHeight = pictogramSize + Math.round(28 * uiScale);
  const isWhiteTile = color === '#FFFFFF';
  const borderColor = isWhiteTile ? '#4B4B4B' : color;
  const backgroundColor = isWhiteTile ? '#FFFFFF' : `${color}22`;
  const iconColor = isWhiteTile ? '#4B4B4B' : color;

  return (
    <TouchableOpacity
      style={[
        styles.tile,
        { backgroundColor, borderColor },
        {
          width: tileSize,
          height: tileHeight,
          aspectRatio: undefined,
          borderRadius: Math.round(16 * uiScale),
          borderWidth: Math.max(1.5, 2 * uiScale),
          padding: tilePadding,
        },
      ]}
      onPress={onPress}
      activeOpacity={0.6}
    >
      <View style={[picStyles.imageWrapper, { width: pictogramSize, height: pictogramSize }]}>
        {loading && (
          <ActivityIndicator size="small" color={iconColor} />
        )}

        {!loading && uri && (
          <Image
            source={{ uri }}
            style={{ width: pictogramSize, height: pictogramSize }}
            resizeMode="contain"
            accessibilityLabel={label}
          />
        )}

        {!loading && (error || !uri) && (
          /* Graceful fallback: first letter of the word */
          <View
            style={[
              picStyles.fallback,
              {
                width: pictogramSize,
                height: pictogramSize,
                borderRadius: Math.round(8 * uiScale),
                borderColor: borderColor,
              },
            ]}
          >
            <Text style={[picStyles.fallbackText, { color: iconColor, fontSize: Math.round(26 * uiScale) }]}> 
              {label.charAt(0).toUpperCase()}
            </Text>
          </View>
        )}
      </View>

      <Text
        numberOfLines={1}
        style={[styles.tileLabel, { fontSize: labelFontSize }]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}

const picStyles = StyleSheet.create({
  imageWrapper: {
    width: 60,
    height: 60,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  image: {
    width: 60,
    height: 60,
  },
  fallback: {
    width: 60,
    height: 60,
    borderRadius: 8,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fallbackText: {
    fontSize: 26,
    fontWeight: '700',
  },
});

export default function WordGrid({
  coreWords = [],
  roomWords = [],
  roomLabel = 'General',
  getWordColor = getFitzgeraldColorForWord,
  onAddWord,
  uiScale = 1,
  onScrollMetricsChange,
}) {
  const [gridWidth, setGridWidth] = useState(0);
  const contentHeightRef = useRef(0);
  const viewportHeightRef = useRef(0);
  const tilesPerColumn = 3;
  const horizontalPaddingLeft = Math.round(12 * uiScale);
  const horizontalPaddingRight = 0;
  const gap = Math.round(10 * uiScale);
  const sectionGap = Math.round(12 * uiScale);
  const columnGap = Math.round(8 * uiScale);
  const columnSurfacePadding = Math.round(10 * uiScale);
  const columnSurfaceBorder = 1;

  const normalizedCoreLabels = useMemo(() => {
    return new Set(coreWords.map((word) => word.label.toLowerCase().trim()));
  }, [coreWords]);

  const filteredRoomWords = useMemo(() => {
    return roomWords.filter((word) => {
      const normalizedLabel = word.label.toLowerCase().trim();
      return !normalizedCoreLabels.has(normalizedLabel);
    });
  }, [normalizedCoreLabels, roomWords]);

  const emitScrollMetrics = useCallback((offsetY) => {
    if (!onScrollMetricsChange) return;

    onScrollMetricsChange({
      offsetY,
      contentHeight: contentHeightRef.current,
      viewportHeight: viewportHeightRef.current,
    });
  }, [onScrollMetricsChange]);

  const tileSize = useMemo(() => {
    if (!gridWidth) return undefined;
    const sectionWidth = Math.floor((gridWidth - horizontalPaddingLeft - horizontalPaddingRight - sectionGap) / 2);
    const sectionInnerWidth = sectionWidth - (columnSurfacePadding * 2) - (columnSurfaceBorder * 2);
    const available = sectionInnerWidth - (columnGap * (tilesPerColumn - 1));
    return Math.max(60, Math.floor(available / tilesPerColumn));
  }, [
    columnGap,
    columnSurfaceBorder,
    columnSurfacePadding,
    gridWidth,
    horizontalPaddingLeft,
    horizontalPaddingRight,
    sectionGap,
    tilesPerColumn,
  ]);

  const renderWordList = useCallback((words, listLabel) => {
    return (
      <View
        style={[
          wordGridStyles.column,
          wordGridStyles.columnSurface,
          { gap: gap, padding: columnSurfacePadding },
        ]}
      > 
        <Text style={[wordGridStyles.columnTitle, { fontSize: Math.round(14 * uiScale) }]}>
          {listLabel}
        </Text>

        {words.length === 0 ? (
          <View style={wordGridStyles.emptyState}>
            <Text style={[wordGridStyles.emptyStateText, { fontSize: Math.round(12 * uiScale) }]}>
              No words available.
            </Text>
          </View>
        ) : (
          <View style={[wordGridStyles.columnGrid, { gap: columnGap }]}> 
            {words.map((word, index) => (
              <PictogramTile
                key={`${word.label}-${index}`}
                label={word.label}
                arasaacId={word.arasaacId}
                color={getWordColor(word.label)}
                uiScale={uiScale}
                tileSize={tileSize}
                onPress={() => onAddWord(word.label)}
              />
            ))}
          </View>
        )}
      </View>
    );
  }, [columnGap, columnSurfacePadding, getWordColor, gap, onAddWord, tileSize, uiScale]);

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      onLayout={(event) => {
        const nextWidth = Math.floor(event.nativeEvent.layout.width);
        viewportHeightRef.current = event.nativeEvent.layout.height;
        if (nextWidth !== gridWidth) {
          setGridWidth(nextWidth);
        }
        emitScrollMetrics(0);
      }}
      onContentSizeChange={(_, height) => {
        contentHeightRef.current = height;
        emitScrollMetrics(0);
      }}
      onScroll={(event) => {
        emitScrollMetrics(event.nativeEvent.contentOffset.y);
      }}
      scrollEventThrottle={16}
      style={[styles.gridScroll, { marginTop: Math.round(12 * uiScale), flex: 1 }]}
      contentContainerStyle={[
        wordGridStyles.gridContainer,
        {
          paddingLeft: horizontalPaddingLeft,
          paddingRight: horizontalPaddingRight,
          paddingBottom: Math.round(12 * uiScale),
          flexGrow: 1,
        },
      ]}
    >
      <View style={[wordGridStyles.twoColumnLayout, { gap: sectionGap }]}>
        {renderWordList(coreWords, 'Everyday words')}
        {renderWordList(filteredRoomWords, `${roomLabel} words`)}
      </View>
    </ScrollView>
  );
}

const wordGridStyles = StyleSheet.create({
  gridContainer: {
    flexDirection: 'column',
  },
  twoColumnLayout: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  column: {
    flex: 1,
    minWidth: 0,
  },
  columnTitle: {
    fontWeight: '700',
    color: '#1a1a2e',
    marginBottom: 2,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  columnGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-start',
  },
  columnSurface: {
    borderWidth: 1,
    borderColor: '#E3E6EF',
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  emptyState: {
    minHeight: 92,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e2e4eb',
    backgroundColor: '#fafbff',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
  },
  emptyStateText: {
    color: '#6a7084',
    textAlign: 'center',
  },
});