export function formatDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString + 'T00:00');
    return date.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
    });
}

export function formatTime(time) {
    if (!time) return '';
    const [hours, minutes] = time.split(':').map(Number);
    const date = new Date();
    date.setHours(hours, minutes);
    return date.toLocaleTimeString('en-CA', {
        hour: 'numeric',
        minute: '2-digit',
    });
}
