import React, { useState, useEffect } from 'react';
import './ulasan-teknisi.css';

import {
    MdStar,
    MdPerson,
} from 'react-icons/md';

import axiosInstance from '../../../utils/axios';
import { API_ENDPOINTS } from '../../../config/api';

function UlasanTeknisi() {

    // FILTER STATE
    const [ratingFilter, setRatingFilter] = useState('semua');

    // DATA STATE
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [totalReviews, setTotalReviews] = useState(0);
    const [avgRating, setAvgRating] = useState(0);

    // FETCH REVIEWS
    const fetchReviews = async (rating = 'semua') => {
        try {
            setLoading(true);
            setError(null);
            const params = {};
            if (rating !== 'semua') {
                params.rating = rating;
            }
            const response = await axiosInstance.get(API_ENDPOINTS.TEKNISI.REVIEWS, { params });
            setReviews(response.data.data);
            setTotalReviews(response.data.total);
            setAvgRating(response.data.avg_rating);
        } catch (err) {
            setError('Gagal memuat ulasan. Silakan coba lagi.');
        } finally {
            setLoading(false);
        }
    };

    // FETCH ON MOUNT
    useEffect(() => {
        fetchReviews();
    }, []);

    // HANDLE FILTER CHANGE
    const handleFilterChange = (rating) => {
        setRatingFilter(rating);
        fetchReviews(rating);
    };

    // FORMAT DATE
    const formatDate = (dateStr) => {
        if (!dateStr) return '-';
        const date = new Date(dateStr);
        return date.toLocaleDateString('id-ID', {
            day: '2-digit',
            month: 'long',
            year: 'numeric',
        });
    };

    return (
        <div className="review-page">

            {/* HEADER */}
            <div className="review-header">

                <div>
                    <h1>Ulasan Pelanggan</h1>
                    <p>
                        Pantau kepuasan pelanggan terhadap layanan service komputer.
                    </p>
                </div>

                {/* FILTER BINTANG */}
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

            {/* SUMMARY */}
            <div className="review-summary-grid">

                <div className="summary-card blue">
                    <h3>Total Ulasan</h3>
                    <h1>{totalReviews}</h1>
                </div>

                <div className="summary-card green">
                    <h3>Rating Rata-rata</h3>
                    <h1>{avgRating}</h1>
                </div>

            </div>

            {/* LOADING STATE */}
            {loading && (
                <div className="loading-state">
                    <p>Memuat ulasan...</p>
                </div>
            )}

            {/* ERROR STATE */}
            {!loading && error && (
                <div className="error-state">
                    <p>{error}</p>
                </div>
            )}

            {/* REVIEW LIST */}
            {!loading && !error && (
                <div className="review-container">

                    {reviews.length === 0 ? (
                        <div className="empty-state">
                            <p>Tidak ada ulasan</p>
                        </div>
                    ) : (
                        reviews.map((item) => (
                            <div className="review-card" key={item.id_review}>
                                <div className="review-top">
                                    <div className="review-user">
                                        <div className="user-avatar">
                                            <MdPerson />
                                        </div>
                                        <div>
                                            <h2>{item.service?.user?.nm_user ?? '-'}</h2>
                                        </div>
                                    </div>

                                    <span className="review-date">
                                        {formatDate(item.created_at)}
                                    </span>

                                </div>

                                {/* STAR */}
                                <div className="review-stars">
                                    {[...Array(item.rating)].map((_, index) => (
                                        <MdStar key={index} />
                                    ))}
                                </div>

                                {/* REVIEW TEXT */}
                                <p className="review-text">
                                    {item.komentar}
                                </p>

                            </div>
                        ))
                    )}

                </div>
            )}

        </div>
    );
}

export default UlasanTeknisi;
