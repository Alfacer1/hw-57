
const url = require('url');
const querystring = require('querystring');
const { createHtmlPage, sanitize } = require('./html-generator');

const MAX_BODY_SIZE = 1024 * 1024; 

function handleRequest(req, res) {
    const parsedUrl = url.parse(req.url, true);
    const path = parsedUrl.pathname;
    const method = req.method;

    const sendResponse = (statusCode, title, heading, paragraph) => {
        res.writeHead(statusCode, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(createHtmlPage(title, heading, paragraph));
    };
    
    req.on('error', (err) => {
        console.error('Request Error:', err);
        if (!res.headersSent) {
            sendResponse(500, 'Server Error', '500 Internal Server Error', 'An unexpected error occurred.');
        }
    });

    if (method === 'GET') {
        if (path === '/') {
            sendResponse(200, 'Home Page', 'Welcome to the Home Page', 'Hello!');
        } else if (path === '/about') {
            sendResponse(200, 'About Us', 'About', 'Learn more about us.');
        } else if (path === '/contact') {
            sendResponse(200, 'Contact Us', 'Contact', 'Get in touch.');
        } else {
            sendResponse(404, 'Not Found', '404 Not Found', 'Page Not Found.');
        }

    } else if (method === 'POST' && path === '/submit') {
        let body = '';
        let bodyLength = 0;

        req.on('data', chunk => {
            bodyLength += chunk.length;
            
            if (bodyLength > MAX_BODY_SIZE) {
                req.destroy(); 
                if (!res.headersSent) {
                    sendResponse(413, 'Payload Too Large', '413 Payload Too Large', 'Request body exceeds 1MB limit.');
                }
                return;
            }
            body += chunk.toString();
        });

        req.on('end', () => {
            if (res.headersSent) return;
            
            const contentType = req.headers['content-type'];

            if (contentType && contentType.startsWith('application/x-www-form-urlencoded')) {
                const postData = querystring.parse(body);
                const name = postData.name;
                const email = postData.email;

                if (!name || name.trim() === '' || !email || email.trim() === '') {
                    sendResponse(400, 'Bad Request', '400 Bad Request', 'Invalid form data. Both name and email are required.');
                    return;
                }

                const safeName = sanitize(name);
                const safeEmail = sanitize(email);

                const confirmationPage = createHtmlPage(
                    "Form Submitted", 
                    "Form Submitted", 
                    `Name: [Отримане ім'я: **${safeName}**] | Email: [Отриманий email: **${safeEmail}**]`
                );

                res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
                res.end(confirmationPage);

            } else {
                 sendResponse(400, 'Bad Request', '400 Bad Request', 'Unsupported Content-Type. Server requires application/x-www-form-urlencoded.');
            }
        });

    } else {
        sendResponse(405, 'Method Not Allowed', '405 Method Not Allowed', 'The requested method is not allowed for this resource.');
    }
}

module.exports = {
    handleRequest
};