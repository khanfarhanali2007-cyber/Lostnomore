export default function Home() {
  return (
    <main className="p-10 text-center report-hero" style={{ backgroundPosition: 'center top' }}>
      <h2 className="text-4xl font-bold mb-4 hero-title">
        Lost & Found Document Portal
      </h2>
      <p className="hero-subtitle">
        Report lost items, find matches, and reconnect documents.
      </p>
      <p className="text-sm leading-relaxed max-w-2xl mx-auto mt-6" style={{ color: '#0b1220' }}>
        LostNoMore is a community platform for reporting lost and found documents to help ensure their safe return. Please provide accurate information while avoiding the sharing of sensitive personal details. The system helps identify possible matches and enables secure communication between users. Always verify authenticity before any exchange and use the platform responsibly. LostNoMore serves as a coordination tool to reconnect individuals with their important documents safely and respectfully.
      </p>
    </main>
  );
}