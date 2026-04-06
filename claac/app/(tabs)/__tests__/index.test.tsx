import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import HomeScreen from '../index';
import { router } from 'expo-router';

jest.mock('expo-router', () => ({
    router: { push: jest.fn() },
    useRouter: () => ({ push: jest.fn() }),
}));

beforeEach(() => {
    jest.clearAllMocks();
});

describe('HomeScreen', () => {
    it('renders the welcome message', () => {
        const { getByText } = render(<HomeScreen />);
        expect(getByText('Welcome to Co-Location Aware AAC (CLAAC)!')).toBeTruthy();
    });

    it('renders Login, Register, and Continue as Guest buttons', () => {
        const { getByText } = render(<HomeScreen />);
        expect(getByText('Login')).toBeTruthy();
        expect(getByText('Register')).toBeTruthy();
        expect(getByText('Continue as Guest')).toBeTruthy();
    });

    it('navigates to login on Login press', () => {
        const { getByText } = render(<HomeScreen />);
        fireEvent.press(getByText('Login'));
        expect(router.push).toHaveBeenCalledWith('/login');
    });

    it('navigates to admin registration on Register press', () => {
        const { getByText } = render(<HomeScreen />);
        fireEvent.press(getByText('Register'));
        expect(router.push).toHaveBeenCalledWith('/registration/adminReg');
    });

    it('navigates to guest grid on Continue as Guest press', () => {
        const { getByText } = render(<HomeScreen />);
        fireEvent.press(getByText('Continue as Guest'));
        expect(router.push).toHaveBeenCalledWith('/gridDisplayGuest');
    });
});
