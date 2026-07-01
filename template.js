/**
 * template.js - Operasi CRUD untuk template (via Supabase)
 */

/**
 * Membuat template baru
 * @param {object} data
 * @returns {Promise<object>} Template yang dibuat
 */
async function createTemplate(data) {
    const newTemplate = {
        id: 'tpl_' + Date.now(),
        name: data.name || 'Template Baru',
        description: data.description || '',
        thumbnail: data.thumbnail || '',
        htmlContent: data.htmlContent || '<html><head><title>Template</title></head><body><h1>Hello Ocean</h1></body></html>',
        cssContent: data.cssContent || '',
        jsContent: data.jsContent || '',
        assets: data.assets || {},
        editableFields: data.editableFields || [],
        active: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };
    return await addTemplate(newTemplate);
}

/**
 * Mendapatkan semua template (aktif maupun tidak)
 */
async function getAllTemplates() {
    return await getTemplates();
}

/**
 * Mendapatkan template berdasarkan ID
 */
async function getTemplateById(id) {
    const templates = await getTemplates();
    return templates.find(t => t.id === id) || null;
}

/**
 * Memperbarui template
 */
async function updateTemplate(id, updates) {
    const patch = { ...updates, updatedAt: new Date().toISOString() };
    return await updateTemplateById(id, patch);
}

/**
 * Menghapus template
 */
async function deleteTemplate(id) {
    await deleteTemplateById(id);
}

/**
 * Mengaktifkan / menonaktifkan template
 */
async function toggleTemplateActive(id) {
    const tpl = await getTemplateById(id);
    if (!tpl) return null;
    return await updateTemplate(id, { active: !tpl.active });
}

/**
 * Mendapatkan template yang aktif untuk user
 */
async function getActiveTemplates() {
    const templates = await getTemplates();
    return templates.filter(t => t.active === true);
}

/**
 * Upload template dari folder (simulasi)
 * @param {FormData} formData
 */
async function uploadTemplateFromFiles(formData) {
    const name = formData.get('name') || 'Uploaded Template';
    const description = formData.get('description') || '';
    const thumbnail = formData.get('thumbnail') || '';
    const editableFields = formData.getAll('editableFields') || [];

    let htmlContent = '<html><head><title>Template</title></head><body><h1>Contoh Template</h1></body></html>';
    let cssContent = '';
    let jsContent = '';

    const newTpl = await createTemplate({
        name,
        description,
        thumbnail,
        htmlContent,
        cssContent,
        jsContent,
        editableFields
    });
    return newTpl;
}
