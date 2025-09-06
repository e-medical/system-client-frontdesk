// src/pages/VerificationPool.tsx
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Cookies from "js-cookie";

const VerificationPool = () => {
    const navigate = useNavigate();

    useEffect(() => {
        const token = Cookies.get("authToken");

        if (token) {
            // ✅ Token exists - wait and redirect
            const timer = setTimeout(() => {
                navigate("/dashboard");

            }, 0);

            return () => clearTimeout(timer); // Cleanup
        } else {
            Cookies.set('currentApp', 'FRONT_DESK');
            // ❌ No token - redirect immediately or show error
            window.location.href = "http://localhost:4200/"; // Or show a message or login page
        }
    }, [navigate]);

    return (
        <div className="h-screen flex items-center justify-center bg-gray-100">
            <h1 className="text-2xl font-bold">Verifying your access...</h1>
        </div>
    );
};

export default VerificationPool;
