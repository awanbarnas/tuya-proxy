const express = require('express');
const axios = require('axios');
const CryptoJS = require('crypto-js');
const app = express();
app.use(express.json());

const accessId = '75vtu9tpeqxrxjwte4su';
const accessKey = 'ae2d6ddcb9814ed4b42e48cf872ffbce';

// UBAH BAGIAN INI: Ganti dari tuyain ke openapi.tuyasg.com (Singapore/Asia)
const baseUrl = 'https://openapi.tuyasg.com'; 

async function getToken() {
  const t = Date.now().toString();
  const path = '/v1.0/token?grant_type=1';
  const sign = CryptoJS.HmacSHA256(accessId + t + 'GET\n' + CryptoJS.SHA256('').toString() + '\n\n' + path, accessKey).toString().toUpperCase();
  const res = await axios.get(baseUrl + path, { headers: { 'client_id': accessId, 'sign': sign, 't': t, 'sign_method': 'HMAC-SHA256' } });
  return res.data.result.access_token;
}

app.post('/toggle', async (req, res) => {
  try {
    const { deviceId, action } = req.body;
    const token = await getToken();
    const t = Date.now().toString();
    const path = `/v1.0/devices/${deviceId}/commands`;
    
    // UBAH BAGIAN INI: Supaya fleksibel menerima true/false baik berupa teks maupun boolean asli dari PHP
    const isTrue = action === true || action === 'true';
    const body = { commands: [{ code: 'switch_1', value: isTrue }] };
    
    const bodyHash = CryptoJS.SHA256(JSON.stringify(body)).toString();
    const sign = CryptoJS.HmacSHA256(accessId + token + t + 'POST\n' + bodyHash + '\n\n' + path, accessKey).toString().toUpperCase();
    
    const response = await axios.post(baseUrl + path, body, {
      headers: { 'client_id': accessId, 'access_token': token, 'sign': sign, 't': t, 'sign_method': 'HMAC-SHA256', 'Content-Type': 'application/json' }
    });
    res.json(response.data);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.listen(process.env.PORT || 3000);
