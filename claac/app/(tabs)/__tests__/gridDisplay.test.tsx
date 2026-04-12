import React from 'react';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import Grid from '../gridDisplay';

const mockSpeak = jest.fn();
const mockPreferredWords = jest.fn(({ images }: any) => {
  const React = require('react');
  const { Text } = require('react-native');
  return React.createElement(Text, { testID: 'preferred-images-count' }, String(images?.length ?? 0));
});

jest.mock('@/components/AACBoard', () => {
  const React = require('react');
  const { Pressable, Text } = require('react-native');
  return ({ onWordAdded, onButtonWidthChange }: any) => (
    <>
      <Pressable
        testID="aac-add-word"
        onPress={() => onWordAdded?.('Hello', { uri: 'https://example.com/hello.png' })}
      >
        <Text>AACBoard Mock</Text>
      </Pressable>
      <Pressable testID="aac-width-100" onPress={() => onButtonWidthChange?.(100)}>
        <Text>Width 100</Text>
      </Pressable>
      <Pressable testID="aac-width-100.2" onPress={() => onButtonWidthChange?.(100.2)}>
        <Text>Width 100.2</Text>
      </Pressable>
    </>
  );
});
jest.mock('@/components/PreferredWords', () => ({
  __esModule: true,
  default: (props: any) => mockPreferredWords(props),
}));
jest.mock('expo-image', () => ({
  Image: 'Image',
}));
jest.mock('@expo/vector-icons', () => ({
  Ionicons: 'Ionicons',
}));
jest.mock('expo-speech', () => ({
  speak: (...args: any[]) => mockSpeak(...args),
}));
jest.mock('@react-navigation/bottom-tabs', () => ({
  createBottomTabNavigator: () => ({
    Navigator: ({ children }: any) => children,
    Screen: () => null,
  }),
}));
jest.mock('../../profiles/GuestProfile', () => () => null);
jest.mock('@react-navigation/native', () => ({
  useFocusEffect: (callback: () => void) => {
    const React = require('react');
    React.useEffect(() => {
      callback();
    }, [callback]);
  },
}));

const mockChild = { id: 1, username: 'Child1' };

