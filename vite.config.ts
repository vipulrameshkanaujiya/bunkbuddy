import { defineConfig, loadEnv, Plugin } from 'vite';
import { GoogleGenAI } from '@google/genai';
import fs from 'node:fs';
import path from 'node:path';

const ALLOWED_OCR_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/bmp',
  'image/heic',
  'image/heif',
  'image/avif',
  'application/pdf',
  'text/csv',
  'text/plain',
]);
const MAX_BODY_BYTES = 14 * 1024 * 1024;
const MAX_FILE_BYTES = 10 * 1024 * 1024;

function formatIndianDate(val: unknown): string {
  const s = String(val ?? '').trim();
  const iso = s.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/);
  if (iso) {
    return `${iso[3].padStart(2, '0')}/${iso[2].padStart(2, '0')}/${iso[1]}`;
  }
  return s;
}

function parseCsvRows(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cell.trim());
      cell = '';
    } else if (ch === '\r' || ch === '\n') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(cell.trim());
      if (row.some((c) => c !== '')) rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }
  if (cell.length > 0 || row.length > 0) {
    row.push(cell.trim());
    if (row.some((c) => c !== '')) rows.push(row);
  }
  return rows;
}

function parseCsvAttendanceEntries(csvText: string): any[] {
  const rows = parseCsvRows(csvText);
  if (rows.length < 2) return [];

  let headerIdx = rows.findIndex((r) =>
    r.some((c) => /roll\s*no/i.test(c)) && r.some((c) => /^name$/i.test(c))
  );
  if (headerIdx === -1) return [];

  const groupRow = headerIdx > 0 ? rows[headerIdx - 1] : [];
  const colRow = rows[headerIdx];

  let rollCol = -1;
  let nameCol = -1;
  let subjCol = -1;
  colRow.forEach((c, idx) => {
    if (/roll\s*no/i.test(c) && rollCol === -1) rollCol = idx;
    else if (/^name$/i.test(c) && nameCol === -1) nameCol = idx;
    else if (/subject/i.test(c) && subjCol === -1) subjCol = idx;
  });
  if (rollCol === -1 || nameCol === -1) return [];

  let currentGroup = '';
  const groupLabels: string[] = [];
  for (let i = 0; i < Math.max(groupRow.length, colRow.length); i++) {
    const g = (groupRow[i] || '').trim();
    if (g) currentGroup = g;
    groupLabels.push(currentGroup);
  }

  let theoryHeldCol = -1;
  let theoryAttCol = -1;
  let cumTheoryHeldCol = -1;
  let cumTheoryAttCol = -1;
  let pracHeldCol = -1;
  let pracAttCol = -1;
  let cumPracHeldCol = -1;
  let cumPracAttCol = -1;
  let postHeldCol = -1;
  let postAttCol = -1;
  let cumPostHeldCol = -1;
  let cumPostAttCol = -1;

  colRow.forEach((c, idx) => {
    const label = c.toLowerCase();
    const grp = (groupLabels[idx] || '').toLowerCase();
    const isHeld = /^held$/i.test(label) || label.includes('held');
    const isAtt = /^attended$/i.test(label) || label.includes('attended');
    if (!isHeld && !isAtt) return;

    const isCum = grp.includes('cumulative') || grp.includes('total');
    const isPost = grp.includes('cp') || grp.includes('posting') || grp.includes('clinical');
    const isPrac = grp.includes('practical') || grp.includes('lab');

    if (isPost) {
      if (isCum) {
        if (isHeld && cumPostHeldCol === -1) cumPostHeldCol = idx;
        if (isAtt && cumPostAttCol === -1) cumPostAttCol = idx;
      } else {
        if (isHeld && postHeldCol === -1) postHeldCol = idx;
        if (isAtt && postAttCol === -1) postAttCol = idx;
      }
    } else if (isPrac) {
      if (isCum) {
        if (isHeld && cumPracHeldCol === -1) cumPracHeldCol = idx;
        if (isAtt && cumPracAttCol === -1) cumPracAttCol = idx;
      } else {
        if (isHeld && pracHeldCol === -1) pracHeldCol = idx;
        if (isAtt && pracAttCol === -1) pracAttCol = idx;
      }
    } else {
      if (isCum) {
        if (isHeld && cumTheoryHeldCol === -1) cumTheoryHeldCol = idx;
        if (isAtt && cumTheoryAttCol === -1) cumTheoryAttCol = idx;
      } else {
        if (isHeld && theoryHeldCol === -1) theoryHeldCol = idx;
        if (isAtt && theoryAttCol === -1) theoryAttCol = idx;
      }
    }
  });

  if (postHeldCol === -1 && cumPostHeldCol !== -1) {
    postHeldCol = cumPostHeldCol;
    postAttCol = cumPostAttCol;
  }

  const detectedSubject = rows.slice(0, headerIdx).flat().find((c) => /community|anatomy|physiology|biochemistry|pathology|pharmacology|microbiology|forensic|medicine|surgery|paediatrics|obstetrics|anaesthesiology|ophthalmology|ent/i.test(c)) || 'Attendance Register';
  const cellVal = (r: string[], idx: number) => (idx >= 0 && idx < r.length && r[idx] !== '' ? r[idx] : null);

  const entries: any[] = [];
  for (let i = headerIdx + 1; i < rows.length; i++) {
    const r = rows[i];
    const roll = (r[rollCol] || '').trim();
    const name = (r[nameCol] || '').trim();
    if (!roll || !name || !/^\d{4,7}$/.test(roll)) continue;
    entries.push({
      rollNo: roll,
      name,
      subject: subjCol >= 0 ? (r[subjCol] || detectedSubject) : detectedSubject,
      theoryAttended: cellVal(r, theoryAttCol),
      theoryHeld: cellVal(r, theoryHeldCol),
      practicalAttended: cellVal(r, pracAttCol),
      practicalHeld: cellVal(r, pracHeldCol),
      postingAttended: cellVal(r, postAttCol),
      postingHeld: cellVal(r, postHeldCol),
      cumTheoryAttended: cellVal(r, cumTheoryAttCol),
      cumTheoryHeld: cellVal(r, cumTheoryHeldCol),
      cumPracticalAttended: cellVal(r, cumPracAttCol),
      cumPracticalHeld: cellVal(r, cumPracHeldCol),
      cumPostingAttended: cellVal(r, cumPostAttCol),
      cumPostingHeld: cellVal(r, cumPostHeldCol),
    });
  }
  return entries;
}

