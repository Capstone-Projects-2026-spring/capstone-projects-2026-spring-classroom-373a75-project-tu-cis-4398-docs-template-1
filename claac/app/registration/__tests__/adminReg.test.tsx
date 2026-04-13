import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import AdminRegisterScreen from '../adminReg';

const mockReplace = jest.fn();
const mockBack = jest.fn();
const mockAlert = jest.fn()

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
    global.alert = mockAlert;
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

        const { getByPlaceholderText, getByText } = render(<AdminRegisterScreen />);
        fireEvent.changeText(getByPlaceholderText('Full Name'), 'Test Admin');
        fireEvent.changeText(getByPlaceholderText('Email'), 'admin@test.com');
        fireEvent.changeText(getByPlaceholderText('Password'), 'password123');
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

        const { getByPlaceholderText, getByText } = render(<AdminRegisterScreen />);
        fireEvent.changeText(getByPlaceholderText('Full Name'), 'Test Admin');
        fireEvent.changeText(getByPlaceholderText('Email'), 'admin@test.com');
        fireEvent.changeText(getByPlaceholderText('Password'), 'password123');
        fireEvent.press(getByText('Create Account'));

        await waitFor(() => {
            expect(errorSpy).toHaveBeenCalledWith('Error creating admin:', expect.any(Error));
        });
    });


    it.each([
        {name: 'empty username', form: { username: '', email: 'admin@test.com', password: 'password123' }, alertMessage: 'Username cannot be empty' },
        {name: 'invalid email', form: { username: 'Test Admin', email: 'invalid-email', password: 'password123' }, alertMessage: 'Invalid email format'},
        {name: 'invalid password', form: { username: 'Test Admin', email: 'admin@test.com', password: 'short' }, alertMessage: 'Password must be 8-24 characters and include letters and numbers'},
        {name: 'empty username and invalid email', form: { username: '', email: 'invalid-email', password: 'password123' }, alertMessage: 'Invalid email format and username cannot be empty'},
        {name: 'empty username and invalid password', form: { username: '', email: 'admin@test.com', password: 'short' }, alertMessage: 'Password must be 8-24 characters and include letters and numbers, and username cannot be empty'},
        {name: 'invalid email and password', form: { username: 'Test Admin', email: 'invalid-email', password: 'short' }, alertMessage: 'Invalid email format and password must be 8-24 characters and include letters and numbers'},
        {name: 'all invalid', form: { username: '', email: 'invalid-email', password: 'short' }, alertMessage: 'Invalid email format, password must be 8-24 characters and include letters and numbers, and username cannot be empty'},
    ])
    ('shows alert for $name', async ({ form, alertMessage }) => {
        const { getByPlaceholderText, getByText } = render(<AdminRegisterScreen />);

        fireEvent.changeText(getByPlaceholderText('Full Name'), form.username);
        fireEvent.changeText(getByPlaceholderText('Email'), form.email);
        fireEvent.changeText(getByPlaceholderText('Password'), form.password);
        fireEvent.press(getByText('Create Account'));

        await waitFor(() => {
            expect(mockAlert).toHaveBeenCalledWith(alertMessage);
        });
    });

    it("shows validation errors on input focus", async () => {
        const { getByPlaceholderText, getByText } = render(<AdminRegisterScreen />);

        fireEvent(getByPlaceholderText('Full Name'), 'focus');
        fireEvent(getByPlaceholderText('Email'), 'focus');
        fireEvent(getByPlaceholderText('Password'), 'focus');
        fireEvent.changeText(getByPlaceholderText('Email'), "invalid");
        fireEvent.changeText(getByPlaceholderText('Password'), "short");
        
        await waitFor(() => {
            expect(getByText('Username cannot be empty')).toBeTruthy();
            expect(getByText('Invalid email format')).toBeTruthy();
            expect(getByText('Password must be 8-24 characters and include letters and numbers')).toBeTruthy();
        });
    });

    it('handles non-ok registration response without navigating', async () => {
            global.fetch = jest.fn()
                .mockResolvedValueOnce({ ok: true, json: async () => [] })
                .mockResolvedValueOnce({ ok: false, json: async () => ({ detail: 'Error creating admin' }) }) as jest.Mock;
            const logSpy = jest.spyOn(console, 'log').mockImplementation(() => {});
    
            const { getByPlaceholderText, getByText } = render(<AdminRegisterScreen />);
            fireEvent.changeText(getByPlaceholderText('Full Name'), 'Test Admin');
            fireEvent.changeText(getByPlaceholderText('Email'), 'admin@test.com');
            fireEvent.changeText(getByPlaceholderText('Password'), 'password123');
            fireEvent.press(getByText('Create Account'));
    
            await waitFor(() => {
                expect(logSpy).toHaveBeenCalledWith("SERVER RESPONSE:", []);
                expect(logSpy).toHaveBeenCalledWith("Registration error:", []);
            });
    
            expect(mockReplace).not.toHaveBeenCalled();
        });
});
