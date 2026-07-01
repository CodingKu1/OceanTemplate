/**
 * storage.js - Manajemen penyimpanan data aplikasi menggunakan Supabase
 * Semua operasi CRUD untuk data aplikasi (users, templates, editor data,
 * settings) sekarang disimpan di database Supabase, bukan Local Storage.
 *
 * Catatan: data SESSION (status login di perangkat/browser ini) tetap
 * disimpan di localStorage, karena itu bukan "data aplikasi" melainkan
 * status login lokal — sama seperti banyak aplikasi berbasis backend
 * yang tetap menyimpan token/sesi di sisi client.
 */

const STORAGE_KEYS = {
    SESSION: 'ocean_session'
};

// ================== Konversi baris DB (snake_case) <-> objek JS (camelCase) ==================

function rowToUser(row) {
    if (!row) return null;
    return {
        id: row.id,
        username: row.username,
        password: row.password,
        role: row.role,
        name: row.name,
        createdAt: row.created_at
    };
}

function userToRow(user) {
    const row = {};
    if (user.id !== undefined) row.id = user.id;
    if (user.username !== undefined) row.username = user.username;
    if (user.password !== undefined) row.password = user.password;
    if (user.role !== undefined) row.role = user.role;
    if (user.name !== undefined) row.name = user.name;
    if (user.createdAt !== undefined) row.created_at = user.createdAt;
    return row;
}

function rowToTemplate(row) {
    if (!row) return null;
    return {
        id: row.id,
        name: row.name,
        description: row.description,
        thumbnail: row.thumbnail,
        htmlContent: row.html_content,
        cssContent: row.css_content,
        jsContent: row.js_content,
        assets: row.assets || {},
        editableFields: row.editable_fields || [],
        active: row.active,
        createdAt: row.created_at,
        updatedAt: row.updated_at
    };
}

function templateToRow(tpl) {
    const row = {};
    if (tpl.id !== undefined) row.id = tpl.id;
    if (tpl.name !== undefined) row.name = tpl.name;
    if (tpl.description !== undefined) row.description = tpl.description;
    if (tpl.thumbnail !== undefined) row.thumbnail = tpl.thumbnail;
    if (tpl.htmlContent !== undefined) row.html_content = tpl.htmlContent;
    if (tpl.cssContent !== undefined) row.css_content = tpl.cssContent;
    if (tpl.jsContent !== undefined) row.js_content = tpl.jsContent;
    if (tpl.assets !== undefined) row.assets = tpl.assets;
    if (tpl.editableFields !== undefined) row.editable_fields = tpl.editableFields;
    if (tpl.active !== undefined) row.active = tpl.active;
    if (tpl.createdAt !== undefined) row.created_at = tpl.createdAt;
    if (tpl.updatedAt !== undefined) row.updated_at = tpl.updatedAt;
    return row;
}

// ================== SESSION (localStorage - status login perangkat) ==================

function getLocalStorage(key) {
    try {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : null;
    } catch (e) {
        console.error('Error reading storage:', e);
        return null;
    }
}

function setLocalStorage(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
        console.error('Error writing storage:', e);
    }
}

function removeLocalStorage(key) {
    localStorage.removeItem(key);
}

function getSession() {
    return getLocalStorage(STORAGE_KEYS.SESSION) || null;
}

function setSession(session) {
    setLocalStorage(STORAGE_KEYS.SESSION, session);
}

function clearSession() {
    removeLocalStorage(STORAGE_KEYS.SESSION);
}

// ================== USERS (tabel Supabase: users) ==================

async function getUsers() {
    const { data, error } = await supabaseClient
        .from('users')
        .select('*')
        .order('created_at', { ascending: true });
    if (error) {
        console.error('Error getUsers:', error);
        return [];
    }
    return (data || []).map(rowToUser);
}

async function setUsers(users) {
    if (!users || !users.length) return;
    const rows = users.map(userToRow);
    const { error } = await supabaseClient.from('users').upsert(rows, { onConflict: 'id' });
    if (error) console.error('Error setUsers:', error);
}

async function addUser(user) {
    const { data, error } = await supabaseClient
        .from('users')
        .insert(userToRow(user))
        .select()
        .single();
    if (error) {
        console.error('Error addUser:', error);
        return null;
    }
    return rowToUser(data);
}

async function updateUserById(id, updates) {
    const row = userToRow(updates);
    delete row.id;
    const { data, error } = await supabaseClient
        .from('users')
        .update(row)
        .eq('id', id)
        .select()
        .single();
    if (error) {
        console.error('Error updateUserById:', error);
        return null;
    }
    return rowToUser(data);
}

// ================== TEMPLATES (tabel Supabase: templates) ==================

async function getTemplates() {
    const { data, error } = await supabaseClient
        .from('templates')
        .select('*')
        .order('created_at', { ascending: true });
    if (error) {
        console.error('Error getTemplates:', error);
        return [];
    }
    return (data || []).map(rowToTemplate);
}

async function addTemplate(tpl) {
    const { data, error } = await supabaseClient
        .from('templates')
        .insert(templateToRow(tpl))
        .select()
        .single();
    if (error) {
        console.error('Error addTemplate:', error);
        return null;
    }
    return rowToTemplate(data);
}

async function updateTemplateById(id, updates) {
    const row = templateToRow(updates);
    delete row.id;
    const { data, error } = await supabaseClient
        .from('templates')
        .update(row)
        .eq('id', id)
        .select()
        .single();
    if (error) {
        console.error('Error updateTemplateById:', error);
        return null;
    }
    return rowToTemplate(data);
}

async function deleteTemplateById(id) {
    const { error } = await supabaseClient.from('templates').delete().eq('id', id);
    if (error) console.error('Error deleteTemplateById:', error);
}

// ================== EDITOR DATA (tabel Supabase: editor_data) ==================

async function getEditorData(userId, templateId) {
    const { data, error } = await supabaseClient
        .from('editor_data')
        .select('data')
        .eq('user_id', userId)
        .eq('template_id', templateId)
        .maybeSingle();
    if (error) {
        console.error('Error getEditorData:', error);
        return null;
    }
    return data ? data.data : null;
}

async function setEditorData(userId, templateId, data) {
    const { error } = await supabaseClient
        .from('editor_data')
        .upsert(
            { user_id: userId, template_id: templateId, data, updated_at: new Date().toISOString() },
            { onConflict: 'user_id,template_id' }
        );
    if (error) console.error('Error setEditorData:', error);
}

// ================== SETTINGS (tabel Supabase: settings) ==================

async function getSettings() {
    const { data, error } = await supabaseClient
        .from('settings')
        .select('value')
        .eq('id', 'global')
        .maybeSingle();
    if (error) {
        console.error('Error getSettings:', error);
        return {};
    }
    return data ? data.value : {};
}

async function setSettings(settings) {
    const { error } = await supabaseClient
        .from('settings')
        .upsert({ id: 'global', value: settings }, { onConflict: 'id' });
    if (error) console.error('Error setSettings:', error);
}
