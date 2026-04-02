import { render, fireEvent } from "@testing-library/react-native";
import GuestProfile from "../app/profiles/GuestProfile";
import { useRouter } from "expo-router";

jest.mock("@react-native-async-storage/async-storage", () => ({
    __esModule: true,
    default: {
        removeItem: jest.fn(() => Promise.resolve()),
        getItem: jest.fn(() => Promise.resolve("fake-token")),
    },
}));

jest.mock("expo-router", () => ({
    __esModule: true,
    useRouter: () => ({
        push: jest.fn(),
        dismissAll: jest.fn(),
    }),
}));

describe("GuestProfile", () => {
  it("renders guest screen", () => {
    const { getByText } = render(<GuestProfile />);

    expect(getByText("Welcome Guest")).toBeTruthy();
  });

  it("navigates back on button press", () => {
    const router = useRouter();

    const { getByText } = render(<GuestProfile />);

    fireEvent.press(getByText("Return to Start Screen"));

    expect(router.dismissAll).toHaveBeenCalled();
  });
});