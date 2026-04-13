import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import renderer from 'react-test-renderer';
import SentenceBar from '../SentenceBar';
const { act } = renderer;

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

    it('applies chip pressed style when chip is pressed (line 34 path)', () => {
      let tree: renderer.ReactTestRenderer;
      act(() => {
        tree = renderer.create(
          <SentenceBar words={mockWords} onRemoveWord={jest.fn()} onClear={jest.fn()} onSpeak={jest.fn()} />
        );
      });

      const chip = tree!.root.findByProps({ testID: 'word-chip-0' });
      const chipStyleFn = chip.props.style as (state: { pressed: boolean }) => any[];

      const pressedStyles = chipStyleFn({ pressed: true });
      expect(pressedStyles).toEqual(
        expect.arrayContaining([expect.objectContaining({ backgroundColor: '#0056b3' })])
      );
    });

    it('uses pressed and default colors for speak button (line 46 ternary)', () => {
      let tree: renderer.ReactTestRenderer;
      act(() => {
        tree = renderer.create(
          <SentenceBar words={mockWords} onRemoveWord={jest.fn()} onClear={jest.fn()} onSpeak={jest.fn()} />
        );
      });

      const speakButton = tree!.root.findByProps({ testID: 'speak-button' });
      const speakStyleFn = speakButton.props.style as (state: { pressed: boolean }) => any[];

      const pressedStyles = speakStyleFn({ pressed: true });
      const defaultStyles = speakStyleFn({ pressed: false });

      expect(pressedStyles).toEqual(
        expect.arrayContaining([expect.objectContaining({ backgroundColor: '#248A3D' })])
      );
      expect(defaultStyles).toEqual(
        expect.arrayContaining([expect.objectContaining({ backgroundColor: '#34C759' })])
      );
    });

    it('uses pressed and default colors for clear button (line 53 ternary)', () => {
      let tree: renderer.ReactTestRenderer;
      act(() => {
        tree = renderer.create(
          <SentenceBar words={mockWords} onRemoveWord={jest.fn()} onClear={jest.fn()} onSpeak={jest.fn()} />
        );
      });

      const clearButton = tree!.root.findByProps({ testID: 'clear-button' });
      const clearStyleFn = clearButton.props.style as (state: { pressed: boolean }) => any[];

      const pressedStyles = clearStyleFn({ pressed: true });
      const defaultStyles = clearStyleFn({ pressed: false });

      expect(pressedStyles).toEqual(
        expect.arrayContaining([expect.objectContaining({ backgroundColor: '#C0392B' })])
      );
      expect(defaultStyles).toEqual(
        expect.arrayContaining([expect.objectContaining({ backgroundColor: '#FF3B30' })])
      );
    });
  });
});
