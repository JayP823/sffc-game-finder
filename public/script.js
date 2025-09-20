const games = [
  { name: "KWOOM", min: 4, max: 9 },
  { name: "Among Us", min: 4, max: 10, opt: 8 },
  { name: "Poker", min: 2, max: 7},
  { name: "Gartic Phone", min: 4, max: 11},
  { name: "Fortune Street", min: 2, max: 4, opt: 4 }, // No optimum
  { name: "Overwatch", min: 2, max: 6, opt: 5 },
  { name: "Super Mario 3D World", min: 2, max: 4},
  { name: "Mario Party Jamboree", min: 2, max: 4, opt: 4},
  { name: "Smash Ultimate", min: 2, max: 4},
  { name: "Codewords", min: 4, max: 8, opt: 6},
  { name: "Civilization 6", min: 4, max: 11, opt: 8},
  { name: "Age of Empires II", min: 2, max: 8, opt: 6},
  { name: "Lethal Company", min: 3, max: 11},
  { name: "Call of Duty", min: 2, max: 11},
  { name: "Rivals of Aether", min: 2, max: 11, opt: 4},
  { name: "Balatro", min: 2, max: 2, opt: 2},
  { name: "Marvel Rivals", min: 2, max: 6, opt: 6},
  { name: "Mario Kart World", min: 2, max: 11},
  { name: "Dominion", min: 2, max: 2, opt: 2},
  { name: "Jackbox", min: 5, max: 8}
];

const people = [
  { name: "Kev", plays: ["KWOOM","Poker", "Gartic Phone", "Overwatch", "Mario Party Jamboree", "Smash Ultimate", "Codewords", "Civilization 6", "Age of Empires II", "Lethal Company", "Rivals of Aether", "Marvel Rivals", "Mario Kart World", "Dominion", "Jackbox"] },
  { name: "Kevin", plays: ["KWOOM", "Gartic Phone", "Fortune Street", "Overwatch", "Mario Party Jamboree", "Smash Ultimate", "Codewords", "Civilization 6", "Age of Empires II", "Lethal Company", "Call of Duty",
    "Rivals of Aether", "Marvel Rivals", "Mario Kart World", "Dominon", "Jackbox"
  ] },
  { name: "Brendan", plays: ["KWOOM", "Gartic Phone", "Fortune Street", "Smash Ultimate", "Codewords", "Balatro", "Jackbox"] },
  { name: "James", plays: ["KWOOM", "Among Us", "Poker", "Gartic Phone", "Fortune Street", "Overwatch", "Super Mario 3D World", "Mario Party Jamboree", "Smash Ultimate", "Codewords", "Civilization 6", 
    "Age of Empires II", "Rivals of Aether", "Balatro", "Mario Kart World", "Jackbox"
  ] },
  { name: "Nathan", plays: ["KWOOM", "Gartic Phone", "Overwatch", "Codewords", "Civilization 6", "Age of Empires II", "Lethal Company", "Call of Duty", "Rivals of Aether", "Marvel Rivals", "Jackbox"] },
  { name: "Raf", plays: ["KWOOM", "Among Us", "Poker", "Gartic Phone", "Fortune Street", "Overwatch", "Super Mario 3D World", "Mario Party Jamboree", "Smash Ultimate", "Codewords", "Civilization 6",
    "Age of Empires II", "Lethal Company", "Call of Duty", "Rivals of Aether", "Marvel Rivals", "Mario Kart World", "Dominion", "Jackbox"
  ] },
  { name: "Nick", plays: ["Fortune Street", "Super Mario 3D World", "Mario Party Jamboree", "Smash Ultimate", "Rivals of Aether", "Jackbox"] },
  { name: "Ryan", plays: ["Overwatch", "Codewords"] },
  { name: "Jacob", plays: ["KWOOM", "Gartic Phone", "Overwatch", "Smash Ultimate", "Codewords", "Age of Empires II", "Rivals of Aether", "Lethal Company", "Marvel Rivals","Jackbox"] },
  { name: "Matt", plays: ["KWOOM", "Poker", "Gartic Phone", "Smash Ultimate", "Codewords", "Lethal Company", "Rivals of Aether", "Balatro", "Mario Kart World", "Jackbox"] },
  { name: "Juan", plays: ["KWOOM", "Among Us", "Gartic Phone", "Overwatch", "Mario Party Jamboree", "Smash Ultimate", "Codewords", "Lethal Company", "Rivals of Aether", "Marvel Rivals", "Mario Kart World", "Jackbox"] }
];