function ocrApiPlugin(apiKey: string): Plugin {
  return {
    name: 'bunkbuddy-ocr-api',
    configureServer(server) {
      server.middlewares.use('/api/v1/ocr', async (req, res, next) => {
        if (req.method !== 'POST') {
          next();
          return;
        }

        const sendJson = (statusCode: number, payload: unknown) => {
          res.statusCode = statusCode;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify(payload));
        };

        if (!apiKey) {
          sendJson(500, { error: 'GEMINI_API_KEY is not configured in .env.local.' });
          return;
        }

        try {
          const chunks: Buffer[] = [];
          let totalBytes = 0;
          for await (const chunk of req) {
            const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
            totalBytes += buf.length;
            if (totalBytes > MAX_BODY_BYTES) {
              sendJson(413, { error: 'File payload exceeds maximum permitted 10MB threshold.' });
              return;
            }
            chunks.push(buf);
          }

          const body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
          const fileBase64 = typeof body?.fileBase64 === 'string' ? body.fileBase64 : '';
          const fileText = typeof body?.fileText === 'string' ? body.fileText : '';
          const mimeType = typeof body?.mimeType === 'string' ? body.mimeType : '';
          const fileSizeBytes = typeof body?.fileSizeBytes === 'number' ? body.fileSizeBytes : 0;
          const uploadMode = typeof body?.mode === 'string' ? body.mode : 'attendance';
          const scheduleKind = body?.scheduleKind === 'posting' ? 'posting' : 'subject';
          const batchLabel = typeof body?.batchLabel === 'string' ? body.batchLabel : 'MBBS';

          if ((!fileBase64 || fileBase64.length < 10) && (!fileText || fileText.trim().length < 5)) {
            sendJson(400, { error: 'Uploaded file is empty.' });
            return;
          }
          if (!ALLOWED_OCR_MIME_TYPES.has(mimeType) && !mimeType.startsWith('image/')) {
            sendJson(400, { error: 'Unsupported file type. Upload a PDF, CSV, TXT, or Image.' });
            return;
          }
          if (fileSizeBytes > MAX_FILE_BYTES) {
            sendJson(413, { error: 'File exceeds 10MB limit.' });
            return;
          }

          if (fileText && mimeType === 'text/csv' && uploadMode === 'attendance') {
            const csvEntries = parseCsvAttendanceEntries(fileText);
            if (csvEntries.length > 0) {
              sendJson(200, { entries: csvEntries });
              return;
            }
          }

          const prompt = uploadMode === 'attendance'
            ? `You are an expert Indian MBBS medical academic document parser for ${batchLabel} (attendance mode).
Extract all student attendance rows from the attached file.
Detect the exact column structure present in the document (some subjects have Theory + Practical, some have Theory + Posting, some have all three: Theory + Practical + Posting, and some have Theory only).
Rules:
- Always populate theoryAttended and theoryHeld if Theory columns exist (otherwise null).
- Only populate practicalAttended / practicalHeld if Practical / Lab columns exist in the document (otherwise null).
- Only populate postingAttended / postingHeld if Posting / Clinical Posting columns exist in the document (otherwise null).
- Only populate cumTheory*, cumPractical*, cumPosting* if Cumulative columns exist in the document (otherwise null).
- Do not invent 0s for component columns that do not appear in the document.
Return strictly valid JSON with no markdown backticks or commentary:
{
  "entries": [
    {
      "rollNo": "Student roll number",
      "name": "Student name",
      "subject": "Subject name",
      "theoryAttended": 0,
      "theoryHeld": 0,
      "practicalAttended": null,
      "practicalHeld": null,
      "postingAttended": null,
      "postingHeld": null,
      "cumTheoryAttended": null,
      "cumTheoryHeld": null,
      "cumPracticalAttended": null,
      "cumPracticalHeld": null,
      "cumPostingAttended": null,
      "cumPostingHeld": null
    }
  ]
}`
            : (uploadMode === 'schedule' && scheduleKind === 'posting')
              ? `You are an expert Indian MBBS clinical & elective posting roster parser for ${batchLabel}.
Analyze the uploaded batch posting PDF/image and extract BOTH:
1. "entries": every posting rotation entry (date range, subject, group/sub-group, classType "Posting" or "Elective", time "10:00 AM - 1:00 PM" if not printed).
   - For split subjects like "Psychiatry/Dermatology" with "C1/C2", emit separate entries per subject and sub-group.
   - Skip vacations, internal assessments, preparatory leave, and exams.
   - Format all dates strictly as DD/MM/YYYY.
2. "groups": every group and sub-group roll-number mapping printed on the posting roster (e.g. A = 1-18, A1 = 1-9, A2 = 10-18, C = 37-54, C1 = 37-45, C2 = 46-54).
   - Convert short roll numbers (e.g. 1-18) to 5-digit batch roll numbers if the batch year is known (e.g. 2024 batch -> 24001 to 24018), or return the exact numbers shown.
   - Set "category" to "elective_posting" if it belongs to Elective Posting, otherwise "clinical_posting".
   - Set "parentGroup" to "Group A" for sub-groups like "Group A1" or "Group A2" (empty string for main groups).
Return strictly valid JSON with no markdown backticks or commentary:
{
  "entries": [
    {
      "date": "DD/MM/YYYY",
      "startDate": "DD/MM/YYYY",
      "endDate": "DD/MM/YYYY",
      "subject": "Subject name",
      "topic": "Clinical Posting",
      "classType": "Posting | Elective",
      "group": "Group code (e.g. A, A1, C2)",
      "professor": "",
      "time": "10:00 AM - 1:00 PM",
      "status": "Ready",
      "confidence": 96
    }
  ],
  "groups": [
    {
      "name": "Group A",
      "category": "clinical_posting | elective_posting",
      "parentGroup": "",
      "rollMin": 24001,
      "rollMax": 24018
    }
  ]
}`
              : `You are an expert medical academic timetable and clinical posting rotation parser for ${batchLabel} (${uploadMode} mode).
Extract every scheduled class or posting rotation entry from the attached file.
If the document is a posting rotation matrix with date ranges (e.g. 01-01-2027 to 15-01-2027) and subject columns mapped to groups/sub-groups (e.g. A, B, C, D, E, F, G, H, A1, A2, C1, C2):
- Emit one entry per (date range, subject, group/sub-group).
- For split subjects like "Psychiatry/Dermatology" with "C1/C2", emit two entries: one for "Psychiatry" with group "C1" and one for "Dermatology" with group "C2" (matching the order shown, e.g. C2/C1 means Psychiatry=C2, Dermatology=C1). Same for Neurosurgery/CTVS (H1/H2).
- Skip non-posting rows such as Summer Vacation, Internal Assessment, Preparatory Leave, Professional Examination, or Result Declaration.
- If no time slot is printed for a posting/elective row, set "time" to "10:00 AM - 1:00 PM".
Format all dates strictly in Indian format DD/MM/YYYY (e.g. 01/01/2027).
Class Type must be one of: "Theory", "Practical", "Posting", or "Elective".
Return strictly valid JSON with no markdown backticks or commentary:
{
  "entries": [
    {
      "date": "DD/MM/YYYY",
      "startDate": "DD/MM/YYYY",
      "endDate": "DD/MM/YYYY",
      "subject": "Subject name (e.g. General Medicine, OBG, Psychiatry)",
      "topic": "Topic or posting unit (optional)",
      "classType": "Theory | Practical | Posting | Elective",
      "group": "Group or sub-group code (e.g. A, B, C, C1, C2, or empty string for Theory)",
      "professor": "Professor name (optional)",
      "time": "Time slot (e.g. 10:00 AM - 1:00 PM)",
      "status": "Ready",
      "confidence": 96
    }
  ]
}`;

          const parts: any[] = [{ text: prompt }];
          if (fileText) {
            parts.push({ text: `Uploaded tabular/text data:\n${fileText.slice(0, 120000)}` });
          } else {
            parts.push({
              inlineData: {
                mimeType,
                data: fileBase64,
              },
            });
          }

          const ai = new GoogleGenAI({ apiKey });
          const response = await ai.models.generateContent({
            model: 'gemini-3.5-flash-lite',
            contents: [
              {
                role: 'user',
                parts,
              },
            ],
          });

          const rawText = (response.text || '').replace(/```json/g, '').replace(/```/g, '').trim();
          const parsed = JSON.parse(rawText);
          const rawEntries = Array.isArray(parsed?.entries) ? parsed.entries : [];
          const groups = Array.isArray(parsed?.groups) ? parsed.groups : [];
          const entries = rawEntries.map((entry: any) => ({
            ...entry,
            ...(entry?.date !== undefined ? { date: formatIndianDate(entry.date) } : {}),
            ...(entry?.startDate !== undefined ? { startDate: formatIndianDate(entry.startDate) } : {}),
            ...(entry?.endDate !== undefined ? { endDate: formatIndianDate(entry.endDate) } : {}),
            ...(entry?.col1 !== undefined ? { col1: formatIndianDate(entry.col1) } : {}),
          }));
          sendJson(200, { entries, groups });
        } catch (err: any) {
          const status = typeof err?.status === 'number' ? err.status : 500;
          sendJson(status, { error: err?.message || 'Gemini OCR request failed.' });
        }
      });
    },
  };
}

