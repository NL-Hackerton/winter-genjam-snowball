const defaults = { muted: false, showGhost: true }
type Preference = keyof typeof defaults

export function readPreference(name: Preference) {
  try {
    const value = localStorage.getItem(`snowball.${name}`)
    if (value === 'true' || value === 'false') return value === 'true'
  } catch {
    // An embedded game may be denied access to storage.
  }
  return defaults[name]
}

export function savePreference(name: Preference, value: boolean) {
  try {
    const key = `snowball.${name}`
    if (value === defaults[name]) localStorage.removeItem(key)
    else localStorage.setItem(key, String(value))
  } catch {
    // The scene keeps the selected value for the rest of this session.
  }
}
