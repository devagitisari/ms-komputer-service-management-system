import "./Loading.css";

export const Loading = ({ message = "Memuat..." }) => {
    return (
        <div className="loading-container">
            <div className="loading-content">
                <div className="loading-dots">
                    <div className="dot"></div>
                    <div className="dot"></div>
                    <div className="dot"></div>
                </div>

                <p className="loading-text">{message}</p>
            </div>
        </div>
    );
};

export default Loading;