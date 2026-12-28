// Only unambiguous, single-value forms participate. Facts containing a name or a time stay independent.
const form = /^(?:(?:以后|今后)(?:请)?(?:你)?叫我|(?:我的)?(?:昵称|称呼)(?:是|改为|改成|为|[:：]))\s*([\p{L}\p{N}][\p{L}\p{M}\p{N}_·-]{0,23}(?: [A-Za-z][A-Za-z'-]{0,22}){0,2})[。！!]?$/u;
export function preferredName(text) {
  const name = typeof text === 'string' && form.exec(text.trim())?.[1];
  return name && [...name].length <= 24 && !/提醒|叫醒|起床|开会|闹钟|不要|以后|但是|或者|并且|每天|明天|后天/.test(name) ? name : null;
}

// Input must already be filtered for visibility, safety and disabled entries.
// A shared fallback must never displace an explicit setting for this assistant.
export function activePreferences(rows, assistantId) {
  const names = new Set();
  let winner;
  for (const row of rows) {
    if (!preferredName(row.memory.content)) continue;
    names.add(row);
    const local = row.memory.assistantId === assistantId;
    if (!winner || (local && !winner.local) || (local === winner.local && row.at > winner.row.at)) {
      winner = {row, local};
    }
  }
  if (!winner) return rows;
  return rows.filter(row => row === winner.row || !names.has(row));
}
