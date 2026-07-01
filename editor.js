/**
 * editor.js - Logika editor template (via Supabase)
 */

/**
 * Mendapatkan field yang dapat diedit berdasarkan template
 * @param {string} templateId
 * @returns {Promise<Array>} Daftar field yang diizinkan
 */
async function getEditableFields(templateId) {
    const tpl = await getTemplateById(templateId);
    if (!tpl) return [];
    return tpl.editableFields || [];
}

/**
 * Menyimpan perubahan editor untuk user tertentu
 * @param {string} userId
 * @param {string} templateId
 * @param {object} edits
 */
async function saveEditorEdits(userId, templateId, edits) {
    await setEditorData(userId, templateId, edits);
}

/**
 * Mendapatkan perubahan editor untuk user
 */
async function loadEditorEdits(userId, templateId) {
    const data = await getEditorData(userId, templateId);
    return data || {};
}

/**
 * Merender form editor berdasarkan field yang diizinkan
 * @param {string} templateId
 * @param {string} containerId
 */
async function renderEditorForm(templateId, containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const fields = await getEditableFields(templateId);
    const tpl = await getTemplateById(templateId);
    if (!tpl) {
        container.innerHTML = '<p>Template tidak ditemukan.</p>';
        return;
    }

    // Ambil data editor yang sudah disimpan
    const session = getSession();
    const userId = session ? session.userId : null;
    let savedEdits = {};
    if (userId) {
        savedEdits = await loadEditorEdits(userId, templateId);
    }

    let html = '';
    fields.forEach(field => {
        const value = savedEdits[field] || '';
        switch (field) {
            case 'judul':
                html += `<div class="form-group"><label>Judul Website</label><input type="text" id="edit-${field}" value="${value}" placeholder="Masukkan judul" data-field="${field}"></div>`;
                break;
            case 'logo':
                html += `<div class="form-group"><label>Logo (URL)</label><input type="text" id="edit-${field}" value="${value}" placeholder="URL logo" data-field="${field}"></div>`;
                break;
            case 'background':
                html += `<div class="form-group"><label>Background (URL)</label><input type="text" id="edit-${field}" value="${value}" placeholder="URL background" data-field="${field}"></div>`;
                break;
            case 'warna_tombol':
                html += `<div class="form-group"><label>Warna Tombol</label><input type="color" id="edit-${field}" value="${value || '#0ea5e9'}" data-field="${field}"></div>`;
                break;
            case 'banner':
                html += `<div class="form-group"><label>Banner (URL)</label><input type="text" id="edit-${field}" value="${value}" placeholder="URL banner" data-field="${field}"></div>`;
                break;
            case 'foto':
                html += `<div class="form-group"><label>Foto (URL)</label><input type="text" id="edit-${field}" value="${value}" placeholder="URL foto" data-field="${field}"></div>`;
                break;
            case 'deskripsi':
                html += `<div class="form-group"><label>Deskripsi</label><textarea id="edit-${field}" rows="4" placeholder="Deskripsi" data-field="${field}">${value}</textarea></div>`;
                break;
            case 'sosial_media':
                html += `<div class="form-group"><label>Sosial Media (JSON)</label><input type="text" id="edit-${field}" value="${value}" placeholder='{"facebook":"url","twitter":"url"}' data-field="${field}"></div>`;
                break;
            case 'footer':
                html += `<div class="form-group"><label>Footer</label><input type="text" id="edit-${field}" value="${value}" placeholder="Teks footer" data-field="${field}"></div>`;
                break;
            case 'copyright':
                html += `<div class="form-group"><label>Copyright</label><input type="text" id="edit-${field}" value="${value}" placeholder="Tahun & nama" data-field="${field}"></div>`;
                break;
            default:
                html += `<div class="form-group"><label>${field}</label><input type="text" id="edit-${field}" value="${value}" data-field="${field}"></div>`;
        }
    });

    container.innerHTML = html;

    // Event listener untuk menyimpan perubahan secara real-time
    container.querySelectorAll('input, textarea').forEach(el => {
        el.addEventListener('input', async function() {
            const field = this.dataset.field;
            if (userId) {
                const edits = await loadEditorEdits(userId, templateId);
                edits[field] = this.value;
                await saveEditorEdits(userId, templateId, edits);
                // Update preview realtime
                await updatePreview(templateId, userId);
            }
        });
    });
}

/**
 * Update preview berdasarkan data editor
 */
async function updatePreview(templateId, userId) {
    const previewFrame = document.getElementById('preview-frame');
    if (!previewFrame) return;

    const tpl = await getTemplateById(templateId);
    if (!tpl) return;

    const edits = (await loadEditorEdits(userId, templateId)) || {};
    let html = tpl.htmlContent || '';

    // Ganti placeholder dengan nilai edits
    for (const [key, value] of Object.entries(edits)) {
        const placeholder = `{{${key}}}`;
        html = html.replace(new RegExp(placeholder, 'g'), value);
    }

    // Render di iframe
    const doc = previewFrame.contentDocument || previewFrame.contentWindow.document;
    doc.open();
    doc.write(html);
    doc.close();
}

/**
 * Export HTML hasil edit
 * @param {string} templateId
 * @param {string} userId
 */
async function exportHTML(templateId, userId) {
    const tpl = await getTemplateById(templateId);
    if (!tpl) return;

    const edits = (await loadEditorEdits(userId, templateId)) || {};
    let html = tpl.htmlContent || '';
    for (const [key, value] of Object.entries(edits)) {
        const placeholder = `{{${key}}}`;
        html = html.replace(new RegExp(placeholder, 'g'), value);
    }

    // Buat blob dan download
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${tpl.name}_edited.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}
