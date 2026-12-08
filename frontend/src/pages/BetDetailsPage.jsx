import { useEffect, useRef, useState } from "react";
import { Navigate, useParams, Link } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import { apiGet, ApiError } from "../services/apiClient";
import BetJoinSection from "../components/BetJoinSection";
import { outcomeForSide } from "../utils/betJoinEligibility";
import "./BetDetailsPage.css";

const RESOLUTION_METHOD_LABELS = {
    external: "External data",
    personal: "Personal confirmation",
};

function formatDeadline(dateString) {
    if (!dateString) {
        return "No deadline";
    }

    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) {
        return "No deadline";
    }

    return date.toLocaleString(undefined, {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
    });
}

function formatResolutionMethod(resolutionMethod) {
    return RESOLUTION_METHOD_LABELS[resolutionMethod] ?? resolutionMethod ?? "Unknown";
}

function BetDetailsPage() {
    const { loading: authLoading, isAuthenticated, uid, emailVerified } = useAuth();
    const { betId } = useParams();
    const [bet, setBet] = useState(null);
    const [viewerParticipation, setViewerParticipation] = useState(null);
    const [participants, setParticipants] = useState([]);
    const [fetching, setFetching] = useState(true);
    const [notFound, setNotFound] = useState(false);
    const [error, setError] = useState("");

    // The Bet the page is showing right now. A join or reload that finishes after the
    // user has moved to another Bet checks this, so it can't put the old Bet on screen.
    const betIdRef = useRef(betId);
    useEffect(() => {
        betIdRef.current = betId;
    }, [betId]);

    useEffect(() => {
        if (!isAuthenticated) {
            return;
        }

        // Ignore the response if the page unmounts before it arrives.
        let cancelled = false;

        async function loadBet() {
            setFetching(true);
            setNotFound(false);
            setError("");
            try {
                const data = await apiGet(`/bets/${betId}`);
                if (!cancelled) {
                    setBet(data?.bet ?? null);
                    setViewerParticipation(data?.viewerParticipation ?? null);
                    setParticipants(Array.isArray(data?.participants) ? data.participants : []);
                }
            } catch (err) {
                if (cancelled) {
                    return;
                }
                if (err instanceof ApiError && err.status === 404) {
                    setNotFound(true);
                } else {
                    console.error("Failed to load bet: ", err);
                    setError("Unable to load this bet. Please try again later.");
                }
            } finally {
                if (!cancelled) {
                    setFetching(false);
                }
            }
        }

        loadBet();

        return () => {
            cancelled = true;
        };
    }, [isAuthenticated, betId]);

    function handleJoined(data) {
        if (data?.bet?.id !== betIdRef.current) {
            return;
        }

        setBet(data.bet);
        setViewerParticipation(data?.viewerParticipation ?? null);
        setParticipants([]);

        // Retrieve the updated participant list after joining.
        void refreshBet();
    }

    // Reloads the Bet without the loading screen, for example after the server says the
    // user already joined (in another tab, or a double submit), so the page shows their
    // side and the current participant count.
    async function refreshBet() {
        const requestedBetId = betIdRef.current;
        try {
            const data = await apiGet(`/bets/${requestedBetId}`);
            if (betIdRef.current === requestedBetId) {
                setBet(data?.bet ?? null);
                setViewerParticipation(data?.viewerParticipation ?? null);
                setParticipants(Array.isArray(data?.participants) ? data.participants : []);
            }
        } catch (err) {
            // The "already joined" message stays on screen, so there's nothing else to show.
            console.error("Failed to reload bet: ", err);
        }
    }

    if (authLoading) {
        return <p>Loading...</p>;
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    let content;
    if (fetching) {
        content = <p>Loading bet...</p>;
    } else if (notFound) {
        content = <p>This bet doesn&apos;t exist.</p>;
    } else if (error) {
        content = <p role="alert">{error}</p>;
    } else if (bet) {
        content = (
            <section className="bet-details-card">
                <h1 className="bet-details-title">{bet.title}</h1>
                <dl className="bet-details-list">
                    <div className="bet-details-row">
                        <dt>Description</dt>
                        <dd>{bet.description || "No description"}</dd>
                    </div>
                    <div className="bet-details-row">
                        <dt>Outcome A</dt>
                        <dd>{outcomeForSide(bet, "A")}</dd>
                    </div>
                    <div className="bet-details-row">
                        <dt>Outcome B</dt>
                        <dd>{outcomeForSide(bet, "B")}</dd>
                    </div>
                    <div className="bet-details-row">
                        <dt>Creator</dt>
                        <dd>{bet.creatorDisplayName ?? "Unknown"}</dd>
                    </div>
                    <div className="bet-details-row">
                        <dt>Deadline</dt>
                        <dd>{formatDeadline(bet.deadline)}</dd>
                    </div>
                    <div className="bet-details-row">
                        <dt>Visibility</dt>
                        <dd>{bet.visibility}</dd>
                    </div>
                    <div className="bet-details-row">
                        <dt>Resolution Method</dt>
                        <dd>{formatResolutionMethod(bet.resolutionMethod)}</dd>
                    </div>
                    <div className="bet-details-row">
                        <dt>Status</dt>
                        <dd>{bet.status}</dd>
                    </div>
                    <div className="bet-details-row">
                        <dt>Participants</dt>
                        <dd>{bet.participantCount ?? 0}</dd>
                    </div>
                </dl>

                {viewerParticipation && (
                    <div className="bet-participants">
                        <h2>Bet Participants</h2>

                        {["A", "B"].map((side) => {
                            const people = participants.filter(
                                (person) => person.side === side
                            );

                            const count = side === "A"
                                ? bet.sideACount
                                : bet.sideBCount;

                            return (
                                <div key={side} className="bet-participants-side">
                                    <h3>
                                        {outcomeForSide(bet, side)}
                                        {" — "}
                                        {count ?? 0} joined
                                    </h3>

                                    {people.length > 0 ? (
                                        <ul>
                                            {people.map((person, index) => (
                                                <li key={`${side}-${index}`}>
                                                    {typeof person.displayName === "string" &&
                                                        person.displayName.trim()
                                                        ? person.displayName
                                                        : "Anonymous participant"}
                                                </li>
                                            ))}
                                        </ul>
                                    ) : (
                                        <p>Participant details unavailable.</p>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}

            </section>
        );
    }

    return (
        <div className="bet-details-page">
            <main className="bet-details-main">
                {content}
                {bet && !fetching && !notFound && !error && (
                    <BetJoinSection
                        bet={bet}
                        viewerParticipation={viewerParticipation}
                        uid={uid}
                        emailVerified={emailVerified}
                        onJoined={handleJoined}
                        onAlreadyJoined={refreshBet}
                    />
                )}
                <p className="bet-details-back"><Link to="/home">Back to Home</Link></p>
            </main>
        </div>
    );
}

export default BetDetailsPage;
