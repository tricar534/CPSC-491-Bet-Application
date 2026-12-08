
import { useEffect, useState } from "react";
import { Navigate, Link } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import { fetchPublicBets } from "../services/betService";
import "./ProfilePage.css";
import "./BetsListPage.css";

function formatDeadline(deadline) {
    const date = new Date(deadline);
    return Number.isNaN(date.getTime()) ? deadline : date.toLocaleString();
}

function BetsListPage() {
    const { loading: authLoading, isAuthenticated } = useAuth();
    const [bets, setBets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [searchQuery, setSearchQuery] = useState("");

    useEffect(() => {
        if (!isAuthenticated) {
            return;
        }

        let cancelled = false;

        async function loadBets() {
            setLoading(true);
            setError("");
            try {
                const publicBets = await fetchPublicBets();
                if (!cancelled) {
                    setBets(publicBets);
                }
            } catch (err) {
                console.error("Failed to load public bets: ", err);
                if (!cancelled) {
                    setError("Unable to load bets. Please try again.");
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        loadBets();

        return () => {
            cancelled = true;
        };
    }, [isAuthenticated]);

    const normalizedQuery = searchQuery.trim().toLowerCase();

    const filteredBets = bets.filter((bet) =>
        (bet.title ?? "").toLowerCase().includes(normalizedQuery)
    );

    if (authLoading) {
        return <p>Loading...</p>;
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    return (
        <div>
            <h1>Public Bets</h1>

            {/* Back to Home navigation */}
            <div className="public-bets-navigation">
                <Link
                    to="/home"
                    className="profile-button profile-button-secondary"
                >
                    Back to Home
                </Link>
            </div>

            {/* Preserve mutually exclusive loading, error, and empty states. */}
            {loading ? (
                <p>Loading bets...</p>
            ) : error ? (
                <p role="alert">{error}</p>
            ) : bets.length === 0 ? (
                <p>No public bets yet.</p>
            ) : (
                <>
                    <div className="public-bets-search">
                        <label htmlFor="public-bets-search">
                            Search public bets
                        </label>

                        <div className="public-bets-search-controls">
                            <input
                                id="public-bets-search"
                                type="search"
                                placeholder="Search by bet title..."
                                value={searchQuery}
                                onChange={(event) =>
                                    setSearchQuery(event.target.value)
                                }
                            />

                            {searchQuery !== "" && (
                                <button
                                    type="button"
                                    className="profile-button profile-button-secondary"
                                    onClick={() => setSearchQuery("")}
                                >
                                    Clear search
                                </button>
                            )}
                        </div>

                        <p
                            className="public-bets-search-count"
                            role="status"
                        >
                            Showing {filteredBets.length} of {bets.length} public bets
                        </p>
                    </div>

                    {filteredBets.length === 0 ? (
                        <p>No public bets match your search.</p>
                    ) : (
                        <table className="public-bets-table">
                            <thead>
                                <tr>
                                    <th>Title</th>
                                    <th>Deadline</th>
                                    <th>Visibility</th>
                                    <th>Status</th>
                                    <th>Creator</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredBets.map((bet) => (
                                    <tr key={bet.id}>
                                        <td>
                                            <Link to={`/bets/${bet.id}`}>
                                                {bet.title}
                                            </Link>
                                        </td>
                                        <td>{formatDeadline(bet.deadline)}</td>
                                        <td>{bet.visibility}</td>
                                        <td>{bet.status}</td>
                                        <td>{bet.creatorUid}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </>
            )}
        </div>
    );
}

export default BetsListPage;
