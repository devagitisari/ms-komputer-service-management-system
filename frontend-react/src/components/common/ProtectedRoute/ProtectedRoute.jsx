import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({
    children,
    type = 'user', // 'user', 'admin', 'technician', 'owner'
    redirectTo = '/login-akun'
}) => {
    let token;

    switch (type) {
        case 'admin':
            token = localStorage.getItem('admin_token');
            redirectTo = '/login-admin';
            break;
        case 'technician':
            token = localStorage.getItem('teknisi_token');
            redirectTo = '/login-tech';
            break;
        case 'owner':
            token = localStorage.getItem('owner_token');
            redirectTo = '/login-owner';
            break;
        default:
            token = localStorage.getItem('token');
            redirectTo = '/login-akun';
    }

    if (!token) {
        return <Navigate to={redirectTo} replace />;
    }

    return children;
};

export default ProtectedRoute;