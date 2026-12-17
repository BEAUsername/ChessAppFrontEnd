// The shapes the back end sends over the WebSocket.
// Optional fields are the ones that only some message types carry.

export type Square = "EMPTY" | "WHITE_PAWN" | "BLACK_PAWN";

export type ServerMessage = {
    type: "waiting" | "matched" | "state" | "error";
    gameId?: string;
    color?: "WHITE" | "BLACK";
    opponent?: string;
    message?: string;
    board?: Square[][];
    turn?: "WHITE" | "BLACK";
};