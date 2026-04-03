import { render, fireEvent } from "@testing-library/react-native";
import GuestProfile from "../app/profiles/GuestProfile";

const mockDismissAll = jest.fn();
const mockPush = jest.fn();

jest.mock("@react-native-async-storage/async-storage", () => ({
    __esModule: true,
    default: {
        removeItem: jest.fn(() => Promise.resolve()),
        getItem: jest.fn(() => Promise.resolve("fake-token")),
    },
}));

jest.mock("expo-router", () => ({
    useRouter: () => ({
        push: jest.fn(),
        dismissAll: mockDismissAll,
    }),
}));

describe("GuestProfile", () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it("renders guest screen", () => {
        const { getByText } = render(<GuestProfile />);
        expect(getByText("Welcome Guest")).toBeTruthy();
    });

    it("navigates back on button press", () => {
        const { getByText } = render(<GuestProfile />);
        fireEvent.press(getByText("Return to Start Screen"));
        expect(mockDismissAll).toHaveBeenCalled();
    });
});