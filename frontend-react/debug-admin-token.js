// Debug script untuk cek token admin di localStorage
// Jalankan di browser console untuk debug

console.log("=== Debug Admin Authentication ===");
console.log("Current URL:", window.location.pathname);

// Check tokens
const adminToken = localStorage.getItem('admin_token');
const userToken = localStorage.getItem('token');
const techToken = localStorage.getItem('teknisi_token');
const ownerToken = localStorage.getItem('owner_token');

console.log("Admin Token:", adminToken ? "✅ Exists" : "❌ Missing");
console.log("User Token:", userToken ? "✅ Exists" : "❌ Missing");
console.log("Tech Token:", techToken ? "✅ Exists" : "❌ Missing");
console.log("Owner Token:", ownerToken ? "✅ Exists" : "❌ Missing");

// Check admin user data
const adminUser = localStorage.getItem('admin_user');
console.log("Admin User Data:", adminUser ? JSON.parse(adminUser) : "❌ Missing");

// Test API call
if (adminToken) {
    console.log("Testing API call with admin token...");

    fetch('http://localhost:8000/api/admin/tech-notes', {
        headers: {
            'Authorization': `Bearer ${adminToken}`,
            'Accept': 'application/json',
            'Content-Type': 'application/json'
        }
    })
        .then(response => {
            console.log("API Response Status:", response.status);
            return response.json();
        })
        .then(data => {
            console.log("API Response Data:", data);
        })
        .catch(error => {
            console.error("API Error:", error);
        });
} else {
    console.log("❌ Cannot test API - no admin token");
}

console.log("=== End Debug ===");