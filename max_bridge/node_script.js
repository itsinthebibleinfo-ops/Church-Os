const http = require('http');

exports.prompt = function(prompt_text) {
  console.log('Received prompt:', prompt_text);
  // Post to Python server
  const data = JSON.stringify({ prompt: prompt_text, top_k: 3 });
  const options = {
    hostname: '127.0.0.1',
    port: 8000,
    path: '/retrieve',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': data.length
    }
  };
  const req = http.request(options, (res) => {
    res.on('data', (chunk) => console.log('Response:', chunk.toString()));
  });
  req.on('error', (e) => console.error('Error:', e));
  req.write(data);
  req.end();
};

exports.bang = function() {
  console.log('Received bang');
  // Perhaps trigger something, but for now, do nothing
};