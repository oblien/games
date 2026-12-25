// The battle screen (game-….js) uses the menu file (index-….js), so the menu cannot import
// it. index.html loads both. The battle screen hands itself over here, and the menu waits
// for it when a battle starts.
let open;
export const stage = new Promise((ok) => (open = ok));
export const setStage = (Match) => open(Match);
