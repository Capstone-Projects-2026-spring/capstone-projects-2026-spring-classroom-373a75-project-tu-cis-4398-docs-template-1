import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import PreferredWords from '../PreferredWords';

const mockPress = jest.fn();

describe('PreferredWords Component', () => {
  it('renders all words', () => {
    const words = ['Dinosaur', 'Monster Truck', 'NBA'];
    const images = [
      { uri: 'https://example.com/1.jpg' },
      { uri: 'https://example.com/2.jpg' },
      { uri: 'https://example.com/3.jpg' },
    ];
    const { getByText } = render(<PreferredWords words={words} images={images} />);
    words.forEach(word => {
      expect(getByText(word)).toBeTruthy();
    });
  });

  it('calls onWordAdded when a word is pressed', () => {
    const words = ['Dinosaur'];
    const images = [{ uri: 'https://example.com/1.jpg' }];
    const { getByTestId } = render(
      <PreferredWords words={words} images={images} onWordAdded={mockPress} />
    );

    fireEvent.press(getByTestId('grid-button'));

    expect(mockPress).toHaveBeenCalledWith('Dinosaur', images[0]);
  });
});
