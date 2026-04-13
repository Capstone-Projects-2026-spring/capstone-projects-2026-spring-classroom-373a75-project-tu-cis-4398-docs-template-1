import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import LoginScreen from '../login';

// Mock expo-router
jest.mock('expo-router', () => ({
  useRouter: () => ({
    replace: mockReplace,
    back: mockBack,
  }),
}));

const mockReplace = jest.fn();
const mockBack = jest.fn();

// Mock AsyncStorage
jest.mock('@react-native-async-storage/async-storage', () => ({
  setItem: jest.fn(),
  getItem: jest.fn(),
}));

import AsyncStorage from '@react-native-async-storage/async-storage';

describe('LoginScreen', () => {

  beforeEach(() => {
    jest.clearAllMocks();
    global.alert = jest.fn();
  });

  it('renders all inputs and buttons', () => {
    const { getByTestId } = render(<LoginScreen />);
    expect(getByTestId('login-email-input')).toBeTruthy();
    expect(getByTestId('login-password-input')).toBeTruthy();
    expect(getByTestId('login-button')).toBeTruthy();
    expect(getByTestId('login-register-button')).toBeTruthy();
  });

  it('logs in successfully and navigates to profile', async () => {
    global.fetch = jest.fn(() => Promise.resolve({
      json: () => Promise.resolve({ token: 'abc123' }),
    })) as jest.Mock;

    const { getByTestId } = render(<LoginScreen />);

    fireEvent.changeText(getByTestId('login-email-input'), 'test@test.com');
    fireEvent.changeText(getByTestId('login-password-input'), 'password123');
    fireEvent.press(getByTestId('login-button'));

    await waitFor(() => {
      expect(AsyncStorage.setItem).toHaveBeenCalledWith('token', 'abc123');
    });
  });

  it('shows alert on invalid login', async () => {
    global.fetch = jest.fn(() => Promise.resolve({
      json: () => Promise.resolve({ detail: 'Invalid credentials' }),
    })) as jest.Mock;

    const { getByTestId } = render(<LoginScreen />);

    fireEvent.press(getByTestId('login-button'));

    await waitFor(() => {
      expect(global.alert).toHaveBeenCalledWith('Invalid login');
    });
  });

  it('handles fetch error gracefully', async () => {
    global.fetch = jest.fn(() => Promise.reject(new Error('Network error'))) as jest.Mock;
    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

    const { getByTestId } = render(<LoginScreen />);
    fireEvent.press(getByTestId('login-button'));

    await waitFor(() => {
      expect(errorSpy).toHaveBeenCalledWith('Login error:', expect.any(Error));
    });
  });

  it('navigates to registration screen on Register button press', () => {
    const { getByText } = render(<LoginScreen />);
    fireEvent.press(getByText("Don't have an account? Register"));
    expect(mockReplace).toHaveBeenCalledWith("/registration/adminReg");
    
  });

  it('navigates back to index screen on Back button press', () => {
    const { getByText } = render(<LoginScreen />);
    fireEvent.press(getByText('Back'));
    expect(mockBack).toHaveBeenCalled();
  });

});