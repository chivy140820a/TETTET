/*******************************************************
 * TẾT RED ENVELOPE WEBSITE - JAVASCRIPT
 * Pure Vanilla JavaScript - No Framework
 *******************************************************/

// =============================================
// STATE MANAGEMENT
// =============================================
const AppState = {
    currentScreen: 'home',
    soundEnabled: true,
    rooms: [],
    currentRoom: null,
    // recipients is now stored inside each room object
};

// =============================================
// LOCALSTORAGE HELPERS
// =============================================
const Storage = {
    save(key, data) {
        localStorage.setItem(key, JSON.stringify(data));
    },

    load(key) {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : null;
    },

    remove(key) {
        localStorage.removeItem(key);
    },

    clear() {
        localStorage.clear();
    }
};

// =============================================
// UTILITY FUNCTIONS
// =============================================
const Utils = {
    formatCurrency(amount) {
        return new Intl.NumberFormat('vi-VN').format(amount) + ' VNĐ';
    },

    randomInt(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    },

    shuffleArray(array) {
        const arr = [...array];
        for (let i = arr.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        return arr;
    },

    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    },

    formatTime(timestamp) {
        const date = new Date(timestamp);
        return date.toLocaleTimeString('vi-VN', {
            hour: '2-digit',
            minute: '2-digit'
        });
    }
};

// =============================================
// TOAST NOTIFICATION SYSTEM
// =============================================
const Toast = {
    show(message, type = 'info', duration = 3000) {
        let container = document.getElementById('toastContainer');
        if (!container) {
            container = document.createElement('div');
            container.id = 'toastContainer';
            container.className = 'toast-container';
            document.body.appendChild(container); // Fallback if not in HTML
        }

        // Funny Icons & Titles Mapping
        const config = {
            success: { icon: '🎉', titles: ['Hay Quá Bạn Ơi!', 'Đỉnh Chóp!', 'Quá Đã!', 'Tuyệt Vời!'] },
            error: { icon: '😵', titles: ['Toang Rồi!', 'Ôi Hỏng!', 'Có Biến!', 'Khoan Đã!'] },
            warning: { icon: '⚠️', titles: ['Cẩn Thận Nha!', 'Ê Khoan!', 'Chú Ý Nè!', 'Nhắc Nhở Nhẹ!'] },
            info: { icon: '💡', titles: ['Thông Báo Nè!', 'Biết Chưa?', 'Tin Mới!', 'Alo Alo!'] }
        };

        // Fallback or override
        const safeType = config[type] ? type : 'info';

        // Special Context Overrides based on message keywords
        let icon = config[safeType].icon;
        if (message.includes('tham') || message.includes('nhận rồi') || message.includes('Lại là bạn')) icon = '🤑';
        if (message.includes('Hết') || message.includes('tiền')) icon = '💸';
        if (message.includes('tên') || message.includes('Quên')) icon = '✍️';

        const randomTitle = config[safeType].titles[Math.floor(Math.random() * config[safeType].titles.length)];

        const toast = document.createElement('div');
        toast.className = `toast ${safeType}`;
        toast.innerHTML = `
            <div class="toast-icon">${icon}</div>
            <div class="toast-content">
                <div class="toast-title">
                    <span>${randomTitle}</span>
                    <button class="toast-close">×</button>
                </div>
                <div class="toast-message">${message}</div>
            </div>
            <div class="toast-progress">
                <div class="toast-progress-bar" style="animation-duration: ${duration}ms"></div>
            </div>
        `;

        container.appendChild(toast);

        // Close Handler
        const closeBtn = toast.querySelector('.toast-close');
        closeBtn.onclick = () => {
            clearTimeout(timeout);
            removeToast();
        };

        // Animation: Slide In
        requestAnimationFrame(() => {
            toast.classList.add('show');
        });

        // Auto remove
        const timeout = setTimeout(() => {
            removeToast();
        }, duration);

        function removeToast() {
            toast.classList.remove('show');
            // Wait for transition (400ms match css)
            setTimeout(() => {
                if (toast.parentElement) toast.remove();
            }, 400);
        }
    }
};

// =============================================
// SCREEN NAVIGATION
// =============================================
const Navigation = {
    showScreen(screenId) {
        // Hide all screens
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });

        // Show target screen
        const targetScreen = document.getElementById(screenId);
        if (targetScreen) {
            targetScreen.classList.add('active');
            AppState.currentScreen = screenId;
        }
    }
};

// =============================================
// FIREWORKS ANIMATION
// =============================================
const Fireworks = {
    canvas: null,
    ctx: null,
    particles: [],

    init() {
        this.canvas = document.getElementById('fireworksCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.resize();
        window.addEventListener('resize', () => this.resize());
    },

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    },

    createParticle(x, y, color) {
        const angleIncrement = (Math.PI * 2) / 30;
        for (let i = 0; i < 30; i++) {
            const angle = angleIncrement * i;
            const velocity = Utils.randomInt(2, 6);
            this.particles.push({
                x,
                y,
                vx: Math.cos(angle) * velocity,
                vy: Math.sin(angle) * velocity,
                life: 100,
                color
            });
        }
    },

    launch() {
        const colors = ['#FFD700', '#FF6B6B', '#4ECDC4', '#FFA07A', '#98D8C8'];
        const x = Utils.randomInt(100, this.canvas.width - 100);
        const y = Utils.randomInt(100, this.canvas.height / 2);
        const color = colors[Utils.randomInt(0, colors.length - 1)];
        this.createParticle(x, y, color);
    },

    update() {
        // Only draw if there are particles
        if (this.particles.length > 0) {
            this.ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
            this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

            for (let i = this.particles.length - 1; i >= 0; i--) {
                const p = this.particles[i];
                p.x += p.vx;
                p.y += p.vy;
                p.vy += 0.1; // gravity
                p.life--;

                if (p.life <= 0) {
                    this.particles.splice(i, 1);
                    continue;
                }

                this.ctx.fillStyle = p.color;
                this.ctx.globalAlpha = p.life / 100;
                this.ctx.fillRect(p.x, p.y, 3, 3);
            }

            this.ctx.globalAlpha = 1;
        } else {
            // Clear canvas completely when no particles
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        }
    },

    animate() {
        this.update();
        requestAnimationFrame(() => this.animate());
    },

    celebrate() {
        for (let i = 0; i < 5; i++) {
            setTimeout(() => this.launch(), i * 200);
        }
    }
};

