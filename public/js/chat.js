/*
 handles real-time messaging, UI updates, and session management
 */

let currentChatUser = null;
let socket;
let myUserId;
let allUsers = [];

async function init() {
    // 1. security Check: If no session, kick to login
    const meRes = await fetch('/users/me');
    if (!meRes.ok) return (window.location.href = '/login.html');
    
    const me = await meRes.json();
    myUserId = me._id;

    // 2. initialize socket connection
    socket = io();

    // 3. inform server we are online (matches your socket.js 'user-online')
    socket.emit('user-online', myUserId);

    // 4. load user Sidebar
    await loadAllUsers();

    // SOCKET LISTENERS 

    // Update online/offline status dots
    socket.on('update-users', (onlineUsersObj) => {
        const onlineIds = Object.keys(onlineUsersObj);
        allUsers.forEach(u => u.online = onlineIds.includes(u._id));
        displayUsers(allUsers);
    });

    // Receive message from another user
    socket.on('receive-message', (msg) => {
        // Only show if the message is from the user we currently have open
        if (currentChatUser && (msg.sender === currentChatUser.id || msg.receiver === currentChatUser.id)) {
            displayMessage(msg);
        }
    });

    // Handle typing indicator
    socket.on('typing', ({ senderId, isTyping }) => {
        if (currentChatUser && senderId === currentChatUser.id) {
            const typingDiv = document.getElementById('typing');
            if (isTyping) {
                typingDiv.classList.remove('hidden');
            } else {
                typingDiv.classList.add('hidden');
            }
        }
    });
}

// UI FUNCTIONS

async function loadAllUsers() {
    const res = await fetch('/users');
    allUsers = await res.json();
    displayUsers(allUsers);
}

function displayUsers(users) {
    const userListDiv = document.getElementById('userList');
    userListDiv.innerHTML = '';

    users.forEach(user => {
        if (user._id === myUserId) return; // don't show myself in the list

        const div = document.createElement('div');
        div.className = `user-item ${currentChatUser?.id === user._id ? 'active' : ''}`;
        
        const statusClass = user.online ? 'online' : 'offline';
        div.innerHTML = `
            <span class="dot ${statusClass}"></span>
            <span class="username">${user.username}</span>
        `;

        div.onclick = () => {
            currentChatUser = { id: user._id, username: user.username };
            document.getElementById('chatWith').innerText = `Chatting with ${user.username}`;
            document.getElementById('messages').innerHTML = '';
            loadMessages(user._id);
            displayUsers(allUsers); // refresh active styling
        };
        userListDiv.appendChild(div);
    });
}

async function loadMessages(userId) {
    const res = await fetch(`/messages/${userId}`);
    const msgs = await res.json();
    msgs.forEach(displayMessage);
}

function displayMessage(msg) {
    const messagesDiv = document.getElementById('messages');
    const div = document.createElement('div');
    
    // determine if I sent it or received it
    const isMe = msg.sender === myUserId;
    div.className = isMe ? 'msg sent' : 'msg received';
    
    div.innerHTML = `<p>${msg.text}</p>`;
    messagesDiv.appendChild(div);
    

    messagesDiv.scrollTop = messagesDiv.scrollHeight;
}

//  EVENT HANDLERS

// 1. Sending Message (Handles 'Enter' key and 'Click')
const messageForm = document.getElementById('messageForm');
const messageInput = document.getElementById('messageInput');

messageForm.addEventListener('submit', (e) => {
    e.preventDefault(); // prevents page reload
    
    const text = messageInput.value.trim();
    if (!text || !currentChatUser) return;

    // send to server
    socket.emit('send-message', {
        senderId: myUserId,
        receiverId: currentChatUser.id,
        text: text
    });

    // local display for sender
    displayMessage({
        sender: myUserId,
        text: text
    });

    messageInput.value = '';
    socket.emit('typing', { senderId: myUserId, receiverId: currentChatUser.id, isTyping: false });
});

// 2. typing indicator logic
let typingTimer;
messageInput.addEventListener('input', () => {
    if (!currentChatUser) return;

    socket.emit('typing', { senderId: myUserId, receiverId: currentChatUser.id, isTyping: true });

    clearTimeout(typingTimer);
    typingTimer = setTimeout(() => {
        socket.emit('typing', { senderId: myUserId, receiverId: currentChatUser.id, isTyping: false });
    }, 2000);
});

// 3. logout logic
document.getElementById('logoutBtn').addEventListener('click', () => {
    // Clear the JWT cookie
    document.cookie = "token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
    // force back to root (which redirects to login)
    window.location.href = '/';
});

// Start the app
init();s