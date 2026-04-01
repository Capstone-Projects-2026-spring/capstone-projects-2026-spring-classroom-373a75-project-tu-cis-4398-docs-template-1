export const sendLog = (message:string) => {
    fetch('http://127.0.0.1:8085', {
        method: 'POST',
        headers: {
            'Content-Type': 'text/plain',
        },
        body: message,
    })
    .catch((error) => {
        console.error('Error sending log to Mac:', error);
    });
};
