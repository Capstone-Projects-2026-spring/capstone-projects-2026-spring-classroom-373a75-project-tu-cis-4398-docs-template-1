import React from 'react';
import { render, waitFor } from '@testing-library/react-native';
import Grid from '../gridDisplay';

jest.mock('@/components/AACBoard', () => 'AACBoard');
jest.mock('@/components/PreferredWords', () => 'PreferredWords');
jest.mock('@/components/SentenceBar', () => 'SentenceBar');
jest.mock('../gridDisplayGuest', () => ({
  GridGuest: () => null,
}));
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

    const { UNSAFE_getByType } = render(<Grid selectedChild={mockChild} />);

    await waitFor(() => {
      expect(UNSAFE_getByType('SentenceBar' as any)).toBeTruthy();
      expect(UNSAFE_getByType('AACBoard' as any)).toBeTruthy();
      expect(UNSAFE_getByType('PreferredWords' as any)).toBeTruthy();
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
});
