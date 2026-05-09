import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { expertAPI } from '../utils/api';

const CATEGORIES = ['All', 'Technology', 'Finance', 'Healthcare', 'Marketing', 'Legal', 'Education', 'Design', 'Business'];

const ExpertCard = ({ expert }) => (
  <Link to={`/experts/${expert._id}`} className="expert-card">
    <div className="card-top">
      <div className="expert-avatar">
        {expert.avatar ? (
          <img src={expert.avatar} alt={expert.name} />
        ) : (
          <div className="expert-avatar-placeholder">{expert.name[0]}</div>
        )}
      </div>
      <div style={{ flex: 1 }}>
        <div className="expert-name">{expert.name}</div>
        <span className="badge">{expert.category}</span>
      </div>
    </div>
    <p className="expert-bio">{expert.bio}</p>
    <div className="expert-meta">
      <span className="meta-item">
        <span className="star">★</span> {expert.rating.toFixed(1)}
      </span>
      <span className="meta-item">📅 {expert.experience} yrs</span>
      <span className="meta-item">💰 ₹{expert.hourlyRate}/hr</span>
    </div>
  </Link>
);

const SkeletonCard = () => (
  <div className="skeleton skeleton-card" />
);

export default function ExpertList() {
  const [experts, setExperts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const [searchInput, setSearchInput] = useState('');

  const fetchExperts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await expertAPI.getAll({ page, limit: 6, category, search });
      setExperts(res.data);
      setPagination(res.pagination);
    } catch (err) {
      setError(err.message || 'Failed to load experts');
    } finally {
      setLoading(false);
    }
  }, [page, category, search]);

  useEffect(() => { fetchExperts(); }, [fetchExperts]);

  // Debounced search
  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(searchInput);
      setPage(1);
    }, 400);
    return () => clearTimeout(t);
  }, [searchInput]);

  const handleCategoryChange = (e) => {
    setCategory(e.target.value);
    setPage(1);
  };

  const renderPagination = () => {
    if (!pagination.totalPages || pagination.totalPages <= 1) return null;
    const pages = [];
    for (let i = 1; i <= pagination.totalPages; i++) pages.push(i);

    return (
      <div className="pagination">
        <button className="page-btn" onClick={() => setPage(p => p - 1)} disabled={!pagination.hasPrev}>‹</button>
        {pages.map(p => (
          <button key={p} className={`page-btn ${p === page ? 'active' : ''}`} onClick={() => setPage(p)}>{p}</button>
        ))}
        <button className="page-btn" onClick={() => setPage(p => p + 1)} disabled={!pagination.hasNext}>›</button>
        <span className="page-info">{pagination.total} experts</span>
      </div>
    );
  };

  return (
    <div>
      <div className="page-header">
        <h1>Find an Expert</h1>
        <p>Book 1-on-1 sessions with verified professionals across domains</p>
      </div>

      <div className="filters-row">
        <input
          type="text"
          className="search-input"
          placeholder="Search by name..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
        />
        <select className="filter-select" value={category} onChange={handleCategoryChange}>
          {CATEGORIES.map(c => <option key={c}>{c}</option>)}
        </select>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="loading-grid">
          {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : experts.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🔍</div>
          <h3>No experts found</h3>
          <p>Try adjusting your search or filters</p>
        </div>
      ) : (
        <>
          <div className="expert-grid">
            {experts.map(expert => <ExpertCard key={expert._id} expert={expert} />)}
          </div>
          {renderPagination()}
        </>
      )}
    </div>
  );
}
