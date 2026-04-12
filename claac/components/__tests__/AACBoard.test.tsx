import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import renderer from 'react-test-renderer';
import { FlatList, View } from 'react-native';
import AACBoard from '../AACBoard';
import { initialVocabulary } from '../../data/vocabulary';

const { act } = renderer;

jest.mock('expo-image', () => ({
  Image: 'Image',
}));

describe('AACBoard', () => {
  describe('initial render', () => {
    it('renders top-level word buttons', () => {
      const { getByText } = render(<AACBoard />);
      expect(getByText('Yes')).toBeTruthy();
      expect(getByText('No')).toBeTruthy();
    });

    it('renders top-level category buttons', () => {
      const { getByText } = render(<AACBoard />);
      expect(getByText('About Me')).toBeTruthy();
    });

    it('does not show the Go Back button initially', () => {
      const { queryByText } = render(<AACBoard />);
      expect(queryByText('Go Back')).toBeNull();
    });

    it('updates layout-dependent columns when board height is measured', () => {
      const expectedBefore = Math.ceil(initialVocabulary.length / 1 + 1);
      const expectedAfter = Math.ceil(initialVocabulary.length / 2 + 1);

      let tree: renderer.ReactTestRenderer;
      act(() => {
        tree = renderer.create(<AACBoard />);
      });

      const listBefore = tree!.root.findByType(FlatList);
      expect(listBefore.props.numColumns).toBe(expectedBefore);

      const boardContainer = tree!.root.findByType(View);
      act(() => {
        boardContainer.props.onLayout({
          nativeEvent: { layout: { height: 280 } },
        });
      });

      const listAfter = tree!.root.findByType(FlatList);
      expect(listAfter.props.numColumns).toBe(expectedAfter);
    });
  });

  describe('word press', () => {
    it('calls onWordAdded with the correct word and image when a word button is pressed', () => {
      const onWordAdded = jest.fn();
      const { getByText } = render(<AACBoard onWordAdded={onWordAdded} />);
      fireEvent.press(getByText('Yes'));
      expect(onWordAdded).toHaveBeenCalledTimes(1);
      expect(onWordAdded).toHaveBeenCalledWith(
        'Yes',
        { uri: 'https://api.arasaac.org/api/pictograms/5584' }
      );
    });

    it('does not throw when onWordAdded is not provided', () => {
      const { getByText } = render(<AACBoard />);
      expect(() => fireEvent.press(getByText('Yes'))).not.toThrow();
    });
  });

  describe('category navigation', () => {
    it('shows the category subwords after pressing a category button', () => {
      const { getByText } = render(<AACBoard />);
      fireEvent.press(getByText('About Me'));
      expect(getByText('this is me')).toBeTruthy();
      expect(getByText('my family')).toBeTruthy();
    });

    it('hides the top-level words after navigating into a category', () => {
      const { getByText, queryByText } = render(<AACBoard />);
      fireEvent.press(getByText('About Me'));
      expect(queryByText('Yes')).toBeNull();
      expect(queryByText('No')).toBeNull();
    });

    it('shows the Go Back button after navigating into a category', () => {
      const { getByText } = render(<AACBoard />);
      fireEvent.press(getByText('About Me'));
      expect(getByText('Go Back')).toBeTruthy();
    });

    it('does not call onWordAdded when a category button is pressed', () => {
      const onWordAdded = jest.fn();
      const { getByText } = render(<AACBoard onWordAdded={onWordAdded} />);
      fireEvent.press(getByText('About Me'));
      expect(onWordAdded).not.toHaveBeenCalled();
    });
  });

  describe('go back', () => {
    it('restores the root vocabulary when Go Back is pressed', () => {
      const { getByText } = render(<AACBoard />);
      fireEvent.press(getByText('About Me'));
      fireEvent.press(getByText('Go Back'));
      expect(getByText('Yes')).toBeTruthy();
      expect(getByText('No')).toBeTruthy();
    });

    it('hides the Go Back button after returning to root', () => {
      const { getByText, queryByText } = render(<AACBoard />);
      fireEvent.press(getByText('About Me'));
      fireEvent.press(getByText('Go Back'));
      expect(queryByText('Go Back')).toBeNull();
    });
    
  });
});
