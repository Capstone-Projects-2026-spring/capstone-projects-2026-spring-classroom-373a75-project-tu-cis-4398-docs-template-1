import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import SentenceBar from '../SentenceBar';

jest.mock('expo-image', () => ({
  Image: 'Image',
}));

jest.mock('@expo/vector-icons', () => ({
  Ionicons: 'Ionicons',
}));

const mockWords = [
  { word: 'Hello', image: { uri: 'https://example.com/hello.png' } },
  { word: 'World', image: { uri: 'https://example.com/world.png' } },
];

describe('SentenceBar', () => {
  describe('empty state', () => {
    it('shows the placeholder text when words list is empty', () => {
      const { getByTestId } = render(
        <SentenceBar words={[]} onRemoveWord={jest.fn()} onClear={jest.fn()} onSpeak={jest.fn()} />
      );
      expect(getByTestId('sentence-placeholder')).toBeTruthy();
    });

    it('does not show speak or clear buttons when words list is empty', () => {
      const { queryByTestId } = render(
        <SentenceBar words={[]} onRemoveWord={jest.fn()} onClear={jest.fn()} onSpeak={jest.fn()} />
      );
      expect(queryByTestId('speak-button')).toBeNull();
      expect(queryByTestId('clear-button')).toBeNull();
    });
  });

  describe('with words', () => {
    it('hides the placeholder text when words exist', () => {
      const { queryByTestId } = render(
        <SentenceBar words={mockWords} onRemoveWord={jest.fn()} onClear={jest.fn()} onSpeak={jest.fn()} />
      );
      expect(queryByTestId('sentence-placeholder')).toBeNull();
    });

    it('shows speak and clear buttons when words exist', () => {
      const { getByTestId } = render(
        <SentenceBar words={mockWords} onRemoveWord={jest.fn()} onClear={jest.fn()} onSpeak={jest.fn()} />
      );
      expect(getByTestId('speak-button')).toBeTruthy();
      expect(getByTestId('clear-button')).toBeTruthy();
    });

    it('renders a chip for each word', () => {
      const { getByTestId } = render(
        <SentenceBar words={mockWords} onRemoveWord={jest.fn()} onClear={jest.fn()} onSpeak={jest.fn()} />
      );
      expect(getByTestId('word-chip-0')).toBeTruthy();
      expect(getByTestId('word-chip-1')).toBeTruthy();
    });
  });

  describe('interactions', () => {
    it('calls onSpeak when the speak button is pressed', () => {
      const onSpeak = jest.fn();
      const { getByTestId } = render(
        <SentenceBar words={mockWords} onRemoveWord={jest.fn()} onClear={jest.fn()} onSpeak={onSpeak} />
      );
      fireEvent.press(getByTestId('speak-button'));
      expect(onSpeak).toHaveBeenCalledTimes(1);
    });

    it('calls onClear when the clear button is pressed', () => {
      const onClear = jest.fn();
      const { getByTestId } = render(
        <SentenceBar words={mockWords} onRemoveWord={jest.fn()} onClear={onClear} onSpeak={jest.fn()} />
      );
      fireEvent.press(getByTestId('clear-button'));
      expect(onClear).toHaveBeenCalledTimes(1);
    });

    it('calls onRemoveWord with the correct index when a chip is pressed', () => {
      const onRemoveWord = jest.fn();
      const { getByTestId } = render(
        <SentenceBar words={mockWords} onRemoveWord={onRemoveWord} onClear={jest.fn()} onSpeak={jest.fn()} />
      );
      fireEvent.press(getByTestId('word-chip-0'));
      expect(onRemoveWord).toHaveBeenCalledWith(0);

      fireEvent.press(getByTestId('word-chip-1'));
      expect(onRemoveWord).toHaveBeenCalledWith(1);
    });
  });
});
