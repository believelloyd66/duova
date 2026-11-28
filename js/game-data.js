/* =========================================
   DUOVA — ORIGINAL GAME CONTENT
   ========================================= */

export const TRUTH_PROMPTS = [
    "What is a small thing that always improves your day?",
    "What skill would you like to learn?",
    "What is a song you never get tired of?",
    "What is the funniest harmless misunderstanding you have had?",
    "What is one place you would love to visit?",
    "What is a hobby you would like to try?",
    "What is a movie or show you could watch again?",
    "What is something you are surprisingly good at?",
    "What is one food you could happily eat more often?",
    "What is the best advice someone has given you?",
    "What is a simple achievement you are proud of?",
    "What fictional world would you like to explore?",
    "What is something new you learned recently?",
    "What is your favourite way to spend a free afternoon?",
    "What is a funny nickname you have heard?",
    "Which season do you enjoy most, and why?",
    "What is one thing you would put on your perfect playlist?",
    "What is a game you enjoyed when you were younger?",
    "What is a talent you wish you had?",
    "What is the most interesting fact you know?",
    "If you could instantly speak another language, which would it be?",
    "What is one thing that makes a good friend?",
    "What is a small goal you want to complete this month?",
    "What is the most unusual food combination you enjoy?",
    "What is a sound that makes you happy?",
    "Would you rather explore space or the deep ocean? Why?",
    "What is something you find difficult but want to improve?",
    "What is your favourite kind of weather?",
    "What is a memorable moment from a trip or outing?",
    "If you could master one instrument, which would you choose?"
];

export const DARE_PROMPTS = [
    "Speak in a news reporter voice for the next round.",
    "Make up a short slogan for DUOVA.",
    "Hum a tune and let the others guess it.",
    "Describe your day using only three words.",
    "Do your best impression of a robot for ten seconds.",
    "Invent a new word and explain what it means.",
    "Give the group a cheerful one-line pep talk.",
    "Name five things in a category chosen by the group in ten seconds.",
    "Tell a two-sentence story using the words 'moon' and 'shoe'.",
    "Speak the next sentence like a sports commentator.",
    "Make a rhythm by tapping a safe surface; let everyone copy it.",
    "Describe an ordinary object as if it were a luxury product.",
    "Say the alphabet backwards as far as you comfortably can.",
    "Create a title for a movie about this group.",
    "Give another player a sincere compliment about a skill or idea.",
    "Try to say 'red leather, yellow leather' three times.",
    "Make up a handshake using only gestures; others can copy it.",
    "Name three things you can see that begin with the same letter.",
    "Explain how to make a sandwich like you are teaching a class.",
    "Make a dramatic sound effect for someone opening a door.",
    "Tell a quick joke that does not target anyone.",
    "Pretend to host a cooking show for twenty seconds.",
    "Describe your favourite hobby without naming it.",
    "Say one positive thing about the group.",
    "Invent a two-line advert for an imaginary product.",
    "Do a seated dance move for ten seconds.",
    "Name four countries in ten seconds.",
    "Give the next player a friendly, optional nickname for this round.",
    "Speak in a whisper for your next two sentences.",
    "Make up a quick celebration move and give it a name."
];

export const WHEEL_OPTIONS = [
    "Tell a fun fact",
    "Hum a song",
    "Give a compliment",
    "Do a seated dance",
    "Tell a quick joke",
    "Name three favourites",
    "Make a sound effect",
    "Choose the next category"
];

export function pickRandom(items) {
    if (!Array.isArray(items) || items.length === 0) {
        throw new Error("There are no game prompts available.");
    }

    return items[Math.floor(Math.random() * items.length)];
}
