import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import GridButton from '../GridButton';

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
});