describe('Grid Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockSpeak.mockClear();
    mockPreferredWords.mockClear();
  });

  it('renders loading indicator initially', () => {
    global.fetch = jest.fn((url: string) => {
      if (url.includes('/preferred-words/')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({ preferred_words: ['Dinosaur'] }),
        });
      }

      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve([]),
      });
    }) as jest.Mock;

    const { getByTestId } = render(<Grid selectedChild={mockChild} />);
    expect(getByTestId('loading-indicator')).toBeTruthy();
  });

  it('renders grid components after preferred words load', async () => {
    global.fetch = jest.fn((url: string) => {
      if (url.includes('/preferred-words/')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({ preferred_words: ['Dinosaur'] }),
        });
      }

      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve([]),
      });
    }) as jest.Mock;

    const { getByTestId, getByText } = render(<Grid selectedChild={mockChild} />);

    await waitFor(() => {
      expect(getByTestId('sentence-placeholder')).toBeTruthy();
      expect(getByText('AACBoard Mock')).toBeTruthy();
      expect(getByTestId('preferred-images-count')).toBeTruthy();
    });
  });

  it('fetches and displays preferred words', async () => {
    global.fetch = jest.fn((url: string) => {
      if (url.includes('/preferred-words/')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({ preferred_words: ['Dinosaur', 'Monster Truck', 'NBA'] }),
        });
      }

      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve([]),
      });
    }) as jest.Mock;

    render(<Grid selectedChild={mockChild} />);

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/users/1/preferred-words/')
      );
    });
  });

  it('handles fetch error', async () => {
    global.fetch = jest.fn(() => Promise.resolve({
      ok: false,
      json: () => Promise.resolve({ detail: 'Error fetching preferred words' }),
    })) as jest.Mock;

    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    render(<Grid selectedChild={mockChild} />);

    await waitFor(() => {
      expect(errorSpy).toHaveBeenCalledWith(
        'Error fetching preferred words:',
        expect.any(Error)
      );
    });
  });

  it('logs and renders guest grid when userId is 0 (lines 116/117)', async () => {
    global.fetch = jest.fn();
    const logSpy = jest.spyOn(console, 'log').mockImplementation(() => {});

    const { queryByTestId, getByTestId, findByText } = render(<Grid selectedChild={null as any} />);

    await waitFor(() => {
      expect(queryByTestId('loading-indicator')).toBeNull();
    });

    expect(getByTestId('sentence-placeholder')).toBeTruthy();
    expect(await findByText('AACBoard Mock')).toBeTruthy();
    expect(logSpy).toHaveBeenCalledWith('No user authenticated, showing guest grid');
    expect(global.fetch).not.toHaveBeenCalled();

    logSpy.mockRestore();
  });

  it('adds a word when AACBoard triggers onWordAdded', async () => {
    global.fetch = jest.fn((url: string) => {
      if (url.includes('/preferred-words/')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({ preferred_words: ['Dinosaur'] }),
        });
      }

      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve([]),
      });
    }) as jest.Mock;

    const { getByTestId, queryByTestId } = render(<Grid selectedChild={mockChild} />);

    await waitFor(() => {
      expect(queryByTestId('loading-indicator')).toBeNull();
    });

    fireEvent.press(getByTestId('aac-add-word'));

    await waitFor(() => {
      expect(getByTestId('word-chip-0')).toBeTruthy();
    });
  });

  it('removes a word when SentenceBar triggers onRemoveWord', async () => {
    global.fetch = jest.fn((url: string) => {
      if (url.includes('/preferred-words/')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({ preferred_words: ['Dinosaur'] }),
        });
      }

      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve([]),
      });
    }) as jest.Mock;

    const { getByTestId, queryByTestId } = render(<Grid selectedChild={mockChild} />);

    await waitFor(() => {
      expect(queryByTestId('loading-indicator')).toBeNull();
    });

    fireEvent.press(getByTestId('aac-add-word'));

    await waitFor(() => {
      expect(getByTestId('word-chip-0')).toBeTruthy();
    });

    fireEvent.press(getByTestId('word-chip-0'));

    await waitFor(() => {
      expect(queryByTestId('word-chip-0')).toBeNull();
      expect(getByTestId('sentence-placeholder')).toBeTruthy();
    });
  });

  
  it('clears the sentence when SentenceBar triggers onClearSentence', async () => {
    global.fetch = jest.fn((url: string) => {
      if (url.includes('/preferred-words/')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({ preferred_words: ['Dinosaur'] }),
        });
      }

      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve([]),
      });
    }) as jest.Mock;

    const { getByTestId, queryByTestId } = render(<Grid selectedChild={mockChild} />);

    await waitFor(() => {
      expect(queryByTestId('loading-indicator')).toBeNull();
    });

    fireEvent.press(getByTestId('aac-add-word'));

    await waitFor(() => {
      expect(getByTestId('word-chip-0')).toBeTruthy();
    });

    fireEvent.press(getByTestId('clear-button'));

    await waitFor(() => {
      expect(queryByTestId('word-chip-0')).toBeNull();
      expect(getByTestId('sentence-placeholder')).toBeTruthy();
    });
  });

  it('speaks the sentence when SentenceBar triggers onSpeak', async () => {
    global.fetch = jest.fn((url: string) => {
      if (url.includes('/preferred-words/')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({ preferred_words: ['Dinosaur'] }),
        });
      }

      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve([]),
      });
    }) as jest.Mock;

    const { getByTestId, queryByTestId } = render(<Grid selectedChild={mockChild} />);

    await waitFor(() => {
      expect(queryByTestId('loading-indicator')).toBeNull();
    });

    fireEvent.press(getByTestId('aac-add-word'));

    await waitFor(() => {
      expect(getByTestId('word-chip-0')).toBeTruthy();
    });

    fireEvent.press(getByTestId('speak-button'));

    await waitFor(() => {
      expect(mockSpeak).toHaveBeenCalledWith('Hello', { rate: 0.8 });
    });
  });

  it('updates preferred column width only when width delta is greater than 0.5', async () => {
    const { View } = require('react-native');

    global.fetch = jest.fn((url: string) => {
      if (url.includes('/preferred-words/')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({ preferred_words: ['Dinosaur'] }),
        });
      }

      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve([]),
      });
    }) as jest.Mock;

    const { getByTestId, queryByTestId, UNSAFE_getAllByType } = render(<Grid selectedChild={mockChild} />);

    const getPreferredColumnWidth = () => {
      const views = UNSAFE_getAllByType(View);
      const widthView = views.find((v: any) => v.props?.style && typeof v.props.style.width === 'number');
      return widthView?.props?.style?.width;
    };

    await waitFor(() => {
      expect(queryByTestId('loading-indicator')).toBeNull();
    });

    expect(getPreferredColumnWidth()).toBe(0);

    fireEvent.press(getByTestId('aac-width-100'));
    await waitFor(() => {
      expect(getPreferredColumnWidth()).toBe(136);
    });

    fireEvent.press(getByTestId('aac-width-100.2'));
    await waitFor(() => {
      expect(getPreferredColumnWidth()).toBe(136);
    });
  });

  it('uses found image id to build uri and append preferred image (lines 73-75)', async () => {
    global.fetch = jest.fn((url: string) => {
      if (url.includes('/preferred-words/')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({ preferred_words: ['Dinosaur'] }),
        });
      }

      if (url.includes('/bestsearch/')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve([{ _id: 5584 }]),
        });
      }

      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve([]),
      });
    }) as jest.Mock;

    const { queryByTestId } = render(<Grid selectedChild={mockChild} />);

    await waitFor(() => {
      expect(queryByTestId('loading-indicator')).toBeNull();
    });

    await waitFor(() => {
      const lastCall = mockPreferredWords.mock.calls[mockPreferredWords.mock.calls.length - 1];
      expect(lastCall).toBeTruthy();
      const lastProps = lastCall[0];
      expect(lastProps.images).toEqual(
        expect.arrayContaining([{ uri: 'https://api.arasaac.org/api/pictograms/5584' }])
      );
    });
  });
 
});