// =============================================
// ROOM CREATION
// =============================================
const RoomCreator = {
    currentMode: 'equal',

    init() {
        // Mode switcher
        document.querySelectorAll('input[name="moneyMode"]').forEach(radio => {
            radio.addEventListener('change', (e) => {
                this.currentMode = e.target.value;
                this.showModeConfig(e.target.value);
                this.updatePreview();
            });
        });

        // Input listeners
        const countInput = document.getElementById('envelopeCount');
        if (countInput) countInput.addEventListener('input', () => this.updatePreview());

        const totalInput = document.getElementById('totalAmount');
        if (totalInput) totalInput.addEventListener('input', () => this.updatePreview());

        const minInput = document.getElementById('minAmount');
        if (minInput) minInput.addEventListener('input', () => this.updatePreview());

        const maxInput = document.getElementById('maxAmount');
        if (maxInput) maxInput.addEventListener('input', () => this.updatePreview());

        // Preset Cards Listener
        document.querySelectorAll('.preset-card').forEach(card => {
            card.addEventListener('click', () => {
                document.querySelectorAll('.preset-card').forEach(c => c.classList.remove('selected'));
                card.classList.add('selected');
                const presetSelect = document.getElementById('presetSelect');
                if (presetSelect) presetSelect.value = card.dataset.value;
                this.updatePreview();
            });
        });

        // Initial preview
        this.updatePreview();
    },

    showModeConfig(mode) {
        // Hide all configs
        document.querySelectorAll('.mode-config').forEach(config => {
            config.style.display = 'none';
        });

        // Show selected config
        const configMap = {
            equal: 'equalConfig',
            random: 'randomConfig',
            preset: 'presetConfig',
            custom: 'customConfig'
        };

        const targetConfig = document.getElementById(configMap[mode]);
        if (targetConfig) {
            targetConfig.style.display = 'block';
        }

        // Generate custom inputs if needed
        if (mode === 'custom') {
            this.generateCustomInputs();
        }
    },

    generateCustomInputs() {
        const count = parseInt(document.getElementById('envelopeCount').value) || 10;
        const container = document.getElementById('customAmountsContainer');
        container.innerHTML = '';

        for (let i = 0; i < count; i++) {
            // Create card container
            const card = document.createElement('div');
            card.className = 'custom-amount-card';

            // Header with label
            const header = document.createElement('div');
            header.className = 'custom-amount-header';

            const label = document.createElement('div');
            label.className = 'custom-amount-label';
            label.textContent = `🧧 Bao #${i + 1}`;
            header.appendChild(label);

            card.appendChild(header);

            // Input field
            const input = document.createElement('input');
            input.type = 'number';
            input.className = 'custom-amount-input';
            input.placeholder = '0';
            input.min = 0;
            input.step = 1000;
            input.value = 50000;
            input.dataset.envelopeIndex = i;

            // Bills visualization container
            const billsContainer = document.createElement('div');
            billsContainer.className = 'custom-amount-bills';
            billsContainer.id = `bills-${i}`;

            // Focus/blur effects
            input.addEventListener('focus', () => card.classList.add('focused'));
            input.addEventListener('blur', () => card.classList.remove('focused'));

            // Update bills on input
            input.addEventListener('input', () => {
                this.updateBillsDisplay(input.value, billsContainer);
                this.updatePreview();
            });

            card.appendChild(input);
            card.appendChild(billsContainer);
            container.appendChild(card);

            // Initial bills display
            this.updateBillsDisplay(50000, billsContainer);
        }
    },

    updateBillsDisplay(amount, container) {
        container.innerHTML = '';
        const value = parseInt(amount) || 0;

        if (value === 0) {
            container.innerHTML = '<span style="color: #999; font-size: 0.9rem;">Nhập số tiền...</span>';
            return;
        }

        // Break down into bills with portrait emojis
        const denominations = [
            { value: 500000, color: '#1976D2', emoji: '👴', label: '500,000' },
            { value: 200000, color: '#E53935', emoji: '👨', label: '200,000' },
            { value: 100000, color: '#43A047', emoji: '👴', label: '100,000' },
            { value: 50000, color: '#8E24AA', emoji: '🧓', label: '50,000' },
            { value: 20000, color: '#00897B', emoji: '👨', label: '20,000' }
        ];

        let remaining = value;
        const bills = [];

        for (const denom of denominations) {
            while (remaining >= denom.value) {
                bills.push(denom);
                remaining -= denom.value;
            }
        }

        // If there's still remaining, show as "other"
        if (remaining > 0) {
            bills.push({
                value: remaining,
                color: '#757575',
                emoji: '💵',
                label: Utils.formatCurrency(remaining).replace(' VNĐ', '')
            });
        }

        // Display bills as realistic images
        if (bills.length === 0) {
            container.innerHTML = '<span style="color: #999; font-size: 0.9rem;">0 VNĐ</span>';
        } else {
            bills.forEach(bill => {
                const billEl = this.createBillImage(bill);
                container.appendChild(billEl);
            });
        }
    },

    createBillImage(bill) {
        const billContainer = document.createElement('div');
        billContainer.className = 'bill-image';
        billContainer.style.cssText = `
            position: relative;
            width: 120px;
            height: 50px;
            background: linear-gradient(135deg, ${bill.color}DD, ${bill.color});
            border-radius: 6px;
            overflow: hidden;
            box-shadow: 0 3px 8px rgba(0,0,0,0.2), inset 0 1px 2px rgba(255,255,255,0.2);
            border: 2px solid ${this.getDarkerColor(bill.color)};
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 0 8px;
        `;

        // Pattern overlay
        const pattern = document.createElement('div');
        pattern.style.cssText = `
            position: absolute;
            inset: 0;
            background-image: repeating-linear-gradient(
                45deg,
                transparent,
                transparent 10px,
                rgba(255,255,255,0.03) 10px,
                rgba(255,255,255,0.03) 20px
            );
            pointer-events: none;
        `;
        billContainer.appendChild(pattern);

        // Portrait section
        const portrait = document.createElement('div');
        portrait.style.cssText = `
            width: 35px;
            height: 35px;
            background: rgba(255,255,255,0.15);
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 24px;
            border: 1.5px solid rgba(255,215,0,0.6);
            position: relative;
            z-index: 1;
        `;
        portrait.textContent = bill.emoji;
        billContainer.appendChild(portrait);

        // Amount section
        const amountSection = document.createElement('div');
        amountSection.style.cssText = `
            display: flex;
            flex-direction: column;
            align-items: flex-end;
            position: relative;
            z-index: 1;
        `;

        const amount = document.createElement('div');
        amount.style.cssText = `
            font-size: 16px;
            font-weight: 800;
            color: #FFD700;
            text-shadow: 1px 1px 2px rgba(0,0,0,0.5);
            line-height: 1;
            letter-spacing: -0.5px;
        `;
        amount.textContent = bill.label;

        const currency = document.createElement('div');
        currency.style.cssText = `
            font-size: 9px;
            font-weight: 600;
            color: rgba(255,255,255,0.9);
            margin-top: 2px;
        `;
        currency.textContent = 'ĐỒNG';

        amountSection.appendChild(amount);
        amountSection.appendChild(currency);
        billContainer.appendChild(amountSection);

        // Shine effect
        const shine = document.createElement('div');
        shine.style.cssText = `
            position: absolute;
            top: -50%;
            left: -50%;
            width: 200%;
            height: 200%;
            background: linear-gradient(
                45deg,
                transparent,
                rgba(255,255,255,0.1),
                transparent
            );
            transform: rotate(45deg);
            pointer-events: none;
        `;
        billContainer.appendChild(shine);

        return billContainer;
    },

    getDarkerColor(color) {
        // Simple color darkening
        const colorMap = {
            '#1976D2': '#0D47A1',
            '#E53935': '#B71C1C',
            '#43A047': '#1B5E20',
            '#8E24AA': '#4A148C',
            '#00897B': '#004D40',
            '#757575': '#424242'
        };
        return colorMap[color] || color;
    },

    updatePreview() {
        const count = parseInt(document.getElementById('envelopeCount').value) || 10;
        const amounts = this.calculateAmounts();
        const total = amounts.reduce((sum, amt) => sum + amt, 0);

        // Update display to show current mode
        const modeNames = {
            equal: 'Chia Đều',
            random: 'Ngẫu Nhiên',
            preset: 'Preset',
            custom: 'Tự Nhập'
        };

        document.getElementById('previewCount').textContent = count;
        document.getElementById('previewTotal').textContent = Utils.formatCurrency(total);

        // Show preview list
        const previewList = document.getElementById('previewList');
        previewList.innerHTML = '';

        // Add mode indicator
        const modeIndicator = document.createElement('div');
        modeIndicator.style.cssText = 'grid-column: 1/-1; text-align: center; font-weight: 700; color: #D32F2F; margin-bottom: 10px; padding: 10px; background: rgba(211,47,47,0.1); border-radius: 8px; font-size: 1rem; border: 2px dashed #D32F2F;';
        modeIndicator.textContent = `📌 Chế độ hiện tại: ${modeNames[this.currentMode]}`;
        previewList.appendChild(modeIndicator);

        amounts.forEach((amount, index) => {
            const item = document.createElement('div');
            item.className = 'preview-item';

            // Create structured content instead of simple text
            const label = document.createElement('div');
            label.textContent = `Lì Xì ${index + 1}`;
            label.style.fontSize = '0.85rem';
            label.style.color = 'rgba(255, 255, 255, 0.9)';
            label.style.marginBottom = '4px';
            label.style.textTransform = 'uppercase';
            label.style.letterSpacing = '0.5px';

            const value = document.createElement('div');
            value.textContent = Utils.formatCurrency(amount);
            value.style.fontSize = '1.1rem';
            value.style.fontWeight = '800';
            value.style.color = '#FFD700'; // Gold color
            value.style.textShadow = '0 1px 2px rgba(0,0,0,0.3)';

            item.appendChild(label);
            item.appendChild(value);

            previewList.appendChild(item);
        });
    },

    calculateAmounts() {
        const count = parseInt(document.getElementById('envelopeCount').value) || 10;
        const amounts = [];

        switch (this.currentMode) {
            case 'equal':
                const total = parseInt(document.getElementById('totalAmount').value) || 1000000;
                const perEnvelope = Math.floor(total / count);
                for (let i = 0; i < count; i++) {
                    amounts.push(perEnvelope);
                }
                break;

            case 'random':
                const min = parseInt(document.getElementById('minAmount').value) || 20000;
                const max = parseInt(document.getElementById('maxAmount').value) || 200000;
                for (let i = 0; i < count; i++) {
                    amounts.push(Utils.randomInt(min, max));
                }
                break;

            case 'preset':
                const presetSelect = document.getElementById('presetSelect');
                const preset = presetSelect ? presetSelect.value : 'basic';
                const presetRanges = {
                    basic: [20000, 50000],
                    standard: [50000, 100000],
                    premium: [100000, 200000],
                    vip: [200000, 500000]
                };
                const range = presetRanges[preset] || [20000, 50000];
                for (let i = 0; i < count; i++) {
                    amounts.push(Utils.randomInt(range[0], range[1]));
                }
                break;

            case 'custom':
                const inputs = document.querySelectorAll('#customAmountsContainer input');
                inputs.forEach(input => {
                    amounts.push(parseInt(input.value) || 0);
                });
                break;
        }

        return amounts;
    },

    createRoom() {
        const roomNameInput = document.getElementById('roomName');
        const roomName = (roomNameInput ? roomNameInput.value : '') || 'Phòng Lì Xì Tết';
        const amounts = this.calculateAmounts();

        // Create envelopes
        const envelopes = amounts.map((amount, index) => ({
            id: Utils.generateId(),
            number: index + 1,
            amount: amount,
            opened: false,
            recipient: null,
            timestamp: null
        }));

        // Shuffle for draw mode
        const shuffledEnvelopes = Utils.shuffleArray(envelopes);

        const newRoom = {
            id: Utils.generateId(),
            name: roomName,
            createdAt: Date.now(),
            envelopes: shuffledEnvelopes, // For drawing
            originalEnvelopes: envelopes, // Keep reference if needed
            totalEnvelopes: envelopes.length,
            recipients: [] // Store recipients HERE per room
        };

        // Ensure rooms is an array
        if (!Array.isArray(AppState.rooms)) AppState.rooms = [];

        AppState.rooms.push(newRoom);
        AppState.currentRoom = newRoom;

        // Save
        Storage.save('lucky_rooms', AppState.rooms);

        // Enter room
        RoomManager.enterRoom(newRoom.id);
    },

    animateRoomCreation(room) {
        // ... unused now or part of enterRoom
    }
};

