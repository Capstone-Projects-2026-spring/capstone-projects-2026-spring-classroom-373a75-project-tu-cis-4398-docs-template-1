import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import AdminRegisterScreen from '../adminReg';

const mockReplace = jest.fn();
const mockBack = jest.fn();

jest.mock('@react-native-async-storage/async-storage', () => ({
    __esModule: true,
    default: {
        setItem: jest.fn(() => Promise.resolve()),
        getItem: jest.fn(() => Promise.resolve(null)),
    },
}));

jest.mock('expo-router', () => ({
    useRouter: () => ({
        replace: mockReplace,
        back: mockBack,
    }),
}));

beforeEach(() => {
    jest.clearAllMocks();
});

describe('AdminRegisterScreen', () => {
    it('renders the form', () => {
        const { getByText, getByPlaceholderText } = render(<AdminRegisterScreen />);
        expect(getByText('Create Administrator Account')).toBeTruthy();
        expect(getByPlaceholderText('Full Name')).toBeTruthy();
        expect(getByPlaceholderText('Email')).toBeTruthy();
        expect(getByPlaceholderText('Password')).toBeTruthy();
        expect(getByText('Create Account')).toBeTruthy();
    });

    it('submits with correct data on Create Account press', async () => {
        global.fetch = jest.fn().mockResolvedValue({
            ok: true,
            json: async () => ({ token: 'fake-token' }),
        }) as jest.Mock;

        const { getByPlaceholderText, getByText } = render(<AdminRegisterScreen />);

        fireEvent.changeText(getByPlaceholderText('Full Name'), 'Test Admin');
        fireEvent.changeText(getByPlaceholderText('Email'), 'admin@test.com');
        fireEvent.changeText(getByPlaceholderText('Password'), 'password123');
        fireEvent.press(getByText('Create Account'));

        await waitFor(() => {
            expect(global.fetch).toHaveBeenCalledWith(
                expect.stringContaining('/api/register/admin/'),
                expect.objectContaining({
                    method: 'POST',
                    body: JSON.stringify({
                        username: 'Test Admin',
                        email: 'admin@test.com',
                        password: 'password123',
                        role: 'admin',
                    }),
                })
            );
        });
    });

    it('navigates to profile on successful registration', async () => {
        global.fetch = jest.fn().mockResolvedValue({
            ok: true,
            json: async () => ({ token: 'fake-token' }),
        }) as jest.Mock;

        const { getByText } = render(<AdminRegisterScreen />);
        fireEvent.press(getByText('Create Account'));

        await waitFor(() => {
            expect(mockReplace).toHaveBeenCalledWith('/profile');
        });
    });

    it('navigates back on Back press', () => {
        const { getByText } = render(<AdminRegisterScreen />);
        fireEvent.press(getByText('Back'));
        expect(mockBack).toHaveBeenCalled();
    });

    it('handles fetch error gracefully', async () => {
        global.fetch = jest.fn().mockRejectedValue(new Error('Network error')) as jest.Mock;
        const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

        const { getByText } = render(<AdminRegisterScreen />);
        fireEvent.press(getByText('Create Account'));

        await waitFor(() => {
            expect(errorSpy).toHaveBeenCalledWith('Error creating admin:', expect.any(Error));
        });
    });
});
