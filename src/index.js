const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3003;
const HOST = '127.0.0.1';

const server = http.createServer((request, response) => {
  const url = new URL(request.url, `http://${HOST}`);

  function sendResponse(statusCode, contentType, message = '') {
    response.writeHead(statusCode, {
      'Content-Type': contentType,
    });
    response.end(message);
  }

  if (request.method !== 'GET') {
    return sendResponse(500, 'text/plain; charset=utf-8');
  }

  if ([...url.searchParams].length === 0) {
    return sendResponse(
      200,
      'text/plain; charset=utf-8',
      'Hello, World!'
    );
  }

  if (url.searchParams.has('hello')) {
    if (
      [...url.searchParams].length !== 1 ||
      !url.searchParams.get('hello')?.trim()
    ) {
      return sendResponse(
        400,
        'text/plain; charset=utf-8',
        'Enter a name'
      );
    }

    const name = url.searchParams.get('hello').trim();

    return sendResponse(
      200,
      'text/plain; charset=utf-8',
      `Hello ${name}`
    );
  }

  if (
    url.searchParams.has('users') &&
    url.searchParams.get('users') === '' &&
    [...url.searchParams].length === 1
  ) {
    const usersPath = path.join(__dirname, '../data/users.json');

    return fs.readFile(usersPath, 'utf8', (error, data) => {
      if (error) {
        return sendResponse(500, 'application/json; charset=utf-8');
      }

      try {
        JSON.parse(data);

        return sendResponse(
          200,
          'application/json; charset=utf-8',
          data
        );
      } catch {
        return sendResponse(500, 'application/json; charset=utf-8');
      }
    });
  }

  return sendResponse(500, 'text/plain; charset=utf-8');
});

server.listen(PORT, HOST, () => {
  console.log(`Server is running at http://${HOST}:${PORT}`);
});
