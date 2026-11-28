/* =========================================
   DUOVA — TRUTH OR DARE INTERFACE
   ========================================= */

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;",
        '"': "&quot;", "'": "&#039;"
    })[character]);
}

export function renderTruthGame(container, state, player, isMyTurn, onAction) {
    const promptVisible = state.phase === "prompt" && state.promptText;
    const turnName = escapeHTML(player?.nickname || "the current player");

    container.innerHTML = `
        <section class="duova-game-panel truth-game-panel">
            <div class="duova-turn-line">
                <span class="duova-live-dot"></span>
                <span>${isMyTurn ? "YOUR TURN" : `WAITING FOR ${turnName.toUpperCase()}`}</span>
                <span class="duova-round">ROUND ${Number(state.round) || 1}</span>
            </div>

            ${promptVisible ? `
                <div class="duova-prompt-card">
                    <span class="duova-prompt-type">${escapeHTML(state.promptType).toUpperCase()}</span>
                    <p>${escapeHTML(state.promptText)}</p>
                </div>
                <p class="duova-game-hint">${isMyTurn ? "Complete the prompt, then continue when ready." : "The current player is taking their turn."}</p>
                <button class="duova-primary-action" id="truthNextTurn" ${isMyTurn ? "" : "disabled"}>Next player's turn</button>
            ` : `
                <div class="duova-choice-card">
                    <span class="duova-choice-kicker">MAKE YOUR CHOICE</span>
                    <h2>${isMyTurn ? "Truth or Dare?" : `${turnName}'s turn`}</h2>
                    <p>${isMyTurn ? "Choose one. Everyone in the room will see the same prompt." : "The current player is choosing Truth or Dare."}</p>
                    <div class="duova-choice-actions">
                        <button class="duova-truth-action" id="chooseTruth" ${isMyTurn ? "" : "disabled"}>Truth</button>
                        <button class="duova-dare-action" id="chooseDare" ${isMyTurn ? "" : "disabled"}>Dare</button>
                    </div>
                </div>
            `}
            <div class="duova-current-player">Current player: <strong>${turnName}</strong></div>
        </section>
    `;

    const truthButton = container.querySelector("#chooseTruth");
    const dareButton = container.querySelector("#chooseDare");
    const nextButton = container.querySelector("#truthNextTurn");

    truthButton?.addEventListener("click", () => onAction({ type: "truth" }));
    dareButton?.addEventListener("click", () => onAction({ type: "dare" }));
    nextButton?.addEventListener("click", () => onAction({ type: "next" }));
}
