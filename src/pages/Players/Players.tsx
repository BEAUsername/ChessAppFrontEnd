import { useEffect, useState } from "react";
import type { playerTypes } from "../../types/playerTypes";
import { getPlayerPage } from "../../services/playerService";
import "./Players.css";

function Players() {
    const [players, setPlayers] = useState<playerTypes[]>([]);
    const [page, setPage] = useState(0);
    const [size, setSize] = useState(20);
    const [totalPages, setTotalPages] = useState(0);
    const [totalElements, setTotalElements] = useState(0);
    const [search, setSearch] = useState("");
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const controller = new AbortController();

        // wait until the typing stops for 300ms before asking the back end
        const timer = setTimeout(() => {
            getPlayerPage(page, search, controller.signal)
                .then((result) => {
                    setPlayers(result.players);
                    setPage(result.page);
                    setSize(result.size);
                    setTotalPages(result.totalPages);
                    setTotalElements(result.totalElements);
                    setError(null);
                })
                .catch((err: Error) => {
                    if (err.name !== "AbortError") {
                        setError(err.message);
                    }
                });
        }, 300);

        // runs before the next search: stop the waiting timer and cancel a request already on its way
        return () => {
            clearTimeout(timer);
            controller.abort();
        };
    }, [page, search]);

    function handleSearchChange(text: string) {
        setSearch(text);
        setPage(0);
    }

    return (
        <div>
            <h1>Players</h1>

            <div className="players-content">
                <input
                    type="text"
                    placeholder="Search username..."
                    value={search}
                    onChange={(event) => handleSearchChange(event.target.value)}
                />

                <p className="players-count">{totalElements} players</p>

                {error && <p>{error}</p>}

                <table>
                    <thead>
                    <tr>
                        <th>{search ? "#" : "Rank"}</th>
                        <th>Username</th>
                        <th>Wins</th>
                        <th>Losses</th>
                        <th>Draws</th>
                        <th>Win %</th>
                    </tr>
                    </thead>
                    <tbody>
                    {players.map((player, index) => (
                        <tr key={player.id}>
                            <td>{page * size + index + 1}</td>
                            <td>{player.username}</td>
                            <td>{player.wins}</td>
                            <td>{player.losses}</td>
                            <td>{player.draws}</td>
                            <td>{player.winPercentage}%</td>
                        </tr>
                    ))}
                    </tbody>
                </table>

                <div className="pagination">
                    <button onClick={() => setPage(page - 1)} disabled={page === 0}>
                        Previous
                    </button>
                    <span>Page {page + 1} of {Math.max(totalPages, 1)}</span>
                    <button onClick={() => setPage(page + 1)} disabled={page + 1 >= totalPages}>
                        Next
                    </button>
                </div>
            </div>
        </div>
    );
}

export default Players;