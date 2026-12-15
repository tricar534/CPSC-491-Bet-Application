
const { Timestamp } = require("firebase-admin/firestore");

const mockGet = jest.fn();
const mockParticipantsGet = jest.fn();

const mockParticipantsCollection = jest.fn(() => ({
    get: mockParticipantsGet,
}));

const mockDoc = jest.fn(() => ({
    get: mockGet,
    collection: mockParticipantsCollection,
}));

const mockCollection = jest.fn(() => ({
    doc: mockDoc,
}));

const mockGetUser = jest.fn();

jest.mock("../src/config/firebaseAdmin", () => ({
    db: {
        collection: (...args) => mockCollection(...args),
    },
    auth: {
        getUser: (...args) => mockGetUser(...args),
    },
}));

const {
    getBetById,
    getBetParticipantDisplayList,
} = require("../src/services/betService");

function fakeDoc(id, data, exists = true) {
    return { id, exists, data: () => data };
}

describe("getBetById service", () => {
    beforeEach(() => {
        mockCollection.mockClear();
        mockDoc.mockClear();
        mockGet.mockReset();
        mockGetUser.mockReset();
        mockParticipantsGet.mockReset();
        mockParticipantsCollection.mockClear();
    });

    // EXISTING TESTS

    it("looks up the bet by id in the bets collection", async () => {
        mockGet.mockResolvedValue(
            fakeDoc("bet-1", {
                title: "Test bet",
                creatorUid: "creator-uid",
            })
        );
        mockGetUser.mockResolvedValue({
            displayName: "Jordan Rivera",
        });

        await getBetById("bet-1");

        expect(mockCollection).toHaveBeenCalledWith("bets");
        expect(mockDoc).toHaveBeenCalledWith("bet-1");
    });

    it("serializes the doc, converts Timestamps to ISO strings, and adds creatorDisplayName", async () => {
        mockGet.mockResolvedValue(
            fakeDoc("bet-1", {
                title: "Will the Dodgers win on Friday?",
                description: "Friendly wager.",
                creatorUid: "creator-uid",
                visibility: "public",
                resolutionMethod: "external",
                status: "active",
                deadline: Timestamp.fromDate(
                    new Date("2026-07-01T00:00:00.000Z")
                ),
                outcomeDeadline: Timestamp.fromDate(
                    new Date("2026-07-02T00:00:00.000Z")
                ),
                createdAt: Timestamp.fromDate(
                    new Date("2026-01-01T00:00:00.000Z")
                ),
            })
        );

        mockGetUser.mockResolvedValue({
            displayName: "Jordan Rivera",
        });

        const bet = await getBetById("bet-1");

        expect(bet).toEqual({
            id: "bet-1",
            title: "Will the Dodgers win on Friday?",
            description: "Friendly wager.",
            creatorUid: "creator-uid",
            visibility: "public",
            resolutionMethod: "external",
            status: "active",
            deadline: "2026-07-01T00:00:00.000Z",
            outcomeDeadline: "2026-07-02T00:00:00.000Z",
            createdAt: "2026-01-01T00:00:00.000Z",
            creatorDisplayName: "Jordan Rivera",
        });

        expect(mockGetUser).toHaveBeenCalledWith("creator-uid");
    });

    it("returns null when the bet doesn't exist, without looking up a display name", async () => {
        mockGet.mockResolvedValue(
            fakeDoc("missing-id", undefined, false)
        );

        const bet = await getBetById("missing-id");

        expect(bet).toBeNull();
        expect(mockGetUser).not.toHaveBeenCalled();
    });

    it("sets creatorDisplayName to null when the user has no displayName set", async () => {
        mockGet.mockResolvedValue(
            fakeDoc("bet-1", {
                title: "Test bet",
                creatorUid: "creator-uid",
            })
        );
        mockGetUser.mockResolvedValue({
            displayName: undefined,
        });

        const bet = await getBetById("bet-1");

        expect(bet.creatorDisplayName).toBeNull();
    });

    it("sets creatorDisplayName to null (not email/uid) when auth.getUser rejects", async () => {
        mockGet.mockResolvedValue(
            fakeDoc("bet-1", {
                title: "Test bet",
                creatorUid: "creator-uid",
            })
        );
        mockGetUser.mockRejectedValue(
            new Error("user-not-found")
        );

        const consoleErrorSpy = jest
            .spyOn(console, "error")
            .mockImplementation(() => { });

        try {
            const bet = await getBetById("bet-1");

            expect(bet).toEqual(
                expect.objectContaining({
                    id: "bet-1",
                    creatorUid: "creator-uid",
                    creatorDisplayName: null,
                })
            );
        } finally {
            consoleErrorSpy.mockRestore();
        }
    });

    // SCRUM-118: NEW PRIVACY REGRESSION TESTS

    it("shows display names only for participants who opted in", async () => {
        mockParticipantsGet.mockResolvedValue({
            docs: [
                {
                    id: "alice-uid",
                    data: () => ({
                        side: "A",
                        shareDisplayName: true,
                        email: "alice@example.com",
                    }),
                },
                {
                    id: "bob-uid",
                    data: () => ({
                        side: "B",
                        shareDisplayName: false,
                    }),
                },
                {
                    id: "legacy-uid",
                    data: () => ({
                        side: "A",
                    }),
                },
            ],
        });

        mockGetUser.mockResolvedValue({
            displayName: "Alice",
            email: "alice@example.com",
        });

        const participants =
            await getBetParticipantDisplayList("bet-1");

        expect(participants).toEqual([
            { side: "A", displayName: "Alice" },
            { side: "B", displayName: null },
            { side: "A", displayName: null },
        ]);

        // Only opted-in users receive a Firebase name lookup.
        expect(mockGetUser).toHaveBeenCalledTimes(1);
        expect(mockGetUser).toHaveBeenCalledWith("alice-uid");

        // Never return Firebase UIDs or email addresses.
        const response = JSON.stringify(participants);

        expect(response).not.toContain("alice-uid");
        expect(response).not.toContain("bob-uid");
        expect(response).not.toContain("legacy-uid");
        expect(response).not.toContain("alice@example.com");
    });

    it("keeps opted-in participants anonymous if their account lookup fails", async () => {
        mockParticipantsGet.mockResolvedValue({
            docs: [
                {
                    id: "deleted-user-uid",
                    data: () => ({
                        side: "B",
                        shareDisplayName: true,
                    }),
                },
            ],
        });

        mockGetUser.mockRejectedValue(
            new Error("User not found")
        );

        const participants =
            await getBetParticipantDisplayList("bet-1");

        expect(participants).toEqual([
            { side: "B", displayName: null },
        ]);
    });
});
