import React, { useState, useEffect } from 'react';
import './App.css';

function MovieCard({ m, onClick }) {
  return (
    <div className="movie-card" onClick={() => onClick(m.id)}>
      <h3 className="movie-title">{m.title}</h3>
      <p className="movie-tagline">{m.tagline || '—'}</p>
      <p className="movie-vote">{m.vote_average}/10</p>
    </div>
  );
}

function MovieDetails({ id, onBack }) {
  const [movie, setMovie] = useState(null);
  useEffect(() => {
    let mounted = true;
    async function fetchMovie() {
      const res = await fetch(`/api/movies/${id}`);
      if (!mounted) return;
      if (res.ok) {
        const payload = await res.json();
        setMovie(payload.data);
      } else {
        setMovie(null);
      }
    }
    fetchMovie();
    return () => (mounted = false);
  }, [id]);

  if (!movie) return (
    <div className="details">
      <button onClick={onBack} className="back-btn">← Back</button>
      <p>Loading...</p>
    </div>
  );

  const dateStr = movie.release_date;
  let localized = dateStr;
  try {
    const parts = dateStr.split('/');
    if (parts.length === 3) {
      // input seems to be dd/mm/yy or dd/mm/yy
      const day = parts[0].padStart(2, '0');
      const month = parts[1].padStart(2, '0');
      let year = parts[2];
      if (year.length === 2) year = '19' + year; // dataset seems 90s
      const iso = `${year}-${month}-${day}`;
      const d = new Date(iso);
      localized = new Intl.DateTimeFormat(navigator.language).format(d);
    }
  } catch (e) {
    localized = movie.release_date;
  }

  return (
    <div className="details">
      <button onClick={onBack} className="back-btn">← Back</button>
      <h2>{movie.title}</h2>
      <p><strong>Tagline:</strong> {movie.tagline || '—'}</p>
      <p><strong>Overview:</strong> {movie.overview}</p>
      <p><strong>Release date:</strong> {localized}</p>
      <p><strong>Runtime:</strong> {movie.runtime} minutes</p>
      <p><strong>Vote average:</strong> {movie.vote_average}/10 ({movie.vote_count} votes)</p>
      <p><strong>Status:</strong> {movie.status}</p>
      <p><strong>Original title:</strong> {movie.original_title}</p>
    </div>
  );
}

function App() {
  const [movies, setMovies] = useState([]);
  const [selectedId, setSelectedId] = useState(null);

  useEffect(() => {
    let mounted = true;
    async function getData() {
      const response = await fetch('/api/movies');
      const payload = await response.json();
      if (!mounted) return;
      setMovies(payload.data || []);
    }
    getData();
    return () => (mounted = false);
  }, []);

  return (
    <div className="App">
      <header className="App-header">
        <h1>Movie List</h1>
      </header>
      <main className="App-main">
        {selectedId ? (
          <MovieDetails id={selectedId} onBack={() => setSelectedId(null)} />
        ) : (
          <div className="movie-grid">
            {movies.map((m) => (
              <MovieCard key={m.id} m={m} onClick={(id) => setSelectedId(id)} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
