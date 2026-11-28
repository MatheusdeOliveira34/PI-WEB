const USERNAME_KEY = 'username'
const ROLE_KEY = 'role'
const PASSWORD_KEY = 'password'

export function saveSession({ username, role, password }) {
  localStorage.setItem(USERNAME_KEY, username)
  localStorage.setItem(ROLE_KEY, role)
  if (password) {
    localStorage.setItem(PASSWORD_KEY, password)
  }
}

export function clearSession() {
  localStorage.removeItem(USERNAME_KEY)
  localStorage.removeItem(ROLE_KEY)
  localStorage.removeItem(PASSWORD_KEY)
}

export function getUsername() {
  return localStorage.getItem(USERNAME_KEY)
}

export function getPassword() {
  return localStorage.getItem(PASSWORD_KEY)
}

export function getRole() {
  return localStorage.getItem(ROLE_KEY)
}

export function isAuthenticated() {
  return Boolean(getUsername())
}

export function isAdmin() {
  return getRole() === 'ROLE_ADMIN'
}

export function homePath() {
  return isAdmin() ? '/bancas' : '/agendamentos'
}
