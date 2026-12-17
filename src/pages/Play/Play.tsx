import { useEffect, useRef, useState } from "react";
import { openGameSocket } from "../../services/gameSocket";
import type { ServerMessage, Square } from "../../types/gameTypes";
import "./Play.css";

type Selection = { row: number; column: number };

function Play() {
    const [connected, setConnected] = useState(false);
    const [searching, setSearching] = useState(false);
    const [color, setColor] = useState<string | null>(null);
    const [opponent, setOpponent] = useState<string | null>(null);
    const [board, setBoard] = useState<Square[][] | null>(null);
    const [turn, setTurn] = useState<string | null>(null);
    const [selected, setSelected] = useState<Selection | null>(null);
    const [error, setError] = useState<string | null>(null);
    const socketRef = useRef<WebSocket | null>(null);

    useEffect(() => {
        const socket = openGameSocket();
        socketRef.current = socket;

        socket.onopen = () => setConnected(true);
        socket.onclose = () => setConnected(false);
        socket.onerror = () => setError("Could not reach the server.");

        socket.onmessage = (event: MessageEvent<string>) => {
            const message: ServerMessage = JSON.parse(event.data);

            switch (message.type) {
                case "waiting":
                    setSearching(true);
                    break;
                case "matched":
                    setSearching(false);
                    setColor(message.color ?? null);
                    setOpponent(message.opponent ?? null);
                    break;
                case "state":
                    setBoard(message.board ?? null);
                    setTurn(message.turn ?? null);
                    setSelected(null);
                    break;
                case "error":
                    setError(message.message ?? "Something went wrong.");
                    break;
            }
        };

        // runs when you leave the page: close the connection instead of leaking it
        return () => socket.close();
    }, []);

    function findMatch() {
        setError(null);
        socketRef.current?.send(JSON.stringify({ type: "findMatch" }));
    }

    // First click picks up one of your own pawns, second click asks the server to move it there.
    // The board does not react at all when it is not your turn.
    function handleSquareClick(row: number, column: number) {
        if (board === null || color === null || turn !== color) {
            return;
        }

        if (selected === null) {
            const ownPawn = color === "WHITE" ? "WHITE_PAWN" : "BLACK_PAWN";
            if (board[row][column] === ownPawn) {
                setSelected({ row, column });
            }
            return;
        }

        if (selected.row === row && selected.column === column) {
            setSelected(null);
            return;
        }

        setError(null);
        socketRef.current?.send(JSON.stringify({
            type: "move",
            fromRow: selected.row,
            fromColumn: selected.column,
            toRow: row,
            toColumn: column,
        }));
        setSelected(null);
    }

    return (
        <div>
            <h1>Play</h1>

            <div className="play-content">
                {error && <p>{error}</p>}

                {color === null && !searching && (
                    <button onClick={findMatch} disabled={!connected}>
                        {connected ? "Find match" : "Connecting..."}
                    </button>
                )}

                {searching && <p className="play-status">Looking for an opponent...</p>}

                {color !== null && (
                    <p>
                        You are {color.toLowerCase()}, playing against {opponent}.
                        {turn !== null && (turn === color ? " Your turn." : " Waiting for them.")}
                    </p>
                )}

                {board !== null && (
                    <div className="chess-board">
                        {board.map((row, rowIndex) =>
                            row.map((square, columnIndex) => {
                                const isSelected =
                                    selected !== null &&
                                    selected.row === rowIndex &&
                                    selected.column === columnIndex;

                                return (
                                    <div
                                        key={`${rowIndex}-${columnIndex}`}
                                        className={
                                            `chess-square ` +
                                            `${(rowIndex + columnIndex) % 2 === 0 ? "light" : "dark"}` +
                                            `${isSelected ? " selected" : ""}`
                                        }
                                        onClick={() => handleSquareClick(rowIndex, columnIndex)}
                                    >
                                        {square === "WHITE_PAWN" && <span className="white-piece">♟</span>}
                                        {square === "BLACK_PAWN" && <span className="black-piece">♟</span>}
                                    </div>
                                );
                            })
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}

export default Play;