const http = require('http');
const fs = require('fs');

http.createServer((req, res) => {
    let message = '';

    req.on('data', chunk => {
        message += chunk;
    });

    req.on('end', () => {
       if(message != ''){
        fs.appendFileSync('./logs/log.txt', message + '\n');
       }
        res.end('Message logged');
    });
}).listen(8085, () => {
    console.log('Log server running on port 8085');
});