// --- Build the checkbox UI ---
const peopleListDiv = document.getElementById("people-list");
people.forEach((person, i) => {
  const label = document.createElement("label");
  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.value = person.name;
  checkbox.id = "p" + i;
  label.appendChild(checkbox);
  label.appendChild(document.createTextNode(" " + person.name));
  peopleListDiv.appendChild(label);
});

document.getElementById("find-game-btn").addEventListener("click", findOptimalGame);

function findOptimalGame() {
  const selected = Array.from(document.querySelectorAll("input[type=checkbox]:checked"))
    .map(cb => cb.value);
  const groupSize = selected.length;
  const resultDiv = document.getElementById("result");

  if (groupSize === 0) {
    resultDiv.innerText = "Please select at least one person.";
    return;
  }

  // --- Fully valid games (everyone can play) ---
  const validGames = games.filter(game =>
    groupSize >= game.min &&
    groupSize <= game.max &&
    selected.every(name => people.find(p => p.name === name).plays.includes(game.name))
  );

  let output = "";

  if (validGames.length > 0) {
    // Rule: if no opt, any valid group size counts as perfect
    const perfectGames = validGames.filter(g =>
      (!g.opt && groupSize >= g.min && groupSize <= g.max) ||
      (g.opt && g.opt === groupSize)
    );

    const nonPerfectGames = validGames.filter(g => !perfectGames.includes(g));

    if (perfectGames.length > 0) {
      output += "🎯 Perfect fits:\n" + perfectGames.map(g => `- ${g.name}`).join("\n") + "\n\n";
    }
    if (nonPerfectGames.length > 0) {
      output += "✅ Other playable games (not perfect):\n";
      output += nonPerfectGames.map(g => {
        let reason = "";
        if (g.opt) {
          reason = `Perfect # of players is ${g.opt}, but group has ${groupSize}`;
        }
        return `- ${g.name} (${reason})`;
      }).join("\n") + "\n\n";
    }
  }

  // --- Games that exclude exactly one person ---
  const almostGames = games.filter(game =>
    groupSize >= game.min &&
    groupSize <= game.max
  ).map(game => {
    const missing = selected.filter(name =>
      !people.find(p => p.name === name).plays.includes(game.name)
    );
    return { game, missing };
  }).filter(entry => entry.missing.length === 1);

  if (almostGames.length > 0) {
    output += "🤔 Games that exclude exactly one person:\n";
    output += almostGames.map(e =>
      `- ${e.game.name} (but ${e.missing[0]} will not play)`
    ).join("\n") + "\n\n";
  }

  // --- Fallback: best possible matches ---
  if (!output) {
    const fallbackGames = games.map(game => {
      const playableNames = selected.filter(name =>
        people.find(p => p.name === name).plays.includes(game.name)
      );
      const playableCount = playableNames.length;

      let sizeReason = "";
      if (groupSize < game.min) sizeReason = `needs at least ${game.min}`;
      else if (groupSize > game.max) sizeReason = `max is ${game.max}`;
      else if (game.opt && game.opt !== groupSize) sizeReason = `optimum is ${game.opt}`;
      else sizeReason = "size is okay";

      let playerReason = "";
      if (playableCount < groupSize) {
        const missing = selected.filter(name => !playableNames.includes(name));
        playerReason = `${missing.join(", ")} will not play`;
      } else {
        playerReason = "everyone can play";
      }

      return {
        game: game.name,
        playableCount,
        sizeReason,
        playerReason
      };
    });

    fallbackGames.sort((a, b) => {
      if (b.playableCount !== a.playableCount) return b.playableCount - a.playableCount;
      return a.sizeReason.localeCompare(b.sizeReason);
    });

    const topFallbacks = fallbackGames.slice(0, 3);
    output += "⚠️ Best possible options (not perfect):\n";
    output += topFallbacks.map(f =>
      `- ${f.game} (can play: ${f.playableCount}/${groupSize}; ${f.sizeReason}; ${f.playerReason})`
    ).join("\n");
  }

  resultDiv.innerText = output;
}