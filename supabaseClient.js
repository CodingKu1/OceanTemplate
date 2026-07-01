/**
 * supabaseClient.js - Koneksi ke Supabase
 * File ini menginisialisasi client Supabase yang dipakai oleh
 * storage.js untuk semua operasi baca/tulis data aplikasi.
 */

const SUPABASE_URL = 'https://sjkckbniprlauivwljih.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNqa2NrYm5pcHJsYXVpdndsamloIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODI4OTYyMTMsImV4cCI6MjA5ODQ3MjIxM30.YlA7JONtpUPu6Sxu7ioKK7KCAVqineVK3kF2-fBTzk0';

// window.supabase datang dari library CDN @supabase/supabase-js yang dimuat sebelum file ini.
const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
