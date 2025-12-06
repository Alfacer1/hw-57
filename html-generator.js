
function sanitize(text) {
    if (typeof text !== 'string') {
        text = String(text);
    }
    return text.replace(/&/g, '&amp;')
               .replace(/</g, '&lt;');
}

function createHtmlPage(title, heading, paragraph) {
    const safeTitle = sanitize(title);
    const safeHeading = sanitize(heading);
    const safeParagraph = sanitize(paragraph);

    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>${safeTitle}</title>
</head>
<body>
    <h1>${safeHeading}</h1>
    <p>${safeParagraph}</p>
</body>
</html>
    `;
}

module.exports = {
    createHtmlPage,
    sanitize
};