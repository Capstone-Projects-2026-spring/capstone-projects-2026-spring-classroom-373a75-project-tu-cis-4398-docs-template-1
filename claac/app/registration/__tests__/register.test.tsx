import React from 'react';
import { render } from '@testing-library/react-native';
import RegisterScreen from '../register';

jest.mock('@react-navigation/material-top-tabs', () => {
    const React = require('react');
    const { View } = require('react-native');
    return {
        createMaterialTopTabNavigator: () => ({
            Navigator: ({ children }: any) => React.createElement(View, null, children),
            Screen: () => null,
        }),
    };
});

jest.mock('react-native-safe-area-context', () => ({
    SafeAreaView: ({ children }: any) => children,
}));

jest.mock('expo-router', () => ({
    router: { push: jest.fn() },
    useRouter: () => ({ push: jest.fn(), back: jest.fn() }),
}));

jest.mock('../adminReg', () => () => null);
jest.mock('../childReg', () => () => null);

describe('RegisterScreen', () => {
    it('renders without crashing', () => {
        render(<RegisterScreen />);
    });
});
