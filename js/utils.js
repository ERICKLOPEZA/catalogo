
const Utils = {
    formatCurrency: (amount) => {
        return new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' }).format(amount);
    },

    formatDate: (isoString) => {
        return new Date(isoString).toLocaleDateString('es-CL', {
            year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
        });
    },

    generateExcel: (data, fileName) => {
        // Wrapper for XLSX (SheetJS)
        if (!window.XLSX) {
            alert('Librería de Excel no cargada');
            return;
        }
        const ws = XLSX.utils.json_to_sheet(data);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Datos");
        XLSX.writeFile(wb, `${fileName}.xlsx`);
    }
};

window.Utils = Utils;
