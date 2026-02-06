// Service Worker Registration
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => {
                console.log('✅ Service Worker registered successfully:', registration.scope);
            })
            .catch(error => {
                console.log('❌ Service Worker registration failed:', error);
            });
    });
}

// Online/Offline Status
function updateConnectionStatus() {
    const statusElement = document.getElementById('connection-status');
    if (navigator.onLine) {
        statusElement.textContent = '● Online';
        statusElement.className = 'status online';
    } else {
        statusElement.textContent = '● Offline';
        statusElement.className = 'status offline';
    }
}

window.addEventListener('online', updateConnectionStatus);
window.addEventListener('offline', updateConnectionStatus);
updateConnectionStatus();

// IndexedDB Setup
const DB_NAME = 'SchemesDB';
const DB_VERSION = 1;
const STORE_NAME = 'schemes';

let db;

function initDB() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, DB_VERSION);

        request.onerror = () => reject(request.error);
        request.onsuccess = () => {
            db = request.result;
            resolve(db);
        };

        request.onupgradeneeded = (event) => {
            const db = event.target.result;
            
            if (!db.objectStoreNames.contains(STORE_NAME)) {
                const objectStore = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
                objectStore.createIndex('category', 'category', { unique: false });
                objectStore.createIndex('keywords', 'keywords', { unique: false, multiEntry: true });
            }
        };
    });
}

// Load schemes data into IndexedDB
async function loadSchemesData() {
    try {
        const response = await fetch('data/schemes.json');
        const data = await response.json();
        
        await initDB();
        
        const transaction = db.transaction([STORE_NAME], 'readwrite');
        const store = transaction.objectStore(STORE_NAME);
        
        // Clear existing data
        await store.clear();
        
        // Add all schemes
        for (const scheme of data.schemes) {
            await store.add(scheme);
        }
        
        updateSchemesCount(data.schemes.length);
        console.log(`✅ Loaded ${data.schemes.length} schemes into local database`);
        
        return data.schemes;
    } catch (error) {
        console.error('❌ Error loading schemes:', error);
        return [];
    }
}

// Get all schemes from IndexedDB
function getAllSchemes() {
    return new Promise((resolve, reject) => {
        if (!db) {
            reject(new Error('Database not initialized'));
            return;
        }
        
        const transaction = db.transaction([STORE_NAME], 'readonly');
        const store = transaction.objectStore(STORE_NAME);
        const request = store.getAll();
        
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

function updateSchemesCount(count) {
    document.getElementById('schemes-count').textContent = `${count} schemes loaded`;
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', async () => {
    await loadSchemesData();
});