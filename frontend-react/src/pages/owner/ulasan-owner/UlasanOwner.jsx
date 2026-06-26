import React, { useState, useEffect } from 'react';
import './UlasanOwner.css';
import axiosInstance from '../../../utils/axios';
import { API_ENDPOINTS } from '../../../config/api';
import {
    MdStar,
    MdPerson,
    MdComputer,
    MdSearch,
    MdVisibility,
    MdRateReview
} from 'react-icons/md';

function UlasanOwner() {
    // STATE
    const [reviews, setReviews] = useState([]);
    const [summary, setSummary] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [ratingFilter, setRatingFilter] = useState('semua');
    const [search, setSearch] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [selectedReview, setSelectedReview] = useState(null);
    const [stats, setStats] = useState({
        totalUlasan: 0,
        ratingRataan: 0,
        ulasanPositif: 0,
        ulasanBulanIni: 0
    });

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

            const response = await axiosInstance.get(API_ENDPOINTS.OWNER.REVIEWS, { params });

            setSummary(response.data.summary);
            setReviews(response.data.data?.data || response.data.data || []);
            setTotalPages(response.data.data?.last_page || 1);
            setCurrentPage(page);
        } catch (err) {
            setError('Gagal memuat ulasan');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    // Fetch stats
    useEffect(() => {
        const fetchStats = async () => {
            try {
                // Get all reviews for stats calculation
                const reviewsRes = await axiosInstance.get(API_ENDPOINTS.OWNER.REVIEWS, {
                    params: { per_page: 1000 } // Get all reviews for accurate stats
                });

                const allReviews = reviewsRes.data.data?.data || reviewsRes.data.data || [];

                if (Array.isArray(allReviews)) {
                    const totalReviews = allReviews.length;

                    // Calculate average rating
                    const totalRating = allReviews.reduce((sum, review) => sum + (review.rating || 0), 0);
                    const avgRating = totalReviews > 0 ? totalRating / totalReviews : 0;

                    // Count positive reviews (4-5 stars)
                    const positiveReviews = allReviews.filter(review => review.rating >= 4).length;

                    // Count reviews this month
                    const currentMonth = new Date().getMonth();
                    const currentYear = new Date().getFullYear();
                    const thisMonthReviews = allReviews.filter(review => {
                        const reviewDate = new Date(review.created_at);
                        return reviewDate.getMonth() === currentMonth && reviewDate.getFullYear() === currentYear;
                    }).length;

                    setStats({
                        totalUlasan: totalReviews,
                        ratingRataan: avgRating,
                        ulasanPositif: positiveReviews,
                        ulasanBulanIni: thisMonthReviews
                    });
                }
            } catch (err) {
                console.error('Error fetching stats:', err);
            }
        };

        fetchStats();
    }, []);

    useEffect(() => {
        fetchReviews(currentPage, ratingFilter, search);
    }, [currentPage, ratingFilter, search]);

    // HANDLE SEARCH
    const handleSearch = (e) => {
        setSearch(e.target.value);
        setCurrentPage(1); // Reset to first page when searching
    };

    // HANDLE FILTER
    const handleRatingFilter = (rating) => {
        setRatingFilter(rating);
        setCurrentPage(1); // Reset to first page when filtering
    };

    // HANDLE PAGINATION
    const handlePageChange = (page) => {
        setCurrentPage(page);
    };

    // RENDER STARS
    const renderStars = (rating) => {
        const stars = [];
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 !== 0;

        for (let i = 0; i < 5; i++) {
            if (i < fullStars) {
                stars.push(<MdStar key={i} className="star filled" />);
            } else if (i === fullStars && hasHalfStar) {
                stars.push(<MdStar key={i} className="star half" />);
            } else {
                stars.push(<MdStar key={i} className="star empty" />);
            }
        }
        return stars;
    };

    // FORMAT DATE
    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('id-ID', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    // HANDLE DETAIL REVIEW
    const handleDetailReview = async (review) => {
        try {
            const response = await axiosInstance.get(API_ENDPOINTS.OWNER.REVIEW_DETAIL(review.id));
            setSelectedReview(response.data.data || response.data);
        } catch (err) {
            console.error('Error fetching review detail:', err);
            setSelectedReview(review); // Fallback to basic review data
        }
    };

    if (loading && currentPage === 1) {
        return (
            <div className="loading-container">
                <div className="loading-spinner"></div>
                <p>Memuat ulasan...</p>
            </div>
        );
    }

    return (
        <div className="ulasan-owner">
            <div className="page-header">
                <h1>Ulasan Pelanggan</h1>
                <p>Pantau dan kelola ulasan dari pelanggan</p>
            </div>

            {/* Stats Cards */}
            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-icon">
                        <MdRateReview />
                    </div>
                    <div className="stat-content">
                        <h3>{stats.totalUlasan}</h3>
                        <p>Total Ulasan</p>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon rating">
                        <MdStar />
                    </div>
                    <div className="stat-content">
                        <h3>{stats.ratingRataan.toFixed(1)}</h3>
                        <p>Rating Rata-rata</p>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon positive">
                        <MdStar />
                    </div>
                    <div className="stat-content">
                        <h3>{stats.ulasanPositif}</h3>
                        <p>Ulasan Positif (4-5★)</p>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon monthly">
                        <MdRateReview />
                    </div>
                    <div className="stat-content">
                        <h3>{stats.ulasanBulanIni}</h3>
                        <p>Ulasan Bulan Ini</p>
                    </div>
                </div>
            </div>

            {/* Controls */}
            <div className="controls-section">
                {/* Search */}
                <div className="search-input-container">
                    <MdSearch className="search-icon" />
                    <input
                        type="text"
                        placeholder="Cari ulasan berdasarkan nama pelanggan atau komentar..."
                        value={search}
                        onChange={handleSearch}
                        className="search-input"
                    />
                </div>

                {/* Rating Filter */}
                <div className="rating-filter">
                    <button
                        className={`filter-btn ${ratingFilter === 'semua' ? 'active' : ''}`}
                        onClick={() => handleRatingFilter('semua')}
                    >
                        Semua
                    </button>
                    {[5, 4, 3, 2, 1].map(rating => (
                        <button
                            key={rating}
                            className={`filter-btn ${ratingFilter === rating.toString() ? 'active' : ''}`}
                            onClick={() => handleRatingFilter(rating.toString())}
                        >
                            {rating} ★
                        </button>
                    ))}
                </div>
            </div>

            {/* Content */}
            <div className="content-section">
                {/* Reviews List */}
                <div className="reviews-section">
                    {error && (
                        <div className="error-message">
                            <p>{error}</p>
                        </div>
                    )}

                    {reviews.length === 0 ? (
                        <div className="empty-state">
                            <MdRateReview />
                            <h3>Tidak ada ulasan</h3>
                            <p>Belum ada ulasan yang sesuai dengan filter yang dipilih</p>
                        </div>
                    ) : (
                        <>
                            <div className="reviews-grid">
                                {reviews.map((review) => (
                                    <div key={review.id} className="review-card">
                                        <div className="review-header">
                                            <div className="customer-info">
                                                <div className="customer-avatar">
                                                    <MdPerson />
                                                </div>
                                                <div className="customer-details">
                                                    <h4>{review.user?.name || 'Pelanggan'}</h4>
                                                    <p className="service-info">
                                                        <MdComputer />
                                                        {review.service?.device_type} - {review.service?.device_brand}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="rating-display">
                                                <div className="stars">
                                                    {renderStars(review.rating)}
                                                </div>
                                                <span className="rating-number">{review.rating}</span>
                                            </div>
                                        </div>

                                        <div className="review-content">
                                            <p className="review-text">
                                                {review.comment?.length > 150
                                                    ? `${review.comment.substring(0, 150)}...`
                                                    : review.comment || 'Tidak ada komentar'}
                                            </p>
                                            <div className="review-meta">
                                                <span className="review-date">{formatDate(review.created_at)}</span>
                                                <button
                                                    className="btn-view-detail"
                                                    onClick={() => handleDetailReview(review)}
                                                >
                                                    <MdVisibility />
                                                    Lihat Detail
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Pagination */}
                            {totalPages > 1 && (
                                <div className="pagination">
                                    <button
                                        className="page-btn"
                                        onClick={() => handlePageChange(currentPage - 1)}
                                        disabled={currentPage === 1}
                                    >
                                        Sebelumnya
                                    </button>

                                    <div className="page-numbers">
                                        {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                                            let pageNum;
                                            if (totalPages <= 5) {
                                                pageNum = i + 1;
                                            } else if (currentPage <= 3) {
                                                pageNum = i + 1;
                                            } else if (currentPage >= totalPages - 2) {
                                                pageNum = totalPages - 4 + i;
                                            } else {
                                                pageNum = currentPage - 2 + i;
                                            }

                                            return (
                                                <button
                                                    key={pageNum}
                                                    className={`page-number ${currentPage === pageNum ? 'active' : ''}`}
                                                    onClick={() => handlePageChange(pageNum)}
                                                >
                                                    {pageNum}
                                                </button>
                                            );
                                        })}
                                    </div>

                                    <button
                                        className="page-btn"
                                        onClick={() => handlePageChange(currentPage + 1)}
                                        disabled={currentPage === totalPages}
                                    >
                                        Selanjutnya
                                    </button>
                                </div>
                            )}
                        </>
                    )}
                </div>

                {/* Detail Panel */}
                {selectedReview && (
                    <div className="detail-panel">
                        <div className="detail-header">
                            <h3>Detail Ulasan</h3>
                            <button
                                className="close-btn"
                                onClick={() => setSelectedReview(null)}
                            >
                                ×
                            </button>
                        </div>

                        <div className="detail-content">
                            {/* Customer Info */}
                            <div className="detail-section">
                                <h4>Informasi Pelanggan</h4>
                                <div className="customer-profile">
                                    <div className="customer-avatar large">
                                        <MdPerson />
                                    </div>
                                    <div className="customer-info">
                                        <h5>{selectedReview.user?.name || 'Pelanggan'}</h5>
                                        <p>{selectedReview.user?.email}</p>
                                        <p>{selectedReview.user?.phone || '-'}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Service Info */}
                            <div className="detail-section">
                                <h4>Informasi Layanan</h4>
                                <div className="service-details">
                                    <div className="detail-item">
                                        <label>Perangkat:</label>
                                        <span>{selectedReview.service?.device_type} - {selectedReview.service?.device_brand}</span>
                                    </div>
                                    <div className="detail-item">
                                        <label>Kategori:</label>
                                        <span>{selectedReview.service?.kategori_maintenance?.name}</span>
                                    </div>
                                    <div className="detail-item">
                                        <label>Teknisi:</label>
                                        <span>{selectedReview.service?.technician?.name || 'Tidak ada'}</span>
                                    </div>
                                    <div className="detail-item">
                                        <label>Tanggal Selesai:</label>
                                        <span>{selectedReview.service?.completed_at ? formatDate(selectedReview.service.completed_at) : '-'}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Review Details */}
                            <div className="detail-section">
                                <h4>Detail Ulasan</h4>
                                <div className="review-details">
                                    <div className="rating-section">
                                        <label>Rating:</label>
                                        <div className="rating-display">
                                            <div className="stars large">
                                                {renderStars(selectedReview.rating)}
                                            </div>
                                            <span className="rating-number large">{selectedReview.rating}/5</span>
                                        </div>
                                    </div>

                                    <div className="comment-section">
                                        <label>Komentar:</label>
                                        <div className="comment-text">
                                            {selectedReview.comment || 'Tidak ada komentar'}
                                        </div>
                                    </div>

                                    <div className="review-meta">
                                        <div className="detail-item">
                                            <label>Tanggal Ulasan:</label>
                                            <span>{formatDate(selectedReview.created_at)}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default UlasanOwner;