import React from 'react';
import { render } from '@testing-library/react-native';
import { GridGuest } from '../gridDisplayGuest';

jest.mock('@/components/AACBoard', () => 'AACBoard');
jest.mock('@/components/SentenceBar', () => 'SentenceBar');
jest.mock('@/components/PreferredWords', () => 'PreferredWords');
jest.mock('expo-speech', () => ({ speak: jest.fn() }));
jest.mock('../../profiles/GuestProfile', () => () => null);

describe('GridGuest', () => {
    it('renders without crashing', () => {
        render(<GridGuest />);
    });

    it('renders AACBoard', () => {
        const { UNSAFE_getByType } = render(<GridGuest />);
        expect(UNSAFE_getByType('AACBoard' as any)).toBeTruthy();
    });

    it('renders SentenceBar', () => {
        const { UNSAFE_getByType } = render(<GridGuest />);
        expect(UNSAFE_getByType('SentenceBar' as any)).toBeTruthy();
    });
});
