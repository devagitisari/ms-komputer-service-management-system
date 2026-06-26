import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

export const LoginSuccess = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();

    useEffect(() => {
        const token = searchParams.get('token');

        if (token) {
            // Simpan token ke localStorage
            localStorage.setItem('token', token);

            // Redirect ke home
            navigate('/home', { replace: true });
        } else {
            // Kalau tidak ada token, redirect ke login
            navigate('/login-akun', { replace: true });
        }
    }, [searchParams, navigate]);

    return (
        <div style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            height: '100vh',
            fontSize: '18px',
            color: '#64748b'
        }}>
            <div>
                <p>Memproses login...</p>
            </div>
        </div>
    );
};
