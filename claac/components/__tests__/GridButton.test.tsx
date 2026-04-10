import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import renderer from 'react-test-renderer';
import GridButton from '../GridButton';
const { act } = renderer;

jest.mock('expo-image', () => ({
  Image: 'Image',
}));

const mockImage = { uri: 'https://example.com/image.png' };

describe('GridButton', () => {
  it('renders the word text', () => {
    const { getByText } = render(
      <GridButton word="Hello" image={mockImage} onPress={jest.fn()} />
    );
    expect(getByText('Hello')).toBeTruthy();
  });

  it('calls onPress when pressed', () => {
    const onPress = jest.fn();
    const { getByTestId } = render(
      <GridButton word="Hello" image={mockImage} onPress={onPress} />
    );
    fireEvent.press(getByTestId('grid-button'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('applies default background color when none is provided', () => {
    const { getByTestId } = render(
      <GridButton word="Hello" image={mockImage} onPress={jest.fn()} />
    );
    expect(getByTestId('grid-button')).toHaveStyle({ backgroundColor: '#007AFF' });
  });

  it('applies a custom background color when provided', () => {
    const { getByTestId } = render(
      <GridButton word="Category" image={mockImage} onPress={jest.fn()} backgroundColor="#FFD700" />
    );
    expect(getByTestId('grid-button')).toHaveStyle({ backgroundColor: '#FFD700' });
  });

  it('does not call onPress when not pressed', () => {
    const onPress = jest.fn();
    render(<GridButton word="Hello" image={mockImage} onPress={onPress} />);
    expect(onPress).not.toHaveBeenCalled();
  });

  it('includes pressed style when Pressable is in pressed state', () => {
    let tree: renderer.ReactTestRenderer;
    act(() => {
      tree = renderer.create(
        <GridButton word="Hello" image={mockImage} onPress={jest.fn()} />
      );
    });
    const button = tree!.root.findByProps({ testID: 'grid-button' });
    const styleFn = button.props.style as (state: { pressed: boolean }) => any[];

    const pressedStyles = styleFn({ pressed: true });
    const notPressedStyles = styleFn({ pressed: false });

    expect(pressedStyles).toEqual(
      expect.arrayContaining([expect.objectContaining({ opacity: 0.7, backgroundColor: '#0056b3' })])
    );
    expect(notPressedStyles).toEqual(
      expect.arrayContaining([expect.objectContaining({ backgroundColor: '#007AFF' })])
    );
  });
});
