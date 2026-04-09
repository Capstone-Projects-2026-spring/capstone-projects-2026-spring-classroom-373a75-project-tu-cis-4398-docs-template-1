import { render, fireEvent, waitFor } from "@testing-library/react-native";
import ChildInterests from "../app/childManage/ChildInterests";

const mockBack = jest.fn();

jest.mock("expo-router", () => ({
    router: {
        back: mockBack,
    },
    useRouter: () => ({
        push: jest.fn(),
        back: mockBack,
    }),
    useLocalSearchParams: () => ({ childId: "1" }),
}));

describe("ChildInterests", () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it("renders title and default state", () => {
        const { getByText } = render(<ChildInterests initialInterests = {[]} onSave = {() => {}} />);

        expect(getByText("Preset User Interests")).toBeTruthy();
        expect(getByText("None")).toBeTruthy();
    });

    it("renders initial interests correctly", () => {
        const { getByText } = render(
            <ChildInterests initialInterests={["cat", "dog"]} onSave={() => {}} />
        );

        expect(getByText("cat")).toBeTruthy();
        expect(getByText("dog")).toBeTruthy();

        expect(getByText("• cat")).toBeTruthy();
        expect(getByText("• kitten")).toBeTruthy();
        expect(getByText("• dog")).toBeTruthy();
        expect(getByText("• puppy")).toBeTruthy();
    });

    it("toggles an interest when pressed", () => {
        const { getByText } = render(<ChildInterests initialInterests={[]} onSave={() => {}} />);

        const catButton = getByText("cat");

        fireEvent.press(catButton);

        expect(getByText("• cat")).toBeTruthy();
    });

    it("calls onSave with correct data", async () => {
        global.fetch = jest.fn().mockResolvedValue({
            ok: true,
            json: async () => ({ success: true }),
        }) as jest.Mock;

        const saveMock = jest.fn();

        const { getByText } = render(
            <ChildInterests initialInterests={["cat"]} onSave={saveMock} />
        );

        fireEvent.press(getByText("Save"));

        await waitFor(() => {
            expect(saveMock).toHaveBeenCalledWith({
                interests: ["cat"],
                preferredWords: expect.arrayContaining(["cat", "kitten"]),
            });
        });
    });

    it("navigates back when back button is pressed", () => {
        const { getByText } = render(<ChildInterests initialInterests={[]} onSave={() => {}} />);

        fireEvent.press(getByText("Back"));

        expect(mockBack).toHaveBeenCalled();
    });
});