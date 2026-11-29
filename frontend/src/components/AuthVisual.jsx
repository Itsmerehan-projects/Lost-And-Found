function AuthVisual() {
  return (
    <div className="auth-object-scene" aria-hidden="true">

      <div className="auth-orbit orbit-one"></div>
      <div className="auth-orbit orbit-two"></div>

      <div className="auth-object object-wallet">
        <span className="object-emoji">👛</span>
        <span className="object-label">WALLET</span>
      </div>

      <div className="auth-object object-phone">
        <span className="object-emoji">📱</span>
        <span className="object-label">PHONE</span>
      </div>

      <div className="auth-object object-keys">
        <span className="object-emoji">🔑</span>
        <span className="object-label">KEYS</span>
      </div>

      <div className="auth-object object-id">
        <span className="object-emoji">🪪</span>
        <span className="object-label">ID CARD</span>
      </div>

      <div className="auth-glow-dot dot-one"></div>
      <div className="auth-glow-dot dot-two"></div>
      <div className="auth-glow-dot dot-three"></div>

      <div className="auth-scene-caption">
        <span className="caption-pulse"></span>
        EVERY ITEM HAS A STORY
      </div>

    </div>
  );
}

export default AuthVisual;