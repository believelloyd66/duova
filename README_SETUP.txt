DUOVA — GAME BUILD SETUP
========================

WHAT IS INCLUDED
----------------
- Existing project files retained.
- New js/game-manager.js
- New js/game-data.js
- New js/truth-game.js
- New js/wheel-game.js
- Existing app.js and lobby.js connected to the game modules.
- Existing multiplayer.js extended with a leave-presence helper.
- Existing game screen markup reused and placed inside the main app layout.
- Game screen styling appended to css/style.css.
- chat.js and firebase-config.js were not changed.

IMPORTANT FIREBASE STEP
----------------------
The game screens and turn updates use this Realtime Database path:

rooms/{ROOM_CODE}/gameState

The database rules must permit room members to read gameState, allow the host
 to initialize it once, and allow only the current player to submit the next
game action. The file FIREBASE_RULES_GAME_STATE.json contains the complete
rules based on the last rules version supplied during the DUOVA conversation.

Before replacing rules in Firebase:
1. Open Firebase Console > Realtime Database > Rules.
2. Compare the rules currently displayed there with FIREBASE_RULES_GAME_STATE.json.
3. If the current rules contain any newer changes not represented in that file,
   preserve those changes and merge the gameState section instead of replacing
   them blindly.
4. Publish the merged rules.

The ZIP does not publish Firebase rules automatically.

PROJECT INSTALLATION
--------------------
1. Keep a backup of the current DUOVA project.
2. Extract this ZIP.
3. Upload the contents of the GAME folder to the project root, preserving the
   js and css folders.
4. Do not upload the outer GAME folder as an extra nested directory.
5. Apply/merge the Firebase rules as described above.
6. Deploy the updated project to Vercel only after the Firebase rules are ready.

TEST PLAN
---------
Use two separate browser sessions/devices with different anonymous Firebase
users. A single browser session cannot prove multiplayer synchronization.

1. In session A, choose Truth or Dare, enter a nickname, and create a room.
2. In session B, enter a different nickname and join using the six-character code.
3. Confirm both sessions show both online players in the lobby.
4. In session A, start the game.
5. Confirm both sessions enter the same game screen.
6. For Truth or Dare, confirm only the current player can choose Truth/Dare,
   and both sessions display the same prompt.
7. Confirm Next player's turn changes the active player in both sessions.
8. Repeat for Wheel Spin and confirm both sessions display the same result.
9. Test Back to Lobby, Return to Game, and Leave.

TESTING LIMITATION
------------------
JavaScript syntax, local import paths, HTML IDs, and the Firebase rules JSON
were checked while preparing this ZIP. A live two-device Firebase test and a
Vercel deployment test have not been run from this environment. Complete the
test plan above before treating the live multiplayer game as verified.

NOT CHANGED
-----------
- js/chat.js
- js/firebase-config.js
- Your existing Firebase project credentials
- Existing homepage and game carousel content
