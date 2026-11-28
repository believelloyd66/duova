import { auth, db } from "./firebase-config.js";
import { renderTruthGame } from "./truth-game.js";
import { renderWheelGame } from "./wheel-game.js";
import { TRUTH_PROMPTS, DARE_PROMPTS, WHEEL_OPTIONS, pickRandom } from "./game-data.js";
import { leaveOnlineRoom } from "./multiplayer.js";
import {
    ref,
    onValue,
    runTransaction
} from "https://www.gstatic.com/firebasejs/13.2.0/firebase-database.js";

/* =========================================
   DUOVA — GAME SESSION MANAGER
   ========================================= */

const gameSection = document.getElementById("gameSection");
const roomSection = document.getElementById("roomSection");
const gameContent = document.getElementById("gameContent");
const activeGameRoomCode = document.getElementById("activeGameRoomCode");
const activeGameTitle = document.getElementById("activeGameTitle");
const activeGameDescription = document.getElementById("activeGameDescription");
const gamePlayerCount = document.getElementById("gamePlayerCount");
const backButton = document.getElementById("backToLobbyButton");
const leaveButton = document.getElementById("leaveGameButton");

let activeRoomCode = null;
let roomData = null;
let gameState = null;
let roomUnsubscribe = null;
let gameUnsubscribe = null;
let initializingState = false;
let leaveInProgress = false;

function stopGameListeners() {
    if (roomUnsubscribe) roomUnsubscribe();
    if (gameUnsubscribe) gameUnsubscribe();
    roomUnsubscribe = null;
    gameUnsubscribe = null;
}

function getOnlinePlayers(room) {
    return Object.entries(room?.players || {})
        .filter(([, player]) => player?.online === true)
        .sort(([idA, a], [idB, b]) => {
            const timeA = Number(a.joinedAt) || 0;
            const timeB = Number(b.joinedAt) || 0;
            return timeA - timeB || idA.localeCompare(idB);
        });
}

function updatePlayerCount(room) {
    const count = getOnlinePlayers(room).length;
    if (gamePlayerCount) {
        gamePlayerCount.textContent = `${count} player${count === 1 ? "" : "s"} online`;
    }
}

async function initializeGameStateIfNeeded() {
    if (initializingState || !roomData || !activeRoomCode) return;
    if (gameState || roomData.status !== "playing") return;
    if (roomData.hostId !== auth.currentUser?.uid) return;

    initializingState = true;
    const onlinePlayers = getOnlinePlayers(roomData);
    const hostId = roomData.hostId;

    if (!onlinePlayers.some(([playerId]) => playerId === hostId)) {
        initializingState = false;
        showGameMessage("The host is not currently online. Waiting for the host to reconnect.");
        return;
    }

    // The host starts first; all other online players follow in join order.
    const turnOrder = [
        hostId,
        ...onlinePlayers
            .map(([playerId]) => playerId)
            .filter(playerId => playerId !== hostId)
    ];

    const initialState = {
        currentPlayerId: hostId,
        turnOrder,
        turnIndex: 0,
        round: 1,
        phase: "choose",
        promptType: "",
        promptText: "",
        resultIndex: -1,
        resultText: "",
        updatedAt: Date.now()
    };

    try {
        const stateRef = ref(db, `rooms/${activeRoomCode}/gameState`);
        await runTransaction(stateRef, current => current === null ? initialState : undefined);
    } catch (error) {
        console.error("DUOVA GAME INITIALIZATION ERROR:", error);
        showGameMessage(`Could not initialize the game (${error.code || "error"}). Check the database rules.`);
    } finally {
        initializingState = false;
    }
}

function showGameMessage(message) {
    if (!gameContent) return;
    gameContent.innerHTML = `<div class="duova-game-waiting" role="status">${escapeHTML(message)}</div>`;
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;",
        '"': "&quot;", "'": "&#039;"
    })[character]);
}

function renderCurrentGame() {
    if (!roomData || !gameState || !gameContent) return;

    const currentPlayer = roomData.players?.[gameState.currentPlayerId] || {
        nickname: "Player"
    };
    const myPlayerId = auth.currentUser?.uid;
    const isMyTurn = Boolean(myPlayerId && gameState.currentPlayerId === myPlayerId);
    const actionHandler = action => performGameAction(action);

    updatePlayerCount(roomData);

    if (roomData.game === "truth") {
        activeGameTitle.textContent = "Truth or Dare";
        activeGameDescription.textContent = "Take turns, choose honestly, and keep it fun.";
        renderTruthGame(gameContent, gameState, currentPlayer, isMyTurn, actionHandler);
        return;
    }

    if (roomData.game === "wheel") {
        activeGameTitle.textContent = "Wheel Spin";
        activeGameDescription.textContent = "One spin. One shared result.";
        renderWheelGame(gameContent, gameState, currentPlayer, isMyTurn, actionHandler, WHEEL_OPTIONS);
        return;
    }

    showGameMessage("This room selected a game DUOVA does not recognize.");
}

