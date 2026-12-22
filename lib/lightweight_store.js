const fs = require('fs')
const STORE_FILE = './baileys_store.json'

let MAX_MESSAGES = 20

try {
    const settings = require('../settings.js')
    if (settings.maxStoreMessages && typeof settings.maxStoreMessages === 'number') {
        MAX_MESSAGES = settings.maxStoreMessages
    }
} catch (e) {
    // Use default if settings not available
}

const BUFFER_FIELDS = ['mediaKey', 'fileSha256', 'fileEncSha256', 'thumbnailSha256', 'thumbnailEncSha256']
// JSON.stringify turns protobuf Buffers into base64 strings; JSON.parse leaves
// them as strings, which downloadContentFromMessage cannot decrypt with.
// Walk a restored message and turn the known binary fields back into Buffers.
// NOTE (verified 2026-11-17 with Baileys' own proto decode): a real mediaKey
// is a Buffer, and plain JSON.stringify of it yields {"type":"Buffer","data":[...]},
// NOT a base64 string, so the string case alone never fires on real saved data.
// Handle that form, plus the Uint8Array form (numeric-key object), as well.
function reviveBuffers(node, depth) {
    if (!node || typeof node !== 'object' || (depth || 0) > 12) return node
    for (const k of Object.keys(node)) {
        const v = node[k]
        if (BUFFER_FIELDS.includes(k) && typeof v === 'string') {
            node[k] = Buffer.from(v, 'base64')
        } else if (BUFFER_FIELDS.includes(k) && v && typeof v === 'object' && v.type === 'Buffer' && Array.isArray(v.data)) {
            node[k] = Buffer.from(v.data)
        } else if (BUFFER_FIELDS.includes(k) && v && typeof v === 'object' && !Buffer.isBuffer(v) && Object.keys(v).length > 0 && Object.keys(v).every(key => /^\d+$/.test(key) && Number.isInteger(v[key]) && v[key] >= 0 && v[key] <= 255)) {
            node[k] = Buffer.from(Object.values(v))
        } else if (v && typeof v === 'object') {
            reviveBuffers(v, (depth || 0) + 1)
        }
    }
    return node
}

const store = {
    messages: {},
    contacts: {},
    chats: {},
    _sock: null,

    readFromFile(filePath = STORE_FILE) {
        try {
            if (fs.existsSync(filePath)) {
                const data = JSON.parse(fs.readFileSync(filePath, 'utf-8'))
                this.contacts = data.contacts || {}
                this.chats = data.chats || {}
                this.messages = data.messages || {}
                this.cleanupData()
                reviveBuffers(this.messages)
            }
        } catch (e) {
            console.warn('Failed to read store file:', e.message)
        }
    },

    writeToFile(filePath = STORE_FILE) {
        try {
            const data = JSON.stringify({
                contacts: this.contacts,
                chats: this.chats,
                messages: this.messages
            })
            fs.writeFileSync(filePath, data)
        } catch (e) {
            console.warn('Failed to write store file:', e.message)
        }
    },

    cleanupData() {
        if (this.messages) {
            Object.keys(this.messages).forEach(jid => {
                if (typeof this.messages[jid] === 'object' && !Array.isArray(this.messages[jid])) {
                    const messages = Object.values(this.messages[jid])
                    this.messages[jid] = messages.slice(-MAX_MESSAGES)
                }
            })
        }
    },

    bind(ev, sock) {
        if (sock) this._sock = sock

        ev.on('messages.upsert', ({ messages }) => {
            messages.forEach(msg => {
                if (!msg.key?.remoteJid) return
                const jid = msg.key.remoteJid
                this.messages[jid] = this.messages[jid] || []
                this.messages[jid].push(msg)
                if (this.messages[jid].length > MAX_MESSAGES) {
                    this.messages[jid] = this.messages[jid].slice(-MAX_MESSAGES)
                }
            })

        })

        ev.on('contacts.update', (contacts) => {
            contacts.forEach(contact => {
                if (contact.id) {
                    this.contacts[contact.id] = {
                        id: contact.id,
                        name: contact.notify || contact.name || ''
                    }
                }
            })
        })

        ev.on('chats.set', (chats) => {
            this.chats = {}
            chats.forEach(chat => {
                this.chats[chat.id] = { id: chat.id, subject: chat.subject || '' }
            })
        })
    },

    async loadMessage(jid, id) {
        return this.messages[jid]?.find(m => m.key.id === id) || null
    },

    getStats() {
        let totalMessages = 0
        let totalContacts = Object.keys(this.contacts).length
        let totalChats = Object.keys(this.chats).length

        Object.values(this.messages).forEach(chatMessages => {
            if (Array.isArray(chatMessages)) {
                totalMessages += chatMessages.length
            }
        })

        return {
            messages: totalMessages,
            contacts: totalContacts,
            chats: totalChats,
            maxMessagesPerChat: MAX_MESSAGES,
        }
    }
}

module.exports = store
module.exports._reviveBuffers = reviveBuffers
