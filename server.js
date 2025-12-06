const http = require('http');
const { handleRequest } = require('./router');

const PORT = process.env.PORT || 3000;

const server = http.createServer(handleRequest);

server.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT}/`);
    console.log(`Для тестування використовуйте Postman або cURL.`);
});