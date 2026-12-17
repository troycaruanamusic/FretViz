// FretViz · the app's own setting kept per browser beside Theme, Hand, Neck size and CAGED colors (v0.65, item 213, TC 16 Dec):
// Show all notes, every note outside the scale or chord as a small label on the neck (Scale and Arpeggio). Off by default.
const KEY = "ft:allnotes";
export function storedAllNotes() { try { return window.localStorage.getItem(KEY) === "1"; } catch (e) { return false; } }
export function saveAllNotes(on) { try { on ? window.localStorage.setItem(KEY, "1") : window.localStorage.removeItem(KEY); } catch (e) { /* storage unavailable */ } }