function inlineModuleScriptPlugin(): Plugin {
  return {
    name: 'bunkbuddy-inline-module',
    enforce: 'post',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        const bundle = ctx.bundle;
        if (!bundle) return html;
        let out = html;
        for (const [fileName, chunk] of Object.entries(bundle)) {
          if (chunk.type === 'chunk' && chunk.isEntry) {
            const scriptTagRe = new RegExp(
              `<script\\s+type="module"[^>]*src="/?${fileName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"[^>]*></script>`,
              'i'
            );
            if (scriptTagRe.test(out)) {
              const safeCode = chunk.code.replace(/<\/script>/gi, '<\\/script>');
              out = out.replace(scriptTagRe, () => `<script>\n${safeCode}\n</script>`);
              delete bundle[fileName];
            }
          }
        }
        return out;
      },
    },
  };
}

function copyLandingPagePlugin(): Plugin {
  return {
    name: 'bunkbuddy-copy-landing',
    closeBundle() {
      const src = path.resolve(process.cwd(), 'index.html');
      const dest = path.resolve(process.cwd(), 'dist', 'index.html');
      if (fs.existsSync(src)) {
        fs.copyFileSync(src, dest);
      }
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    root: '.',
    plugins: [ocrApiPlugin(env.GEMINI_API_KEY || ''), inlineModuleScriptPlugin(), copyLandingPagePlugin()],
    build: {
      outDir: 'dist',
      emptyOutDir: true,
      target: 'es2017',
      rollupOptions: {
        input: 'app.html',
        output: {
          format: 'iife',
          inlineDynamicImports: true,
        },
      },
    },
    server: {
      port: 3000,
    },
  };
});
