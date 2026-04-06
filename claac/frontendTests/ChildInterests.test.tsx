import { render, fireEvent } from "@testing-library/react-native";
import ChildInterests from "../app/childManage/ChildInterests";

const backMock = jest.fn();

jest.mock("expo-router", () => ({
    router: {
        back: backMock,
    },
    useRouter: () => ({
        push: jest.fn(),
    }),
}));

describe("ChildInterests", () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it("renders title and default state", () => {
        const { getByText } = render(<ChildInterests />);

        expect(getByText("Child Interests")).toBeTruthy();
        expect(getByText("None")).toBeTruthy();
    });

    it("renders initial interests correctly", () => {
        const { getByText } = render(
            <ChildInterests initialInterests={["cat", "dog"]} />
        );

        expect(getByText("cat")).toBeTruthy();
        expect(getByText("dog")).toBeTruthy();

        expect(getByText("• cat")).toBeTruthy();
        expect(getByText("• kitten")).toBeTruthy();
        expect(getByText("• dog")).toBeTruthy();
        expect(getByText("• puppy")).toBeTruthy();
    });

    it("toggles an interest when pressed", () => {
        const { getByText } = render(<ChildInterests />);

        const catButton = getByText("cat");

        fireEvent.press(catButton);

        expect(getByText("• cat")).toBeTruthy();
    });

    it("calls onSave with correct data", () => {
        const saveMock = jest.fn();

        const { getByText } = render(
            <ChildInterests initialInterests={["cat"]} onSave={saveMock} />
        );

        fireEvent.press(getByText("Save"));

        expect(saveMock).toHaveBeenCalledWith({
            interests: ["cat"],
            preferredWords: expect.arrayContaining(["cat", "kitten"]),
        });
    });

    it("navigates back when back button is pressed", () => {
        const { getByText } = render(<ChildInterests />);

        fireEvent.press(getByText("Back to Profile Page"));

        expect(backMock).toHaveBeenCalled();
    });
});