// =============================================
// ROOM MANAGER (Draw & Wheel)
// =============================================
const RoomManager = {
    currentMode: 'draw', // draw | wheel

    init() {
        // Load rooms
        let rooms = Storage.load('lucky_rooms');
        if (!Array.isArray(rooms)) rooms = [];
        AppState.rooms = rooms;

        // Render room list on home
        this.renderRoomList();

        // Mode switchers
        const drawModeBtn = document.getElementById('drawModeBtn');
        if (drawModeBtn) drawModeBtn.onclick = () => this.switchMode('draw');

        const wheelModeBtn = document.getElementById('wheelModeBtn');
        if (wheelModeBtn) wheelModeBtn.onclick = () => this.switchMode('wheel');

        // Draw button
        const drawBtn = document.getElementById('drawBtn');
        if (drawBtn) {
            drawBtn.onclick = () => {
                const nameInput = document.getElementById('recipientName');
                const name = nameInput ? nameInput.value.trim() : '';
                if (name) this.drawEnvelope(name);
                else Toast.show('Vui lòng nhập tên của bạn!', 'warning');
            };
        }

        // Spin button
        const spinBtn = document.getElementById('spinBtn');
        if (spinBtn) {
            // Re-bind to ensure it works with current context
            spinBtn.onclick = () => {
                const nameInput = document.getElementById('wheelRecipientName');
                const name = nameInput ? nameInput.value.trim() : '';
                if (name) this.spinWheel(name);
                else Toast.show('Quên nhập tên rồi bạn ơi! 😅', 'warning');
            };
        }
    },

    renderRoomList() {
        const container = document.getElementById('roomListContainer');
        const list = document.getElementById('roomList');
        if (!container || !list) return;

        if (!Array.isArray(AppState.rooms) || AppState.rooms.length === 0) {
            container.style.display = 'none';
            return;
        }

        container.style.display = 'block';
        list.innerHTML = '';

        // Sort by newest
        const sortedRooms = [...AppState.rooms].sort((a, b) => b.createdAt - a.createdAt);

        sortedRooms.forEach(room => {
            const item = document.createElement('div');
            item.className = 'room-item';

            // Calculate remaining
            const remaining = room.envelopes.filter(e => !e.opened).length;
            const statusColor = remaining === 0 ? '#999' : '#D32F2F';
            const statusText = remaining === 0 ? 'Đã hết' : `Còn ${remaining}/${room.totalEnvelopes} bao`;

            item.innerHTML = `
                <div class="room-info" onclick="window.RoomManager.enterRoom('${room.id}')">
                    <div class="room-name">${room.name}</div>
                    <div class="room-meta">
                        <span style="color: ${statusColor}; font-weight: bold;">${statusText}</span>
                        <span>📅 ${new Date(room.createdAt).toLocaleDateString('vi-VN')}</span>
                    </div>
                </div>
                <div class="room-actions">
                    <button class="btn-join" onclick="window.RoomManager.enterRoom('${room.id}')">Vào Chơi</button>
                    <button class="btn-delete" onclick="window.RoomManager.deleteRoom('${room.id}', event)">Xóa</button>
                </div>
            `;
            list.appendChild(item);
        });
    },

    enterRoom(roomId) {
        const room = AppState.rooms.find(r => r.id === roomId);
        if (!room) {
            Toast.show('Phòng không tồn tại!', 'error');
            return;
        }

        AppState.currentRoom = room;
        Navigation.showScreen('roomScreen');
        this.render();
        this.updateStats();

        // Animate envelopes
        setTimeout(() => {
            const cards = document.querySelectorAll('.envelope-card');
            cards.forEach((card, i) => card.style.animationDelay = `${i * 0.1}s`);
        }, 100);
    },

    deleteRoom(roomId, event) {
        if (event) event.stopPropagation();

        CustomDialog.confirm(
            'Xóa Phòng?',
            'Bạn chắc chắn muốn xóa phòng này chứ? Dữ liệu lượt chơi sẽ mất vĩnh viễn và không thể khôi phục.',
            '🗑️'
        ).then(confirmed => {
            if (confirmed) {
                AppState.rooms = AppState.rooms.filter(r => r.id !== roomId);
                Storage.save('lucky_rooms', AppState.rooms);

                if (AppState.currentRoom && AppState.currentRoom.id === roomId) {
                    AppState.currentRoom = null;
                    Navigation.showScreen('homeScreen');
                }

                this.renderRoomList();
                Toast.show('Đã xóa phòng thành công!', 'success');
            }
        });
    },

    switchMode(mode) {
        this.currentMode = mode;

        // Update buttons
        document.querySelectorAll('.mode-btn').forEach(btn => btn.classList.remove('active'));
        const btn = document.getElementById(`${mode}ModeBtn`);
        if (btn) btn.classList.add('active');

        // Update containers
        document.querySelectorAll('.mode-container').forEach(container => {
            container.classList.remove('active');
        });
        const container = document.getElementById(`${mode}Mode`);
        if (container) container.classList.add('active');

        if (mode === 'wheel') {
            this.renderWheel();
        }
    },

    render() {
        if (!AppState.currentRoom) return;
        const room = AppState.currentRoom;

        // Update header
        const roomTitleEl = document.getElementById('roomTitle');
        if (roomTitleEl) roomTitleEl.textContent = room.name;

        // Render sections based on mode
        if (this.currentMode === 'draw') {
            this.renderEnvelopesGrid();
        } else {
            this.renderWheel();
        }

        this.renderRecipientsList();
    },

    updateStats() {
        if (!AppState.currentRoom) return;
        const remaining = AppState.currentRoom.envelopes.filter(e => !e.opened).length;
        const el = document.getElementById('remainingEnvelopes');
        if (el) el.textContent = `${remaining}/${AppState.currentRoom.totalEnvelopes} bao còn lại`;

        // Disable buttons if no envelopes left
        const noEnvelopesLeft = remaining === 0;
        const dBtn = document.getElementById('drawBtn');
        const sBtn = document.getElementById('spinBtn');
        if (dBtn) dBtn.disabled = noEnvelopesLeft;
        if (sBtn) sBtn.disabled = noEnvelopesLeft;
    },

    drawEnvelope(recipientName) {
        if (!recipientName) return;

        if (this.hasReceived(recipientName)) {
            Toast.show(`Tham thế! ${recipientName} đã nhận rồi mà còn đòi nữa à? 🤨`, 'error');
            return;
        }

        const available = AppState.currentRoom.envelopes.filter(e => !e.opened);
        if (available.length === 0) {
            Toast.show('Hết sạch lì xì rồi bạn ơi! Chậm chân quá 🌚', 'error');
            return;
        }

        // Pick a random envelope
        const randomIndex = Utils.randomInt(0, available.length - 1);
        const envelope = available[randomIndex];

        this.openEnvelope(envelope, recipientName);
    },

    renderEnvelopesGrid() {
        const grid = document.getElementById('envelopesGrid');
        if (!grid) return;
        grid.innerHTML = '';

        // Ensure sorted by number so grid looks nice
        const envelopes = [...AppState.currentRoom.envelopes].sort((a, b) => a.number - b.number);

        envelopes.forEach((envelope, index) => {
            const card = document.createElement('div');
            card.className = `envelope-card ${envelope.opened ? 'opened' : ''}`;
            card.innerHTML = `
                <div class="envelope-icon">🧧</div>
                <div class="envelope-number">Lì Xì ${envelope.number}</div>
            `;

            if (!envelope.opened) {
                card.addEventListener('click', () => {
                    const nameInput = document.getElementById('recipientName');
                    const name = nameInput ? nameInput.value.trim() : '';
                    if (!name) {
                        Toast.show('Chưa nhập tên kìa! Nhập tên đi mới được nhận lì xì chứ 🌚', 'warning');
                        return;
                    }

                    if (this.hasReceived(name)) {
                        Toast.show(`Tham thế! ${name} đã nhận rồi mà còn đòi nữa à? 🤨`, 'error');
                        return;
                    }

                    this.openEnvelope(envelope, name);
                });
            }

            grid.appendChild(card);
        });
    },

    renderWheel() {
        // Redesign render logic for professional wheel
        const wheelContainer = document.querySelector('.wheel-container');
        if (!wheelContainer) return;

        // Clear existing content and recreate structure if needed
        wheelContainer.innerHTML = '';

        const outerRing = document.createElement('div');
        outerRing.className = 'wheel-outer-ring';

        const lights = document.createElement('div');
        lights.className = 'wheel-lights';
        // Add lights
        for (let i = 0; i < 24; i++) {
            const light = document.createElement('div');
            light.className = 'wheel-light';
            light.style.transform = `rotate(${i * 15}deg) translate(190px) rotate(-${i * 15}deg)`;
            lights.appendChild(light);
        }
        outerRing.appendChild(lights);

        const wheel = document.createElement('div');
        wheel.id = 'wheel';
        wheel.className = 'wheel';

        const availableEnvelopes = AppState.currentRoom.envelopes.filter(e => !e.opened);
        const count = availableEnvelopes.length;

        // Handle empty case
        if (count === 0) {
            wheel.innerHTML = '<div class="wheel-empty-msg" style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);color:#fff;font-weight:bold;font-size:1.5rem;">HẾT LÌ XÌ</div>';
            wheel.style.background = '#ccc';

            // Re-append to container
            outerRing.appendChild(wheel);
            wheelContainer.appendChild(outerRing);
            return;
        }

        const sliceAngle = 360 / count;

        // Create segments using conic-gradients for background
        let gradientStr = '';
        availableEnvelopes.forEach((env, index) => {
            const start = index * sliceAngle;
            const end = (index + 1) * sliceAngle;
            // Alternate colors: Cream vs Pale Red
            const color = index % 2 === 0 ? '#FFFFFF' : '#FFF3E0';
            gradientStr += `${color} ${start}deg ${end}deg,`;
        });
        gradientStr = gradientStr.slice(0, -1); // remove last comma

        wheel.style.background = `conic-gradient(${gradientStr})`;

        // Add segment content (icons and numbers)
        availableEnvelopes.forEach((envelope, index) => {
            const angle = index * sliceAngle + sliceAngle / 2; // Middle of the slice

            const content = document.createElement('div');
            content.className = 'segment-content';

            // Position content: center -> rotate to angle -> move outward -> un-rotate text
            // Translate Y negative moves UP. 
            // 0deg is top in conic-gradient. So angle matches CSS rotate.
            // Move it out by ~135px (wheel size dependent, assumed 350-400px diameter)

            content.style.cssText = `position:absolute;top:50%;left:50%;width:0;height:0;transform:rotate(${angle}deg) translate(0, -135px) rotate(-${angle}deg);display:flex;flex-direction:column;align-items:center;justify-content:center;z-index:10;`;

            // Icon
            const icon = document.createElement('div');
            icon.textContent = '🧧';
            icon.style.fontSize = '1.8rem';
            icon.style.marginBottom = '2px';
            icon.style.filter = 'drop-shadow(0 2px 2px rgba(0,0,0,0.1))';

            // Text
            const text = document.createElement('div');
            text.innerHTML = `<span style="font-size: 0.6em; opacity: 0.8; display: block;">Bao</span>${envelope.number}`;
            text.style.cssText = 'font-size:1.2rem;line-height:1;font-weight:800;color:#D32F2F;text-shadow:0 1px 0 rgba(255,255,255,0.8);';

            content.appendChild(icon);
            content.appendChild(text);
            wheel.appendChild(content);
        });

        outerRing.appendChild(wheel);

        // Pointer
        const pointer = document.createElement('div');
        pointer.className = 'wheel-pointer';
        outerRing.appendChild(pointer);

        // Center Button
        const centerBtn = document.createElement('div');
        centerBtn.className = 'wheel-center';
        // HTML content for nicer styling
        centerBtn.innerHTML = '<span>QUAY</span>';
        centerBtn.onclick = () => {
            const nameInput = document.getElementById('wheelRecipientName');
            const name = (nameInput ? nameInput.value : '').trim();
            if (name) this.spinWheel(name);
            else Toast.show('Ơ kìa! Chưa nhập tên mà đòi quay quay cái gì! 😂', 'warning');
        };
        outerRing.appendChild(centerBtn);

        wheelContainer.appendChild(outerRing);
    },

    spinWheel(recipientName) {
        if (!recipientName) {
            Toast.show('Vui lòng nhập tên người nhận!', 'warning');
            return;
        }

        // Check if user already received
        const hasReceived = AppState.currentRoom.recipients.some(r => r.name.toLowerCase() === recipientName.toLowerCase());
        if (hasReceived) {
            Toast.show(`Lại là bạn à? ${recipientName} chỉ được quay 1 lần thôi nhé! 😉`, 'error');
            return;
        }

        const available = AppState.currentRoom.envelopes.filter(e => !e.opened);
        if (available.length === 0) {
            Toast.show('Chậm chân rồi! Hết sạch sành sanh tiền rồi! 💸', 'error');
            return;
        }

        const innerSpinBtn = document.querySelector('.wheel-center');
        const outerSpinBtn = document.getElementById('spinBtn');

        if (innerSpinBtn) innerSpinBtn.style.pointerEvents = 'none';
        if (outerSpinBtn) outerSpinBtn.disabled = true;

        // Random winner
        const randomIndex = Utils.randomInt(0, available.length - 1);
        const winningEnvelope = available[randomIndex];

        // Calculate rotation
        // 0deg is Top.
        const count = available.length;
        const sliceAngle = 360 / count;
        const winnerCenterAngle = randomIndex * sliceAngle + sliceAngle / 2;

        // Target: Spin to ensure winnerCenterAngle aligns with 0deg (Top)
        // Since wheel rotates Clockwise (positive deg), we need to reach (360 - winnerCenterAngle) + k*360

        const spins = 5 + Math.random() * 3; // 5 to 8 spins
        const spinDegrees = 360 * Math.floor(spins);
        const totalRotation = spinDegrees + (360 - winnerCenterAngle);

        const wheel = document.getElementById('wheel');
        if (!wheel) return; // Defensive check
        wheel.style.transition = 'transform 6s cubic-bezier(0.2, 0, 0.1, 1)';
        wheel.style.transform = `rotate(${totalRotation}deg)`;

        // Show result after spin
        setTimeout(() => {
            // Open envelope
            this.openEnvelope(winningEnvelope, recipientName);

            if (innerSpinBtn) innerSpinBtn.style.pointerEvents = 'auto';
            if (outerSpinBtn) outerSpinBtn.disabled = false;

            // Re-render wheel to remove the winning envelope visual
            // We use a timeout to allow the modal to appear first, so the wheel update happens behind the modal
            setTimeout(() => {
                // Reset rotation to 0 for the re-render (since new wheel will start at 0)
                wheel.style.transition = 'none';
                wheel.style.transform = 'rotate(0deg)';
                this.renderWheel();
            }, 600); // slight delay

        }, 6000); // 6s matches transition
    },



    openEnvelope(envelope, recipientName) {
        // Double check to prevent race conditions or duplicate calls
        if (this.hasReceived(recipientName)) {
            console.warn('User already received, preventing duplicate add.');
            return;
        }

        // Mark as opened
        envelope.opened = true;
        envelope.recipient = recipientName;
        envelope.timestamp = Date.now();

        // Add to recipients in CURRENT ROOM
        if (!AppState.currentRoom.recipients) AppState.currentRoom.recipients = [];
        AppState.currentRoom.recipients.push({
            name: recipientName,
            amount: envelope.amount,
            envelopeNumber: envelope.number,
            timestamp: envelope.timestamp
        });

        // Save ALL rooms
        Storage.save('lucky_rooms', AppState.rooms);

        // Show opening animation
        this.showOpeningAnimation(envelope, recipientName);

        // Refresh Lists
        this.renderRecipientsList();
    },

    showOpeningAnimation(envelope, recipientName) {
        const modal = document.getElementById('openingModal');
        const envelopeAnim = document.getElementById('envelopeAnimation');
        const moneyContainer = document.getElementById('moneyContainer');
        const resultDisplay = document.getElementById('resultDisplay');
        if (!modal || !envelopeAnim || !moneyContainer || !resultDisplay) return;

        // Reset
        envelopeAnim.style.display = 'flex';
        moneyContainer.innerHTML = '';
        resultDisplay.style.display = 'none';

        const envelopeEl = envelopeAnim.querySelector('.envelope');
        if (envelopeEl) envelopeEl.classList.remove('opening');

        // Show modal
        modal.classList.add('active');

        // Start animation
        setTimeout(() => {
            if (envelopeEl) envelopeEl.classList.add('opening');
        }, 500);

        // Money flying animation
        setTimeout(() => {
            this.createMoneyAnimation(envelope.amount, moneyContainer);
        }, 1500);

        // Fireworks
        setTimeout(() => {
            Fireworks.celebrate();
        }, 2000);

        // Show result
        setTimeout(() => {
            envelopeAnim.style.display = 'none';
            moneyContainer.style.display = 'none'; // Hide money container after animation
            resultDisplay.style.display = 'block';

            const modalRecipientNameEl = document.getElementById('modalRecipientName');
            if (modalRecipientNameEl) modalRecipientNameEl.textContent = recipientName;
            const modalAmountEl = document.getElementById('modalAmount');
            if (modalAmountEl) modalAmountEl.textContent = Utils.formatCurrency(envelope.amount);
        }, 4000);
    },

    createMoneyAnimation(amount, container) {
        const denominations = [500000, 200000, 100000, 50000, 20000];
        let remaining = amount;
        let delay = 0;

        while (remaining > 0 && denominations.length > 0) {
            const denom = denominations[0];
            if (remaining >= denom) {
                const bill = document.createElement('div');
                bill.className = 'money-bill';
                bill.textContent = Utils.formatCurrency(denom);
                bill.style.animationDelay = `${delay}s`;
                container.appendChild(bill);

                remaining -= denom;
                delay += 0.2;
            } else {
                denominations.shift();
            }
        }

        // If there's still remaining (small amount), show it
        if (remaining > 0) {
            const bill = document.createElement('div');
            bill.className = 'money-bill';
            bill.textContent = Utils.formatCurrency(remaining);
            bill.style.animationDelay = `${delay}s`;
            container.appendChild(bill);
        }
    },

    renderRecipientsList() {
        const list = document.getElementById('recipientsList');
        if (!list) return;
        list.innerHTML = '';

        if (!AppState.currentRoom || !AppState.currentRoom.recipients || AppState.currentRoom.recipients.length === 0) {
            list.innerHTML = '<p style="text-align: center; color: #666;">Chưa có ai nhận lì xì</p>';
            return;
        }

        AppState.currentRoom.recipients.forEach(recipient => {
            const item = document.createElement('div');
            item.className = 'recipient-item';
            item.innerHTML = `
                <div class="name">👤 ${recipient.name}</div>
                <div class="amount">🧧 ${Utils.formatCurrency(recipient.amount)}</div>
                <div class="time">⏰ ${Utils.formatTime(recipient.timestamp)}</div>
            `;
            list.appendChild(item);
        });
    },

    hasReceived(recipientName) {
        if (!AppState.currentRoom || !AppState.currentRoom.recipients) return false;
        return AppState.currentRoom.recipients.some(r =>
            r.name.toLowerCase() === recipientName.toLowerCase()
        );
    },

    resetRoom() {
        CustomDialog.confirm(
            'Thoát Phòng?',
            'Bạn có chắc muốn thoát khỏi phòng này? Mọi lượt chơi chưa lưu có thể bị mất.',
            '🚪'
        ).then(confirmed => {
            if (confirmed) {
                AppState.currentRoom = null;
                Navigation.showScreen('homeScreen');
                this.renderRoomList();
            }
        });
    },

    openSwitchModal() {
        const modal = document.getElementById('switchRoomModal');
        if (!modal) return;

        this.renderQuickRoomList();
        modal.classList.add('active');
    },

    renderQuickRoomList() {
        const list = document.getElementById('quickRoomList');
        if (!list) return;

        list.innerHTML = '';
        const rooms = [...AppState.rooms].sort((a, b) => b.createdAt - a.createdAt);

        rooms.forEach(room => {
            const isActive = AppState.currentRoom && AppState.currentRoom.id === room.id;
            const item = document.createElement('div');
            item.className = `quick-room-item ${isActive ? 'active' : ''}`;

            const remaining = room.envelopes.filter(e => !e.opened).length;

            item.innerHTML = `
                <div class="quick-room-info">
                    <div class="quick-room-name">${room.name}</div>
                    <div class="quick-room-status"> Còn ${remaining}/${room.totalEnvelopes} bao</div>
                </div>
                ${isActive ? '<div class="quick-room-active-indicator">ĐANG CHƠI 🧧</div>' : '<span>➡️</span>'}
            `;

            if (!isActive) {
                item.onclick = () => {
                    this.enterRoom(room.id);
                    document.getElementById('switchRoomModal').classList.remove('active');
                };
            }
            list.appendChild(item);
        });
    }
};

