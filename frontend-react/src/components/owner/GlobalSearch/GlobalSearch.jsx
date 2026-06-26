import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { MdSearch, MdClose } from 'react-icons/md';
import axiosInstance from '../../../utils/axios';
import { API_ENDPOINTS } from '../../../config/api';
import './GlobalSearch.css';

export default function GlobalSearch() {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState(null);
    const [loading, setLoading] = useState(false);
    const [showResults, setShowResults] = useState(false);
    const searchRef = useRef(null);
    const navigate = useNavigate();

    // Debounce search
    useEffect(() => {
        if (query.length < 2) {
            setResults(null);
            setShowResults(false);
            return;
        }

        const timeout = setTimeout(async () => {
            setLoading(true);
            try {
                const res = await axiosInstance.get(API_ENDPOINTS.ADMIN.SEARCH, {
                    params: { q: query }
                });
                setResults(res.data);
                setShowResults(true);
            } catch (err) {
                console.error('Search error:', err);
            } finally {
                setLoading(false);
            }
        }, 300);

        return () => clearTimeout(timeout);
    }, [query]);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (searchRef.current && !searchRef.current.contains(e.target)) {
                setShowResults(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleServiceClick = (service) => {
        navigate(`/admin/detail-perbaikan/${service.id}`);
        setQuery('');
        setShowResults(false);
    };

    const handleCustomerClick = (customer) => {
        navigate(`/admin/data-pelanggan`);
        setQuery('');
        setShowResults(false);
    };

    const handleClear = () => {
        setQuery('');
        setResults(null);
        setShowResults(false);
    };

    const hasResults = results && (
        results.services?.length > 0 ||
        results.customers?.length > 0 ||
        results.technicians?.length > 0 ||
        results.notes?.length > 0 ||
        results.payments?.length > 0
    );

    return (
        <div className="global-search" ref={searchRef}>
            <div className="search-input-wrapper">
                <MdSearch className="search-icon" />
                <input
                    type="text"
                    className="search-input"
                    placeholder="Search operations..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onFocus={() => query.length >= 2 && setShowResults(true)}
                />
                {query && (
                    <button className="clear-btn" onClick={handleClear}>
                        <MdClose />
                    </button>
                )}
            </div>

            {showResults && (
                <div className="search-results">
                    {loading && (
                        <div className="search-loading">Mencari...</div>
                    )}

                    {!loading && !hasResults && (
                        <div className="no-results">Tidak ada hasil ditemukan</div>
                    )}

                    {!loading && hasResults && (
                        <>
                            {/* Services */}
                            {results.services?.length > 0 && (
                                <div className="result-section">
                                    <div className="result-header">Services</div>
                                    {results.services.map((service) => (
                                        <div
                                            key={service.id}
                                            className="result-item"
                                            onClick={() => handleServiceClick(service)}
                                        >
                                            <div className="result-title">{service.code}</div>
                                            <div className="result-subtitle">
                                                {service.customer} • {service.device}
                                            </div>
                                            <div className="result-meta">
                                                <span className={`status-badge ${service.status}`}>
                                                    {service.status}
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* Customers */}
                            {results.customers?.length > 0 && (
                                <div className="result-section">
                                    <div className="result-header">Customers</div>
                                    {results.customers.map((customer) => (
                                        <div
                                            key={customer.id}
                                            className="result-item"
                                            onClick={() => handleCustomerClick(customer)}
                                        >
                                            <div className="result-title">{customer.name}</div>
                                            <div className="result-subtitle">{customer.email}</div>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* Payments */}
                            {results.payments?.length > 0 && (
                                <div className="result-section">
                                    <div className="result-header">Payments</div>
                                    {results.payments.map((payment) => (
                                        <div
                                            key={payment.id}
                                            className="result-item"
                                        >
                                            <div className="result-title">{payment.code}</div>
                                            <div className="result-subtitle">
                                                {payment.customer} • Rp {Number(payment.amount).toLocaleString('id-ID')}
                                            </div>
                                            <div className="result-meta">
                                                <span className={`status-badge ${payment.status}`}>
                                                    {payment.status}
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </>
                    )}
                </div>
            )}
        </div>
    );
}
