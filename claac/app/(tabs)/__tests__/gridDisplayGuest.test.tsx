import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { NavigationContainer } from '@react-navigation/native';
import Tabs, { GridGuest } from '../gridDisplayGuest';

jest.mock('@/components/AACBoard', () => {
    const React = require('react');
    const { Pressable, Text } = require('react-native');
    return ({ onWordAdded }: any) => (
        <Pressable
            testID="aac-add-word"
            onPress={() => onWordAdded?.('Hello', { uri: 'https://example.com/hello.png' })}
        >
            <Text>AACBoard Mock</Text>
        </Pressable>
    );
});
jest.mock('expo-image', () => ({
    Image: 'Image',
}));

jest.mock('@expo/vector-icons', () => ({
    Ionicons: 'Ionicons',
}));

jest.mock('@/components/PreferredWords', () => 'PreferredWords');
jest.mock('expo-speech', () => ({ speak: jest.fn() }));
jest.mock('../../profiles/GuestProfile', () => () => null);

describe('GridGuest', () => {
    it('renders without crashing', () => {
        render(<GridGuest />);
    });

    it('renders AACBoard', () => {
        const { getByText } = render(<GridGuest />);
        expect(getByText('AACBoard Mock')).toBeTruthy();
    });

    it('renders SentenceBar', () => {
        const { getByTestId } = render(<GridGuest />);
        expect(getByTestId('sentence-placeholder')).toBeTruthy();
    });

    it('adds words to sentence when AACBoard triggers onWordAdded', () => {
        const { getByTestId } = render(<GridGuest />);

        fireEvent.press(getByTestId('aac-add-word'));
        fireEvent.press(getByTestId('aac-add-word'));

        expect(getByTestId('word-chip-0')).toBeTruthy();
        expect(getByTestId('word-chip-1')).toBeTruthy();
        expect(getByTestId('speak-button')).toBeTruthy();
        expect(getByTestId('clear-button')).toBeTruthy();
    });

    it('removes words from sentence when remove button is pressed', () => {
        const { getByTestId, queryByTestId } = render(<GridGuest />);

        fireEvent.press(getByTestId('aac-add-word'));
        fireEvent.press(getByTestId('word-chip-0'));

        expect(queryByTestId('word-chip-0')).toBeNull();
    });

    it('clears sentence when clear button is pressed', () => {
        const { getByTestId, queryByTestId } = render(<GridGuest />);

        fireEvent.press(getByTestId('aac-add-word'));
        fireEvent.press(getByTestId('clear-button'));

        expect(queryByTestId('word-chip-0')).toBeNull();
    });
    
    it('speaks sentence when speak button is pressed', () => {
        const { getByTestId } = render(<GridGuest />);
        const Speech = require('expo-speech');
        fireEvent.press(getByTestId('aac-add-word'));
        fireEvent.press(getByTestId('speak-button'));

        expect(Speech.speak).toHaveBeenCalledWith('Hello', { rate: 0.8 });
    });
});

describe('GridGuest Tabs navigator', () => {
    it('renders both bottom tab screens', () => {
        const { getAllByText, getByText } = render(
            <NavigationContainer>
                <Tabs />
            </NavigationContainer>
        );

        expect(getAllByText('Grid Display').length).toBeGreaterThan(0);
        expect(getByText('Profile')).toBeTruthy();
    });

    it('starts on the Grid Display tab content', () => {
        const { getByText } = render(
            <NavigationContainer>
                <Tabs />
            </NavigationContainer>
        );

        expect(getByText('AACBoard Mock')).toBeTruthy();
    });
});
