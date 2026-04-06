import { render, fireEvent, waitFor } from "@testing-library/react-native";
import AdminProfile from "../app/profiles/AdminProfile";

const mockDismissAll = jest.fn();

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

beforeEach(() => {
    jest.clearAllMocks();

    global.fetch = jest.fn().mockResolvedValue({
        ok: true,
        json: async () => [
            { id: 1, username: "Child1" },
            { id: 2, username: "Child2" },
        ],
    });
});

describe("AdminProfile", () => {
    const mockSetChild = jest.fn();
    const mockSetUser = jest.fn();

    const user = {
        id: 1,
        username: "Admin",
        role: "admin",
        email: "admin@test.com",
    };

    it("renders user info", () => {
        const { getByText } = render(
            <AdminProfile
                user={user}
                selectedChild={null}
                setSelectedChild={mockSetChild}
                setUser={mockSetUser}
            />
        );

        expect(getByText("Name: Admin")).toBeTruthy();
        expect(getByText("Role: admin")).toBeTruthy();
    });

    it("loads and displays children", async () => {
        const { findByText } = render(
            <AdminProfile
                user={user}
                selectedChild={null}
                setSelectedChild={mockSetChild}
                setUser={mockSetUser}
            />
        );

        expect(await findByText("Child1")).toBeTruthy();
        expect(await findByText("Child2")).toBeTruthy();
    });

    it("selects a child when pressed", async () => {
        const { findByText } = render(
            <AdminProfile
                user={user}
                selectedChild={null}
                setSelectedChild={mockSetChild}
                setUser={mockSetUser}
            />
        );

        fireEvent.press(await findByText("Child1"));

        expect(mockSetChild).toHaveBeenCalledWith({
            id: 1,
            username: "Child1",
        });
    });

    it("logs out correctly", async () => {
        const { getByText } = render(
            <AdminProfile
                user={user}
                selectedChild={null}
                setSelectedChild={mockSetChild}
                setUser={mockSetUser}
            />
        );

        fireEvent.press(getByText("Logout"));

        await waitFor(() => {
            expect(mockSetChild).toHaveBeenCalledWith(null);
            expect(mockSetUser).toHaveBeenCalledWith(null);
        });
    });
});