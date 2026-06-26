import React, { useState, useEffect } from 'react';
import './ulasan-admin.css';
import axiosInstance from '../../../utils/axios';
import { API_ENDPOINTS } from '../../../config/api';
import {
  MdStar,
  MdStarBorder,
  MdPerson,
  MdComputer,
  MdSearch,
} from 'react-icons/md';

function UlasanAdmin() {
  // STATE
  const [reviews, setReviews] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [ratingFilter, setRatingFilter] = useState('semua');
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // FETCH REVIEWS
  const fetchReviews = async (page = 1, rating = 'semua', searchQuery = '') => {
    setLoading(true);
    setError(null);
    try {
      const params = {
        page: page,
      };

      // Add rating filter
      if (rating !== 'semua') {
        params.rating = rating;
      }

      // Add search
      if (searchQuery) {
        params.search = searchQuery;
      }

      const response = await axiosInstance.get(API_ENDPOINTS.ADMIN.REVIEWS, { params });

      setSummary(response.data.summary);
      setReviews(response.data.data.data || []);
      setTotalPages(response.data.data.last_page || 1);
      setCurrentPage(page);
    } catch (err) {
      setError('Gagal memuat ulasan');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // INITIAL LOAD
  useEffect(() => {
    fetchReviews(1, ratingFilter, search);
  }, []);

  // HANDLE FILTER CHANGE
  const handleFilterChange = (rating) => {
    setRatingFilter(rating);
    fetchReviews(1, rating, search);
  };

  // HANDLE SEARCH
  const handleSearch = (e) => {
    const query = e.target.value;
    setSearch(query);
    fetchReviews(1, ratingFilter, query);
  };

  // HANDLE MARK POSITIVE
  const handleMarkPositive = async (reviewId) => {
    try {
      const response = await axiosInstance.post(
        API_ENDPOINTS.ADMIN.REVIEW_MARK_TESTIMONIAL(reviewId)
      );

      setReviews(reviews.map(review =>
        review.id_review === reviewId
          ? { ...review, is_positive: response.data.is_positive }
          : review
      ));
    } catch (err) {
      console.error('Gagal menandai positif:', err);
    }
  };

  // HANDLE MARK NEGATIVE
  const handleMarkNegative = async (reviewId) => {
    try {
      const response = await axiosInstance.post(
        API_ENDPOINTS.ADMIN.REVIEW_MARK_EVALUATION(reviewId)
      );

      setReviews(reviews.map(review =>
        review.id_review === reviewId
          ? { ...review, is_negative: response.data.is_negative }
          : review
      ));
    } catch (err) {
      console.error('Gagal menandai negatif:', err);
    }
  };

  // FORMAT DATE
  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });
  };

  // CALCULATE SATISFACTION
  const calculateSatisfaction = () => {
    if (!summary) return 0;
    return summary.satisfaction_percentage || 0;
  };

  return (
    <div className="review-page">

      {/* HEADER */}
      <div className="review-header">
        <div>
          <h1>Ulasan Pelanggan</h1>
          <p>Pantau kepuasan pelanggan terhadap layanan service komputer.</p>
        </div>

        {/* FILTER & SEARCH */}
        <div className="review-controls">
          <div className="search-box">
            <MdSearch className="search-icon" />
            <input
              type="text"
              placeholder="Cari ulasan..."
              value={search}
              onChange={handleSearch}
              className="search-input"
            />
          </div>

          <div className="rating-filter">
            <button
              onClick={() => handleFilterChange('semua')}
              className={`rating-btn ${ratingFilter === 'semua' ? 'active' : ''}`}
            >
              Semua
            </button>
            {[5, 4, 3, 2, 1].map((star) => (
              <button
                key={star}
                onClick={() => handleFilterChange(star.toString())}
                className={`rating-btn ${ratingFilter === star.toString() ? 'active' : ''}`}
              >
                <MdStar className="star-icon" />
                {star}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* SUMMARY */}
      <div className="review-summary-grid">
        <div className="summary-card blue">
          <h3>Total Ulasan</h3>
          <h1>{loading ? '-' : (summary?.total_review ?? 0)}</h1>
          <span>Dari semua layanan</span>
        </div>

        <div className="summary-card green">
          <h3>Rating Rata-rata</h3>
          <h1>{loading ? '-' : (summary?.avg_rating ?? 0)}</h1>
          <span>Dari {summary?.total_review ?? 0} ulasan</span>
        </div>

        <div className="summary-card orange">
          <h3>Kepuasan Pelanggan</h3>
          <h1>{loading ? '-' : calculateSatisfaction()}%</h1>
          <span>Rating 4-5 bintang</span>
        </div>
      </div>

      {/* ERROR MESSAGE */}
      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      {/* REVIEW LIST */}
      <div className="review-container">
        {loading ? (
          <div className="loading-message">Memuat ulasan...</div>
        ) : reviews.length === 0 ? (
          <div className="empty-message">Tidak ada ulasan</div>
        ) : (
          reviews.map((item) => (
            <div className="review-card" key={item.id_review}>

              <div className="review-top">
                <div className="review-user">
                  <div className="user-avatar">
                    <MdPerson />
                  </div>
                  <div>
                    <h2>{item.service?.user?.nm_user || 'Pengguna'}</h2>
                    <div className="device-info">
                      <MdComputer />
                      <span>{item.service?.device?.nama_device || 'Device'}</span>
                    </div>
                  </div>
                </div>
                <span className="review-date">
                  {formatDate(item.created_at)}
                </span>
              </div>

              {/* STAR */}
              <div className="review-stars">
                {[...Array(5)].map((_, index) =>
                  index < item.rating ? (
                    <MdStar
                      key={index}
                      className="star-filled"
                    />
                  ) : (
                    <MdStarBorder
                      key={index}
                      className="star-empty"
                    />
                  )
                )}
              </div>

              {/* REVIEW TEXT */}
              <p className="review-text">
                {item.komentar}
              </p>

              {/* SERVICE INFO */}
              <div className="review-service-info">
                <span className="service-id">Service ID: #{item.service?.kode_service}</span>
                {item.service?.technician && (
                  <span className="technician-name">Teknisi: {item.service.technician.nm_teknisi}</span>
                )}
              </div>

              {/* ACTION BUTTONS */}
              <div className="review-actions">
                <button
                  onClick={() => handleMarkPositive(item.id_review)}
                  className={`btn-positive ${item.is_positive ? 'active' : ''}`}
                  title={item.is_positive ? 'Hapus tandai positif' : 'Tandai positif'}
                >
                  {item.is_positive ? (
                    <svg className="action-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <circle cx="12" cy="12" r="11" strokeWidth="2" />
                      <path d="M7 12l3 3 7-7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  ) : (
                    <svg className="action-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <circle cx="12" cy="12" r="11" strokeWidth="2" />
                      <path d="M7 12l3 3 7-7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.3" />
                    </svg>
                  )}
                  {item.is_positive ? 'Positif' : 'Tandai Positif'}
                </button>

                <button
                  onClick={() => handleMarkNegative(item.id_review)}
                  className={`btn-negative ${item.is_negative ? 'active' : ''}`}
                  title={item.is_negative ? 'Hapus tandai negatif' : 'Tandai negatif'}
                >
                  {item.is_negative ? (
                    <svg className="action-icon" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M5 2v20h2v-8h10l2-2v-8H7V2H5z" />
                    </svg>
                  ) : (
                    <svg className="action-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M5 2v20h2v-8h10l2-2v-8H7V2H5z" opacity="0.3" />
                    </svg>
                  )}
                  {item.is_negative ? 'Negatif' : 'Tandai Negatif'}
                </button>
              </div>

            </div>
          ))
        )}
      </div>

      {/* PAGINATION */}
      {!loading && totalPages > 1 && (
        <div className="pagination">
          <button
            onClick={() => fetchReviews(currentPage - 1, ratingFilter, search)}
            disabled={currentPage === 1}
            className="pagination-btn"
          >
            Sebelumnya
          </button>
          <span className="pagination-info">
            Halaman {currentPage} dari {totalPages}
          </span>
          <button
            onClick={() => fetchReviews(currentPage + 1, ratingFilter, search)}
            disabled={currentPage === totalPages}
            className="pagination-btn"
          >
            Selanjutnya
          </button>
        </div>
      )}

    </div>
  );
}

export default UlasanAdmin;