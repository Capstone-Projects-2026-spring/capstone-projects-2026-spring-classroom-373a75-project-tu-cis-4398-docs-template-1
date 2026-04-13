import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import ChildRegisterScreen from '../childReg';

const mockReplace = jest.fn();
const mockBack = jest.fn();
let mockParams: Record<string, any> = {};

jest.mock('@react-native-async-storage/async-storage', () => ({
    __esModule: true,
    default: {
        setItem: jest.fn(() => Promise.resolve()),
    },
}));

jest.mock('expo-router', () => ({
    useRouter: () => ({
        replace: mockReplace,
        back: mockBack,
    }),
    useLocalSearchParams: () => mockParams,
}));

beforeEach(() => {
    jest.clearAllMocks();
    mockParams = {};
    global.fetch = jest.fn().mockResolvedValue({
        ok: true,
        json: async () => [],
    }) as jest.Mock;
});

describe('ChildRegisterScreen', () => {
    it('renders the form', () => {
        const { getByText, getByPlaceholderText } = render(<ChildRegisterScreen />);
        expect(getByText('Create Child Account')).toBeTruthy();
        expect(getByPlaceholderText('Child Name')).toBeTruthy();
        expect(getByText('Create Account')).toBeTruthy();
    });

    it('fetches admins on mount', async () => {
        render(<ChildRegisterScreen />);
        await waitFor(() => {
            expect(global.fetch).toHaveBeenCalledWith(
                expect.stringContaining('/api/admins/')
            );
        });
    });

    it('navigates back on Back press', () => {
        const { getByText } = render(<ChildRegisterScreen />);
        fireEvent.press(getByText('Back'));
        expect(mockBack).toHaveBeenCalled();
    });

    it('submits form on Create Account press', async () => {
        global.fetch = jest.fn()
            .mockResolvedValueOnce({ ok: true, json: async () => [] })
            .mockResolvedValueOnce({ ok: true, json: async () => ({ user: { id: 1 } }) }) as jest.Mock;

        const { getByPlaceholderText, getByText } = render(<ChildRegisterScreen />);
        fireEvent.changeText(getByPlaceholderText('Child Name'), 'Test Child');
        fireEvent.press(getByText('Create Account'));

        await waitFor(() => {
            expect(global.fetch).toHaveBeenCalledWith(
                expect.stringContaining('/api/register/child/'),
                expect.objectContaining({ method: 'POST' })
            );
        });
    });

    it('handles fetch error gracefully', async () => {
        global.fetch = jest.fn()
            .mockResolvedValueOnce({ ok: true, json: async () => [] })
            .mockRejectedValueOnce(new Error('Network error')) as jest.Mock;
        const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

        const { getByText } = render(<ChildRegisterScreen />);
        fireEvent.press(getByText('Create Account'));

        await waitFor(() => {
            expect(errorSpy).toHaveBeenCalledWith('Error creating child:', expect.any(Error));
        });
    });

    it('uses adminId from params as guardian_id in child registration body', async () => {
        mockParams = { adminId: '42' };
        global.fetch = jest.fn()
            .mockResolvedValueOnce({ ok: true, json: async () => [] })
            .mockResolvedValueOnce({ ok: true, json: async () => ({ user: { id: 1 } }) }) as jest.Mock;

        const { getByPlaceholderText, getByText } = render(<ChildRegisterScreen />);
        fireEvent.changeText(getByPlaceholderText('Child Name'), 'Test Child');
        fireEvent.press(getByText('Create Account'));

        await waitFor(() => {
            expect(global.fetch).toHaveBeenNthCalledWith(
                2,
                expect.stringContaining('/api/register/child/'),
                expect.objectContaining({
                    method: 'POST',
                    body: JSON.stringify({
                        username: 'Test Child',
                        guardian_id: '42',
                        role: 'child',
                    }),
                })
            );
        });
    });

    it('uses first adminId when params.adminId is an array', async () => {
        mockParams = { adminId: ['7', '8'] };
        global.fetch = jest.fn()
            .mockResolvedValueOnce({ ok: true, json: async () => [] })
            .mockResolvedValueOnce({ ok: true, json: async () => ({ user: { id: 1 } }) }) as jest.Mock;

        const { getByPlaceholderText, getByText } = render(<ChildRegisterScreen />);
        fireEvent.changeText(getByPlaceholderText('Child Name'), 'Test Child');
        fireEvent.press(getByText('Create Account'));

        await waitFor(() => {
            expect(global.fetch).toHaveBeenNthCalledWith(
                2,
                expect.stringContaining('/api/register/child/'),
                expect.objectContaining({
                    method: 'POST',
                    body: JSON.stringify({
                        username: 'Test Child',
                        guardian_id: '7',
                        role: 'child',
                    }),
                })
            );
        });
    });

    it('handles non-ok registration response without navigating', async () => {
        global.fetch = jest.fn()
            .mockResolvedValueOnce({ ok: true, json: async () => [] })
            .mockResolvedValueOnce({ ok: false, json: async () => ({ detail: 'Error creating child' }) }) as jest.Mock;
        const logSpy = jest.spyOn(console, 'log').mockImplementation(() => {});

        const { getByPlaceholderText, getByText } = render(<ChildRegisterScreen />);
        fireEvent.changeText(getByPlaceholderText('Child Name'), 'Test Child');
        fireEvent.press(getByText('Create Account'));

        await waitFor(() => {
            expect(logSpy).toHaveBeenCalledWith('Registration error:', { detail: 'Error creating child' });
        });

        expect(mockReplace).not.toHaveBeenCalled();
    });
});
