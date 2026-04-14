module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { action, ...body } = req.body;

    const endpoint = action === 'info'
      ? 'https://api.waymb.com/transactions/info'
      : 'https://api.waymb.com/transactions/create';

    console.log('[WayMB] Calling:', endpoint, JSON.stringify(body));

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    const text = await response.text();
    console.log('[WayMB] Raw response:', text);

    let data;
    try {
      data = JSON.parse(text);
    } catch(e) {
      data = { error: 'Invalid JSON from API', raw: text };
    }

    return res.status(200).json(data);
  } catch (err) {
    console.error('[WayMB] Proxy error:', err);
    return res.status(200).json({ error: 'Proxy error', message: err.message });
  }
};
