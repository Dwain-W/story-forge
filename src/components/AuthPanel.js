function AuthPanel({
  mode,
  setMode,
  email,
  setEmail,
  password,
  setPassword,
  handleAuthSubmit,
  handleLogout,
  authMessage,
  currentUser,
  hasToken
}) {
  return (
    <section className="auth-panel">
      <div className="auth-header">
        <div>
          <h2>Account Access</h2>
          <p>{mode === "login" ? "Log in to your Story Forge account." : "Create a new account to get started."}</p>
        </div>

        {currentUser ? (
          <button className="auth-logout-button" onClick={handleLogout} type="button">
            Log Out
          </button>
        ) : (
          <div className="auth-toggle">
            <button
              className={`auth-toggle-button ${mode === "login" ? "is-active" : ""}`}
              onClick={() => setMode("login")}
              type="button"
            >
              Login
            </button>
            <button
              className={`auth-toggle-button ${mode === "signup" ? "is-active" : ""}`}
              onClick={() => setMode("signup")}
              type="button"
            >
              Signup
            </button>
          </div>
        )}
      </div>

      {!currentUser && <div className="auth-form">
        <input
          className="prompt-input"
          type="email"
          placeholder="Email address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          className="prompt-input"
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button className="generate-button" onClick={handleAuthSubmit} type="button">
          {mode === "login" ? "Log In" : "Create Account"}
        </button>
      </div>}

      {authMessage && <p className="auth-message">{authMessage}</p>}
      {currentUser && <p className="auth-success">Signed in as {currentUser.email}</p>}
      {hasToken && <p className="auth-message">Session token loaded in app state.</p>}
    </section>
  );
}

export default AuthPanel;