async function performGameAction(action) {
    if (!activeRoomCode || !auth.currentUser || !gameState) return;

    const playerId = auth.currentUser.uid;
    const stateRef = ref(db, `rooms/${activeRoomCode}/gameState`);

    let promptText = "";
    let resultText = "";
    let resultIndex = -1;

    if (action.type === "truth") promptText = pickRandom(TRUTH_PROMPTS);
    if (action.type === "dare") promptText = pickRandom(DARE_PROMPTS);
    if (action.type === "spin") {
        resultIndex = Math.floor(Math.random() * WHEEL_OPTIONS.length);
        resultText = WHEEL_OPTIONS[resultIndex];
    }

    try {
        const result = await runTransaction(stateRef, current => {
            if (!current || current.currentPlayerId !== playerId) return;

            const next = { ...current, updatedAt: Date.now() };

            if ((action.type === "truth" || action.type === "dare") && current.phase === "choose" && roomData.game === "truth") {
                next.phase = "prompt";
                next.promptType = action.type;
                next.promptText = promptText;
                next.resultIndex = -1;
                next.resultText = "";
                return next;
            }

            if (action.type === "spin" && current.phase === "choose" && roomData.game === "wheel") {
                next.phase = "result";
                next.promptType = "";
                next.promptText = "";
                next.resultIndex = resultIndex;
                next.resultText = resultText;
                return next;
            }

            if (action.type === "next" && (current.phase === "prompt" || current.phase === "result")) {
                const order = Array.isArray(current.turnOrder) ? current.turnOrder : [];
                if (order.length < 2) return;

                const nextIndex = (Number(current.turnIndex) + 1) % order.length;
                next.currentPlayerId = order[nextIndex];
                next.turnIndex = nextIndex;
                if (nextIndex === 0) next.round = (Number(current.round) || 1) + 1;
                next.phase = "choose";
                next.promptType = "";
                next.promptText = "";
                next.resultIndex = -1;
                next.resultText = "";
                return next;
            }

            return;
        });

        if (!result.committed) {
            showGameMessage("That action could not be applied. It may not be your turn.");
        }
    } catch (error) {
        console.error("DUOVA GAME ACTION ERROR:", error);
        showGameMessage(`Game action failed (${error.code || "error"}). Check the database rules.`);
    }
}

export function openGameScreen(room) {
    if (!room?.code || !["truth", "wheel"].includes(room.game)) {
        console.error("DUOVA: Cannot open game; room data is incomplete.", room);
        return;
    }

    stopGameListeners();
    activeRoomCode = room.code;
    roomData = room;
    gameState = null;
    initializingState = false;
    leaveInProgress = false;

    if (roomSection) roomSection.style.display = "none";
    if (gameSection) {
        gameSection.hidden = false;
        gameSection.style.display = "block";
    }
    document.body.classList.add("game-active");

    activeGameRoomCode.textContent = room.code;
    activeGameTitle.textContent = room.game === "truth" ? "Truth or Dare" : "Wheel Spin";
    showGameMessage("Connecting to the shared game...");
    updatePlayerCount(room);

    roomUnsubscribe = onValue(ref(db, `rooms/${room.code}`), snapshot => {
        if (!snapshot.exists()) {
            showGameMessage("This room no longer exists.");
            return;
        }
        roomData = snapshot.val();
        updatePlayerCount(roomData);
        if (roomData.status !== "playing") {
            showGameMessage("The room is not currently in a playing state.");
        }
        initializeGameStateIfNeeded();
        renderCurrentGame();
    }, error => {
        console.error("DUOVA GAME ROOM LISTENER ERROR:", error);
        showGameMessage("Unable to sync room information. Check your connection.");
    });

    gameUnsubscribe = onValue(ref(db, `rooms/${room.code}/gameState`), snapshot => {
        gameState = snapshot.exists() ? snapshot.val() : null;
        if (gameState) {
            renderCurrentGame();
        } else {
            initializeGameStateIfNeeded();
            if (roomData?.hostId !== auth.currentUser?.uid) {
                showGameMessage("Waiting for the host to prepare the game...");
            }
        }
    }, error => {
        console.error("DUOVA GAME STATE LISTENER ERROR:", error);
        showGameMessage(`Game sync unavailable (${error.code || "error"}). Update the Firebase rules before playing.`);
    });

}

backButton?.addEventListener("click", closeGameScreen);
leaveButton?.addEventListener("click", leaveGame);

export function closeGameScreen() {
    stopGameListeners();
    activeRoomCode = null;
    roomData = null;
    gameState = null;
    document.body.classList.remove("game-active");
    if (gameSection) {
        gameSection.hidden = true;
        gameSection.style.display = "none";
    }
    if (roomSection) roomSection.style.display = "";
}

async function leaveGame() {
    if (leaveInProgress || !activeRoomCode) return;
    leaveInProgress = true;
    if (leaveButton) {
        leaveButton.disabled = true;
        leaveButton.textContent = "Leaving...";
    }

    const code = activeRoomCode;
    try {
        await leaveOnlineRoom(code);
    } catch (error) {
        console.error("DUOVA LEAVE ROOM ERROR:", error);
    }
    stopGameListeners();
    window.location.reload();
}
