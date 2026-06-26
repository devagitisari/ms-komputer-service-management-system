/**
 * Format angka menjadi format Rupiah Indonesia
 * @param {number|string} amount - Jumlah yang akan diformat
 * @returns {string} Format Rupiah (contoh: Rp 50.000)
 */
export const formatCurrency = (amount) => {
    const numAmount = Number(amount) || 0;
    return `Rp ${numAmount.toLocaleString('id-ID')}`;
};

/**
 * Format angka menjadi format Rupiah dengan desimal
 * @param {number|string} amount - Jumlah yang akan diformat
 * @param {number} decimals - Jumlah digit desimal (default: 2)
 * @returns {string} Format Rupiah dengan desimal (contoh: Rp 50.000,00)
 */
export const formatCurrencyWithDecimals = (amount, decimals = 2) => {
    const numAmount = Number(amount) || 0;
    return `Rp ${numAmount.toLocaleString('id-ID', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals
    })}`;
};

/**
 * Parse string Rupiah menjadi angka
 * @param {string} rupiahString - String Rupiah (contoh: "Rp 50.000")
 * @returns {number} Angka hasil parsing
 */
export const parseCurrency = (rupiahString) => {
    if (typeof rupiahString !== 'string') return Number(rupiahString) || 0;

    // Hapus "Rp", spasi, dan titik pemisah ribuan
    const cleanString = rupiahString.replace(/Rp\s?/g, '').replace(/\./g, '').replace(/,/g, '.');
    return Number(cleanString) || 0;
};
