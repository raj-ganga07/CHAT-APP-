const express = require('express');
const mongoose = require('mongoose');
const cookieParser = require('cookie-parser');
const path = require('path');
const http = require('http');
const { Server } = require('socket.io');
const { PORT, MONGO_URI } = require('./config');

const authRoutes = require('./backend/routes/auth');
const userRoutes = require('./backend/routes/user');
const messageRoutes = require('./backend/routes/messages');
const socketHandler = require('./backend/socket/socket');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.json());
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

// Routes
app.use('/auth', authRoutes);
app.use('/users', userRoutes);
app.use('/messages', messageRoutes);
app.get('/', (req, res) => {
  
        return res.redirect('/login.html');

});

// Socket.IO
socketHandler(io);

mongoose.connect(MONGO_URI)
  .then(() => {
    console.log('MongoDB connected');
    server.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
  })
  .catch(err => console.error(err));
