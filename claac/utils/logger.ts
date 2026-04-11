export const sendLog = (message: string) => {

    const timestamp = new Date().toISOString();
    const formattedMessage = `[${timestamp}] ${message}`;

    fetch('http://localhost:8000/api/logs/', {
        method: 'POST',
        headers: {
            'Content-Type': 'text/plain',
        },
        body: formattedMessage,
    })
    .catch((error) => {
        console.warn('Failed to send log to server:', error);
    });
};
