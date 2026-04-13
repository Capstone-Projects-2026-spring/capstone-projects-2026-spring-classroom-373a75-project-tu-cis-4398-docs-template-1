import { render, fireEvent, waitFor } from "@testing-library/react-native";
import AdminProfile from "../app/profiles/AdminProfile";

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
        push: mockPush,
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
        expect(getByText("Email: admin@test.com")).toBeTruthy();
        expect(getByText("Administrator Dashboard")).toBeTruthy();
        expect(getByText("Logout")).toBeTruthy();
        expect(getByText("Child Management")).toBeTruthy();
        expect(getByText("No children registered to account yet.")).toBeTruthy();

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

    it("shows selected child actions when selectedChild prop is set", () => {
        const { getByText } = render(
            <AdminProfile
                user={user}
                selectedChild={{ id: 1, username: "Child1" }}
                setSelectedChild={mockSetChild}
                setUser={mockSetUser}
            />
        );

        expect(getByText("Selected Child: Child1")).toBeTruthy();
        expect(getByText("Edit Child Interests")).toBeTruthy();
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

    it("handles deselection of child", async () => {
        const { getByText } = render(
            <AdminProfile
                user={user}
                selectedChild={{ id: 1, username: "Child1" }}
                setSelectedChild={mockSetChild}
                setUser={mockSetUser}
            />
        );

        fireEvent.press(getByText("Clear Selection"));

        expect(mockSetChild).toHaveBeenCalledWith(null);
    });

    it("navigates to Edit Child Interests screen", async () => {
        const { getByText } = render(<AdminProfile
                user={user}
                selectedChild={{ id: 1, username: "Child1" }}
                setSelectedChild={mockSetChild}
                setUser={mockSetUser}
            />
        );

        fireEvent.press(getByText("Edit Child Interests"));

        expect(mockPush).toHaveBeenCalledWith({"params": {"childId": 1}, "pathname": "/childManage/ChildInterests"});

    });

    it ("navigates to Add Student Account screen", async () => {
        const { getByText } = render(
            <AdminProfile
                user={user}
                selectedChild={null}
                setSelectedChild={mockSetChild}
                setUser={mockSetUser}
            />
        );

        fireEvent.press(getByText("Add Student Account"));
        
        expect(mockPush).toHaveBeenCalledWith({"params": {"adminId": 1}, "pathname": "/registration/childReg"});
    });

    it("handles fetch error gracefully", async () => {
        global.fetch = jest.fn().mockRejectedValue(new Error("Network error"));
        const errorSpy = jest.spyOn(console, "error").mockImplementation(() => {});

        render(
            <AdminProfile
                user={user}
                selectedChild={null}
                setSelectedChild={mockSetChild}
                setUser={mockSetUser}
            />
        );

        await waitFor(() => {
            expect(errorSpy).toHaveBeenCalledWith("Error fetching children:", expect.any(Error));
        });
    });
});