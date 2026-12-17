import { getToken } from "./authService";

export function openGameSocket(): WebSocket {
    const protocol = window.location.protocol === "https:" ? "wss" : "ws";
    const token = getToken() ?? "";
    return new WebSocket(`${protocol}://${window.location.host}/ws/game?token=${token}`);
}