/* =========================================
   DUOVA — WHEEL SPIN INTERFACE
   ========================================= */

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;",
        '"': "&quot;", "'": "&#039;"
    })[character]);
}

export function renderWheelGame(container, state, player, isMyTurn, onAction, options) {
    const turnName = escapeHTML(player?.nickname || "the current player");
    const resultVisible = state.phase === "result" && state.resultText;
    const safeOptions = options.map((option, index) => `<span style="--wheel-index:${index}">${escapeHTML(option)}</span>`).join("");
    const resultIndex = Number.isInteger(state.resultIndex) ? state.resultIndex : -1;
    const rotation = resultIndex >= 0 ? (5 * 360) - (resultIndex * 45) - 22.5 : 0;

    container.innerHTML = `
        <section class="duova-game-panel wheel-game-panel">
            <div class="duova-turn-line">
                <span class="duova-live-dot"></span>
                <span>${isMyTurn ? "YOUR TURN TO SPIN" : `WAITING FOR ${turnName.toUpperCase()}`}</span>
                <span class="duova-round">ROUND ${Number(state.round) || 1}</span>
            </div>

            <div class="duova-wheel-layout">
                <div class="duova-wheel-pointer" aria-hidden="true"></div>
                <div class="duova-wheel-disc ${resultVisible ? "wheel-result-shown" : ""}" style="--wheel-rotation:0deg">
                    <div class="duova-wheel-labels">${safeOptions}</div>
                    <div class="duova-wheel-hub">DUOVA</div>
                </div>
            </div>

            ${resultVisible ? `
                <div class="duova-wheel-result">
                    <span>THE WHEEL CHOSE</span>
                    <strong>${escapeHTML(state.resultText)}</strong>
                </div>
                <button class="duova-primary-action" id="wheelNextTurn" ${isMyTurn ? "" : "disabled"}>Next player's turn</button>
            ` : `
                <p class="duova-game-hint">${isMyTurn ? "Spin the wheel to reveal the same result for everyone." : `${turnName} is up. The result will appear here for everyone.`}</p>
                <button class="duova-primary-action" id="spinWheelButton" ${isMyTurn ? "" : "disabled"}>Spin the wheel</button>
            `}
            <div class="duova-current-player">Current player: <strong>${turnName}</strong></div>
        </section>
    `;

    if (resultVisible) {
        const wheel = container.querySelector(".duova-wheel-disc");
        requestAnimationFrame(() => {
            wheel?.style.setProperty("--wheel-rotation", `${rotation}deg`);
        });
    }

    container.querySelector("#spinWheelButton")?.addEventListener("click", () => {
        onAction({ type: "spin" });
    });
    container.querySelector("#wheelNextTurn")?.addEventListener("click", () => {
        onAction({ type: "next" });
    });
}