// =============================================
// CUSTOM DIALOG SYSTEM
// =============================================
const CustomDialog = {
    modal: null,
    resolve: null,

    init() {
        this.modal = document.getElementById('confirmModal');
        const okBtn = document.getElementById('confirmOk');
        const cancelBtn = document.getElementById('confirmCancel');

        if (okBtn) okBtn.onclick = () => this.handleResult(true);
        if (cancelBtn) cancelBtn.onclick = () => this.handleResult(false);
    },

    confirm(title, message, icon = '🧧') {
        const titleEl = document.getElementById('confirmTitle');
        const msgEl = document.getElementById('confirmMessage');
        const iconEl = this.modal.querySelector('.confirm-icon');

        if (titleEl) titleEl.textContent = title;
        if (msgEl) msgEl.textContent = message;
        if (iconEl && icon) iconEl.textContent = icon;

        this.modal.classList.add('active');

        return new Promise((resolve) => {
            this.resolve = resolve;
        });
    },

    handleResult(result) {
        this.modal.classList.remove('active');
        if (this.resolve) {
            this.resolve(result);
            this.resolve = null;
        }
    }
};

// Expose to window for HTML onclick handlers
window.RoomManager = RoomManager;

// =============================================
// EVENT LISTENERS
// =============================================
function initEventListeners() {
    // Sound toggle
    const sToggle = document.getElementById('soundToggle');
    if (sToggle) {
        sToggle.addEventListener('click', () => {
            AppState.soundEnabled = !AppState.soundEnabled;
            sToggle.classList.toggle('muted');
            sToggle.textContent = AppState.soundEnabled ? '🔊' : '🔇';
        });
    }

    // Home screen buttons
    const cBtn = document.getElementById('createRoomBtn');
    if (cBtn) {
        cBtn.addEventListener('click', () => {
            Navigation.showScreen('createRoomScreen');
            RoomCreator.showModeConfig('equal');
        });
    }

    // Continue room button removed as room list handles it now

    // Back button
    const bBtn = document.getElementById('backToHome');
    if (bBtn) {
        bBtn.addEventListener('click', () => {
            Navigation.showScreen('homeScreen');
        });
    }

    // Confirm create room
    const confBtn = document.getElementById('confirmCreateRoom');
    if (confBtn) {
        confBtn.addEventListener('click', () => {
            RoomCreator.createRoom();
        });
    }

    // Reset room
    const rBtn = document.getElementById('resetRoomBtn');
    if (rBtn) {
        rBtn.addEventListener('click', () => {
            RoomManager.resetRoom();
        });
    }

    // Close modal
    const clBtn = document.getElementById('closeModal');
    if (clBtn) {
        clBtn.addEventListener('click', () => {
            const openingModalEl = document.getElementById('openingModal');
            if (openingModalEl) openingModalEl.classList.remove('active');
            if (AppState.currentRoom) {
                RoomManager.updateStats();
                RoomManager.render();
            }

            // Re-enable spin button
            const sBtn = document.getElementById('spinBtn');
            if (sBtn) sBtn.disabled = false;
        });
    }

    // Switch Room Modal
    const swBtn = document.getElementById('switchRoomBtn');
    if (swBtn) {
        swBtn.addEventListener('click', () => RoomManager.openSwitchModal());
    }

    const clSwBtn = document.getElementById('closeSwitchModal');
    if (clSwBtn) {
        clSwBtn.addEventListener('click', () => {
            document.getElementById('switchRoomModal').classList.remove('active');
        });
    }

    const homeSwBtn = document.getElementById('backToHomeFromSwitch');
    if (homeSwBtn) {
        homeSwBtn.addEventListener('click', () => {
            document.getElementById('switchRoomModal').classList.remove('active');
            AppState.currentRoom = null;
            Navigation.showScreen('homeScreen');
            RoomManager.renderRoomList();
        });
    }

    // Spin button and Draw button listeners are already handled in RoomManager.init()
}

// =============================================
// INITIALIZATION
// =============================================
function init() {
    // Initialize fireworks
    Fireworks.init();
    Fireworks.animate();

    // Initialize room creator
    RoomCreator.init();

    // Initialize room manager
    RoomManager.init();

    // Initialize custom dialog
    CustomDialog.init();

    // DATA CLEANUP: Legacy data cleanup (optional, but keep it safe)
    const legacyRecipients = Storage.load('recipients');
    if (legacyRecipients && Array.isArray(legacyRecipients) && legacyRecipients.length > 0) {
        console.log('Detected legacy recipients data. New system stores recipients per room.');
        // We could migrate them to a specific room if we wanted, but for now we just handle it safely
    }

    // Initialize event listeners
    initEventListeners();

    // Show home screen
    Navigation.showScreen('homeScreen');
}

// Start the app when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
