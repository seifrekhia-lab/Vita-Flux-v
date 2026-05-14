const { io } = require('socket.io-client');

const socket = io('http://localhost:5000', { transports: ['websocket'] });

socket.on('connect', () => {
    console.log('✅ TEST CLIENT CONNECTED. Listening for events...');
});

socket.on('new_broadcast', (data) => {
    console.log('📢 EVENT RECEIVED FROM SERVER:', data);
});

socket.on('connect_error', (err) => {
    console.error('❌ CONNECTION ERROR:', err.message);
});

setTimeout(() => {
    console.log('Closing test client...');
    process.exit(0);
}, 30000); // Wait 30 seconds
