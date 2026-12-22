/**
 * REST API client, formatting helpers, CSV export, and toast/loading utilities.
 */
const ApiClient = (() => {
    let activeRequests = 0;

    function setLoading(isLoading) {
        const bar = document.getElementById('globalLoadingBar');
        if (!bar) return;
        activeRequests += isLoading ? 1 : -1;
        if (activeRequests < 0) activeRequests = 0;
        bar.classList.toggle('active', activeRequests > 0);
    }

    async function request(url, options = {}) {
        setLoading(true);
        try {
            const config = {
                headers: {
                    'Content-Type': 'application/json',
                    ...(options.headers || {})
                },
                ...options
            };
            const response = await fetch(url, config);
            const text = await response.text();
            let payload = null;
            if (text) {
                try {
                    payload = JSON.parse(text);
                } catch {
                    payload = { message: text };
                }
            }

            if (!response.ok) {
                const msg = (payload && payload.message)
                    ? payload.message
                    : `Request failed with status ${response.status}`;
                const err = new Error(msg);
                err.status = response.status;
                err.payload = payload;
                throw err;
            }
            return payload;
        } finally {
            setLoading(false);
        }
    }

    return {
        get: (url) => request(url, { method: 'GET' }),
        post: (url, body) => request(url, { method: 'POST', body: JSON.stringify(body) }),
        put: (url, body) => request(url, { method: 'PUT', body: JSON.stringify(body) }),
        del: (url) => request(url, { method: 'DELETE' })
    };
})();

const UiUtils = {
    escapeHtml(value) {
        if (value === null || value === undefined) return '';
        return String(value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    },

    formatDate(dateStr) {
        if (!dateStr) return '—';
        const date = new Date(dateStr);
        if (Number.isNaN(date.getTime())) return dateStr;
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    },

    formatDateTime(dateStr) {
        if (!dateStr) return '—';
        const date = new Date(dateStr);
        if (Number.isNaN(date.getTime())) return dateStr;
        return date.toLocaleString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    },

    showToast(message, type = 'success', title = null) {
        const container = document.getElementById('toastContainer');
        if (!container) return;

        const styles = {
            success: { bg: 'text-bg-success', icon: 'bi-check-circle-fill', heading: title || 'Success' },
            error: { bg: 'text-bg-danger', icon: 'bi-exclamation-triangle-fill', heading: title || 'Error' },
            warning: { bg: 'text-bg-warning', icon: 'bi-exclamation-circle-fill', heading: title || 'Notice' },
            info: { bg: 'text-bg-primary', icon: 'bi-info-circle-fill', heading: title || 'Info' }
        };
        const cfg = styles[type] || styles.info;

        const toastEl = document.createElement('div');
        toastEl.className = `toast border-0 shadow-lg mb-2 ${cfg.bg}`;
        toastEl.setAttribute('role', 'alert');
        toastEl.innerHTML = `
            <div class="d-flex align-items-center p-2">
                <div class="toast-body d-flex align-items-start gap-2">
                    <i class="bi ${cfg.icon} fs-5 mt-1"></i>
                    <div>
                        <div class="fw-bold">${this.escapeHtml(cfg.heading)}</div>
                        <div class="small">${this.escapeHtml(message)}</div>
                    </div>
                </div>
                <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
            </div>
        `;
        container.appendChild(toastEl);
        const toast = new bootstrap.Toast(toastEl, { delay: 4200 });
        toast.show();
        toastEl.addEventListener('hidden.bs.toast', () => toastEl.remove());
    },

    downloadCsv(filename, headers, rows) {
        const escapeCell = (val) => {
            const s = val === null || val === undefined ? '' : String(val);
            if (s.includes(',') || s.includes('"') || s.includes('\n')) {
                return `"${s.replace(/"/g, '""')}"`;
            }
            return s;
        };
        const lines = [
            headers.map(escapeCell).join(','),
            ...rows.map(row => row.map(escapeCell).join(','))
        ];
        const blob = new Blob([lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(link.href);
    },

    capacityColorClass(available, max) {
        if (!max || available <= 0) return 'bg-danger';
        const ratio = (max - available) / max;
        if (ratio >= 0.8) return 'bg-warning';
        return 'bg-primary';
    }
};
