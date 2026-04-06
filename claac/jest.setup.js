import '@testing-library/jest-native/extend-expect';

global.__reanimatedWorkletInit = jest.fn();

jest.mock('react-native-reanimated', () =>
    require('react-native-reanimated/mock')
);

jest.mock('react-native/Libraries/Animated/NativeAnimatedHelper');