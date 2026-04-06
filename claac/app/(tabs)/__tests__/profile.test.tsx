import React from 'react';
import { render, waitFor } from '@testing-library/react-native';
import Profile from '../profile';

jest.mock('@react-native-async-storage/async-storage', () => ({
    __esModule: true,
    default: {
        getItem: jest.fn(),
    },
}));

jest.mock('expo-router', () => ({
    useRouter: () => ({ push: jest.fn() }),
    useLocalSearchParams: () => ({}),
}));

jest.mock('@react-navigation/bottom-tabs', () => {
    const React = require('react');
    const { View } = require('react-native');
    return {
        createBottomTabNavigator: () => ({
            Navigator: ({ children }: any) => React.createElement(View, null, children),
            Screen: () => null,
        }),
    };
});

jest.mock('../../profiles/GuestProfile', () => {
    const React = require('react');
    const { Text } = require('react-native');
    return () => React.createElement(Text, null, 'Welcome Guest');
});

jest.mock('../../profiles/AdminProfile', () => {
    const React = require('react');
    const { Text } = require('react-native');
    return () => React.createElement(Text, null, 'Admin Profile');
});

jest.mock('../../profiles/ChildProfile', () => () => null);
jest.mock('../gridDisplay', () => () => null);

import AsyncStorage from '@react-native-async-storage/async-storage';

beforeEach(() => {
    jest.clearAllMocks();
});

describe('Profile', () => {
    it('shows loading initially', () => {
        (AsyncStorage.getItem as jest.Mock).mockReturnValue(new Promise(() => {}));
        const { getByText } = render(<Profile />);
        expect(getByText('Loading...')).toBeTruthy();
    });

    it('shows GuestProfile when no token found', async () => {
        (AsyncStorage.getItem as jest.Mock).mockResolvedValue(null);
        const { findByText } = render(<Profile />);
        expect(await findByText('Welcome Guest')).toBeTruthy();
    });

    it('shows GuestProfile when fetch fails', async () => {
        (AsyncStorage.getItem as jest.Mock).mockResolvedValue('fake-token');
        global.fetch = jest.fn().mockRejectedValue(new Error('Network error')) as jest.Mock;
        const { findByText } = render(<Profile />);
        expect(await findByText('Welcome Guest')).toBeTruthy();
    });

    it('renders tab navigator when authenticated', async () => {
        (AsyncStorage.getItem as jest.Mock).mockResolvedValue('fake-token');
        global.fetch = jest.fn().mockResolvedValue({
            ok: true,
            json: async () => ({ id: 1, username: 'Admin', role: 'admin' }),
        }) as jest.Mock;

        const { queryByText } = render(<Profile />);
        await waitFor(() => {
            expect(queryByText('Loading...')).toBeNull();
        });
    });
});
