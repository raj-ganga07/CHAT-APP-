// Ensure your imports at the top match your folder structure exactly
const Messages = require('../models/message'); 
const User = require('../models/users');

module.exports = function(io) {
    let onlineUsers = {}; 

    io.on('connection', (socket) => {
        socket.on('user-online', async (userId) => {
            onlineUsers[userId] = socket.id;
            await User.findByIdAndUpdate(userId, { online: true });
            io.emit('update-users', onlineUsers);
        });

        // FIXED SEND-MESSAGE LOGIC
        socket.on('send-message', async ({ senderId, receiverId, text }) => {
            try {
                // 1. Save to DB (Included 'text' so Mongoose doesn't complain)
                const message = await Messages.create({ 
                    sender: senderId, 
                    receiver: receiverId, 
                    text: text 
                });

                // 2. Emit to Receiver (Fixed 'online' vs 'onlineUsers' typo)
                if (onlineUsers[receiverId]) {
                    // Use 'onlineUsers' (the variable you defined at the top)
                    io.to(onlineUsers[receiverId]).emit('receive-message', message);
                }
            } catch (err) {
                console.error("Database Error:", err.message);
            }
        });

        socket.on('typing', ({ senderId, receiverId, isTyping }) => {
            if (onlineUsers[receiverId]) {
                io.to(onlineUsers[receiverId]).emit('typing', { senderId, isTyping });
            }
        });

        socket.on('disconnect', async () => {
            for (const [userId, sockId] of Object.entries(onlineUsers)) {
                if (sockId === socket.id) {
                    await User.findByIdAndUpdate(userId, { online: false });
                    delete onlineUsers[userId];
                    io.emit('update-users', onlineUsers);
                }
            }
        });
    });
};