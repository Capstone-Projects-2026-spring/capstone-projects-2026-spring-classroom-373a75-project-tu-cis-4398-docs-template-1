import React from 'react';
import { render } from '@testing-library/react-native';
import PreferredWords from '../PreferredWords';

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
});
