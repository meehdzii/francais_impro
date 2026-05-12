// Merge all topic arrays from data files
const allInitialTopics = [...initialTopics, ...moreTopics, ...finalTopics];

let availableTopics = [];
let removedHistory = [];
let activeTopicId = null;

// DOM Elements
const grid = document.getElementById('topics-grid');
const modal = document.getElementById('script-modal');
const closeBtn = document.getElementById('close-modal');
const modalTitle = document.getElementById('modal-title');
const modalBody = document.getElementById('modal-body');
const removeTopicBtn = document.getElementById('remove-topic-btn');
const undoBtn = document.getElementById('undo-btn');
const saveBtn = document.getElementById('save-btn');
const resetBtn = document.getElementById('reset-btn');

// Initialization
function init() {
    loadState();
    renderGrid();
    updateUndoButton();
}

// State Management
function loadState() {
    const savedAvailable = localStorage.getItem('impro_available_topics');
    const savedHistory = localStorage.getItem('impro_removed_history');

    if (savedAvailable) {
        availableTopics = JSON.parse(savedAvailable);
    } else {
        availableTopics = [...allInitialTopics];
    }

    if (savedHistory) {
        removedHistory = JSON.parse(savedHistory);
    } else {
        removedHistory = [];
    }
}

function saveStateLocally() {
    localStorage.setItem('impro_available_topics', JSON.stringify(availableTopics));
    localStorage.setItem('impro_removed_history', JSON.stringify(removedHistory));

    const originalText = saveBtn.textContent;
    saveBtn.textContent = 'Enregistré ✓';
    setTimeout(() => {
        saveBtn.textContent = originalText;
    }, 2000);
}

function resetState() {
    if (confirm("Voulez-vous vraiment réinitialiser et afficher tous les sujets ?")) {
        availableTopics = [...allInitialTopics];
        removedHistory = [];
        saveStateLocally();
        renderGrid();
        updateUndoButton();
    }
}

// Rendering
function renderGrid() {
    grid.innerHTML = '';

    if (availableTopics.length === 0) {
        grid.innerHTML = '<p style="grid-column: 1 / -1; text-align: center; color: var(--text-secondary); padding: 4rem 0;">Tous les sujets ont été abordés !</p>';
        return;
    }

    availableTopics.forEach(topic => {
        const card = document.createElement('div');
        card.className = 'topic-card';
        card.innerHTML = `<h3>${topic.title}</h3>`;
        card.addEventListener('click', () => openModal(topic.id));
        grid.appendChild(card);
    });
}

function updateUndoButton() {
    undoBtn.disabled = removedHistory.length === 0;
}

// Modal
function openModal(topicId) {
    const topic = allInitialTopics.find(t => t.id === topicId);
    if (!topic) return;

    activeTopicId = topicId;
    modalTitle.textContent = topic.title;
    modalBody.textContent = topic.script;

    modal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
}

function closeModal() {
    modal.classList.add('hidden');
    document.body.style.overflow = '';
    activeTopicId = null;
}

// Actions
function removeActiveTopic() {
    if (!activeTopicId) return;

    const index = availableTopics.findIndex(t => t.id === activeTopicId);
    if (index !== -1) {
        const removedTopic = availableTopics.splice(index, 1)[0];
        removedHistory.push(removedTopic.id);
    }

    closeModal();
    renderGrid();
    updateUndoButton();
}

function undoLastRemove() {
    if (removedHistory.length === 0) return;

    const lastRemovedId = removedHistory.pop();
    const topicToRestore = allInitialTopics.find(t => t.id === lastRemovedId);

    if (topicToRestore) {
        availableTopics.push(topicToRestore);
        availableTopics.sort((a, b) => parseInt(a.id) - parseInt(b.id));
    }

    renderGrid();
    updateUndoButton();
}

// Event Listeners
closeBtn.addEventListener('click', closeModal);
modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
});
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.classList.contains('hidden')) {
        closeModal();
    }
});

removeTopicBtn.addEventListener('click', removeActiveTopic);
undoBtn.addEventListener('click', undoLastRemove);
saveBtn.addEventListener('click', saveStateLocally);
resetBtn.addEventListener('click', resetState);

// Start
init();
