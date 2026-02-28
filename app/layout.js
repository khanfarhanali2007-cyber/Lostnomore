import "./globals.css";

export const metadata = {
  title: "LostNoMore"
};

export default function RootLayout({ children }) {
  return (
    <html>
      <body className="app-root">
        <div className="app-container">
          <nav className="site-nav card">
            <div className="site-brand">LostNoMore</div>
            <div className="site-links">
              <a href="/">Home</a>
              <a href="/login">Login</a>
              <a href="/report">Report</a>
              <a href="/search">Search</a>
              <a href="/chat">Chat</a>
            </div>
          </nav>

          <main style={{ marginTop: 20 }}>{children}</main>
        </div>
      </body>
    </html>
  );
}