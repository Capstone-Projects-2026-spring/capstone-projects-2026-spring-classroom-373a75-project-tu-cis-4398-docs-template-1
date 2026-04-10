import { render, fireEvent, waitFor } from "@testing-library/react-native";
import ChildInterests from "../app/childManage/ChildInterests";

const mockBack = jest.fn();
const mockSave = jest.fn();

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
        global.alert = jest.fn();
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

    it("removes an already selected interest when pressed again", () => {
        const { getByText, queryByText } = render(
            <ChildInterests initialInterests={["cat"]} onSave={() => {}} />
        );

        fireEvent.press(getByText("cat"));

        expect(queryByText("• cat")).toBeNull();
        expect(queryByText("• kitten")).toBeNull();
        expect(getByText("None")).toBeTruthy();
    });

    it("calls onSave with correct data", async () => {
        global.fetch = jest.fn().mockResolvedValue({
            ok: true,
            json: async () => ({ success: true }),
        }) as jest.Mock;

        const { getByText } = render(
            <ChildInterests initialInterests={["cat"]} onSave={mockSave} />
        );

        fireEvent.press(getByText("Save"));

        await waitFor(() => {
            expect(mockSave).toHaveBeenCalledWith({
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

    it('save words error handle gracefully', async () => {
        global.fetch = jest.fn().mockResolvedValue({
            ok: false,
            json: async () => ({ detail: 'Error saving interests' }),
        }) as jest.Mock;
        const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

        const { getByText } = render(<ChildInterests initialInterests={[]} onSave={mockSave} />);
        fireEvent.press(getByText("Save"));

        await waitFor(() => {
            expect(errorSpy).toHaveBeenCalledWith('Failed to save preferred words:', { detail: 'Error saving interests' });
            expect(global.alert).toHaveBeenCalledWith('Failed to save preferred words. Please try again.');
        });
    });

    it('handles thrown save error gracefully', async () => {
        global.fetch = jest.fn().mockRejectedValue(new Error('Network error')) as jest.Mock;
        const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

        const { getByText } = render(<ChildInterests initialInterests={[]} onSave={mockSave} />);
        fireEvent.press(getByText('Save'));

        await waitFor(() => {
            expect(errorSpy).toHaveBeenCalledWith('Error saving interests:', expect.any(Error));
            expect(global.alert).toHaveBeenCalledWith("An error occurred while saving your preferences. We're very sorry.");
        });
    });

    it("shows None when initialInterests is empty", () => {
        const { getByText, queryByText } = render(
        <ChildInterests initialInterests={[]} onSave={mockSave} />
        );

        expect(getByText("None")).toBeTruthy();
        expect(queryByText("• cat")).toBeNull();
    });


    it("ignores unknown interests when building preferred words", () => {
        const { getByText, queryByText } = render(<ChildInterests initialInterests={["unknown-interest"]} onSave={mockSave} />);
        expect(getByText("None")).toBeTruthy();
        expect(queryByText("• unknown-interest")).toBeNull();
    });

});