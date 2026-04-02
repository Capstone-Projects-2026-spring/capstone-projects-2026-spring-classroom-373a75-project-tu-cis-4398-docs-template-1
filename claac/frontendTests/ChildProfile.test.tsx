import { render, fireEvent } from "@testing-library/react-native";
import ChildProfile from "../app/profiles/ChildProfile";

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

describe("ChildProfile", () => {
    it("shows message when no child selected", () => {
        const { getByText } = render(
            <ChildProfile user={{ username: "admin", role: "admin" }} selectedChild={null} />
        );

        expect(getByText("No child selected")).toBeTruthy();
    });

    it("renders selected child info", () => {
        const { getByText } = render(
            <ChildProfile
                user={{ username: "admin", role: "admin" }}
                selectedChild={{ username: "Kid1" }}
            />
        );

        expect(getByText("Kid1's Profile")).toBeTruthy();
    });
});