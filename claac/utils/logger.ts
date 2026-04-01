export const sendLog = (message:string) => {
    fetch('http://localhost:8000/api/logs/', {
        method: 'POST',
        headers: {
            'Content-Type': 'text/plain',
        },
        body: message,
    })
    .catch((error) => {
        console.error('Error sending log:', error);
        sendLog(`Error sending log: ${JSON.stringify(error)}`);
    });
};
