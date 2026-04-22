import { useState } from 'react';
import { createQaEntry } from '../../services/qa.service';

const EMPTY = { questionText: '', type: 'TEXT', answer: '', options: ['', ''], tags: '' };

const inputStyle = {
  width: '100%', padding: '9px 12px', borderRadius: 8,
  border: '1px solid var(--border)', fontSize: 14,
  outline: 'none', fontFamily: 'inherit', color: 'var(--text-primary)',
  background: 'white',
};

const labelStyle = { fontSize: 12, fontWeight: 600, color: '#555', marginBottom: 4, display: 'block' };

export default function AddQaForm({ onSuccess }) {
  const [form,    setForm]    = useState(EMPTY);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');
  const [success, setSuccess] = useState(false);

  const set = (field, value) => setForm(f => ({ ...f, [field]: value }));
  const setOption = (i, v)   => setForm(f => { const o = [...f.options]; o[i] = v; return { ...f, options: o }; });
  const addOption    = ()    => setForm(f => ({ ...f, options: [...f.options, ''] }));
  const removeOption = i     => setForm(f => ({ ...f, options: f.options.filter((_, idx) => idx !== i) }));

  function validate() {
    if (!form.questionText.trim()) return 'Question is required.';
    if (form.type === 'TEXT'   && !form.answer.trim()) return 'Answer is required for TEXT type.';
    if (form.type === 'YES_NO' && !['YES', 'NO'].includes(form.answer.toUpperCase())) return 'Answer must be YES or NO.';
    if (form.type === 'OPTIONS' && form.options.filter(o => o.trim()).length < 2) return 'Add at least 2 options.';
    return '';
  }

  async function handleSubmit() {
    const err = validate();
    if (err) { setError(err); return; }
    setError('');
    setLoading(true);
    try {
      await createQaEntry({
        questionText: form.questionText.trim(),
        type: form.type,
        answer: form.type !== 'OPTIONS' ? form.answer.trim() : null,
        options: form.type === 'OPTIONS' ? form.options.filter(o => o.trim()) : null,
        tags: form.tags.split(',').map(t => t.trim()).filter(Boolean),
      });
      setSuccess(true);
      setForm(EMPTY);
      if (onSuccess) onSuccess();
      setTimeout(() => setSuccess(false), 3000);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ maxWidth: 560, margin: '0 auto', padding: '32px 24px' }}>
      <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 4 }}>Add QA Entry</h2>
      <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 24 }}>
        Teach the chatbot a new question and answer.
      </p>

      {/* Question */}
      <div style={{ marginBottom: 16 }}>
        <label style={labelStyle}>Question *</label>
        <input
          style={inputStyle}
          value={form.questionText}
          onChange={e => set('questionText', e.target.value)}
          placeholder="e.g. What is the best laptop for gaming?"
        />
      </div>

      {/* Tags */}
      <div style={{ marginBottom: 16 }}>
        <label style={labelStyle}>Tags <span style={{ fontWeight: 400, color: 'var(--text-muted)' }}>(comma separated)</span></label>
        <input
          style={inputStyle}
          value={form.tags}
          onChange={e => set('tags', e.target.value)}
          placeholder="e.g. gaming, laptop, gpu"
        />
      </div>

      {/* Type */}
      <div style={{ marginBottom: 16 }}>
        <label style={labelStyle}>Answer Type *</label>
        <div style={{ display: 'flex', gap: 8 }}>
          {['TEXT', 'YES_NO', 'OPTIONS'].map(t => (
            <button
              key={t}
              onClick={() => set('type', t)}
              style={{
                padding: '6px 16px', borderRadius: 8, fontSize: 13, cursor: 'pointer',
                border: '1px solid ' + (form.type === t ? 'var(--accent)' : 'var(--border)'),
                background: form.type === t ? '#e8f5f1' : 'white',
                color: form.type === t ? 'var(--accent)' : 'var(--text-muted)',
                fontWeight: form.type === t ? 600 : 400,
              }}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Answer fields */}
      {form.type === 'TEXT' && (
        <div style={{ marginBottom: 16 }}>
          <label style={labelStyle}>Answer *</label>
          <textarea
            style={{ ...inputStyle, minHeight: 80, resize: 'vertical' }}
            value={form.answer}
            onChange={e => set('answer', e.target.value)}
            placeholder="Type the answer here…"
          />
        </div>
      )}

      {form.type === 'YES_NO' && (
        <div style={{ marginBottom: 16 }}>
          <label style={labelStyle}>Answer *</label>
          <div style={{ display: 'flex', gap: 8 }}>
            {['YES', 'NO'].map(v => (
              <button
                key={v}
                onClick={() => set('answer', v)}
                style={{
                  padding: '6px 24px', borderRadius: 8, fontSize: 13, cursor: 'pointer',
                  border: '1px solid ' + (form.answer.toUpperCase() === v ? 'var(--accent)' : 'var(--border)'),
                  background: form.answer.toUpperCase() === v ? '#e8f5f1' : 'white',
                  color: form.answer.toUpperCase() === v ? 'var(--accent)' : 'var(--text-muted)',
                  fontWeight: 600,
                }}
              >
                {v === 'YES' ? '✅ Yes' : '❌ No'}
              </button>
            ))}
          </div>
        </div>
      )}

      {form.type === 'OPTIONS' && (
        <div style={{ marginBottom: 16 }}>
          <label style={labelStyle}>Options *</label>
          {form.options.map((opt, i) => (
            <div key={i} style={{ display: 'flex', gap: 6, marginBottom: 6 }}>
              <input
                style={{ ...inputStyle, flex: 1 }}
                value={opt}
                onChange={e => setOption(i, e.target.value)}
                placeholder={`Option ${i + 1}`}
              />
              {form.options.length > 2 && (
                <button onClick={() => removeOption(i)} style={{ padding: '0 10px', borderRadius: 8, border: '1px solid var(--border)', background: 'white', cursor: 'pointer', color: '#e55' }}>✕</button>
              )}
            </div>
          ))}
          <button
            onClick={addOption}
            style={{ fontSize: 12, color: 'var(--accent)', background: 'none', border: 'none', cursor: 'pointer', marginTop: 2 }}
          >
            + Add option
          </button>
        </div>
      )}

      {/* Feedback */}
      {error   && <p style={{ color: '#e55', fontSize: 13, marginBottom: 12 }}>⚠️ {error}</p>}
      {success && <p style={{ color: 'var(--accent)', fontSize: 13, marginBottom: 12 }}>✅ QA entry saved!</p>}

      {/* Submit */}
      <button
        onClick={handleSubmit}
        disabled={loading}
        style={{
          width: '100%', padding: '10px', borderRadius: 10, border: 'none',
          background: loading ? '#ccc' : 'var(--accent)', color: 'white',
          fontSize: 14, fontWeight: 600, cursor: loading ? 'default' : 'pointer',
        }}
      >
        {loading ? 'Saving…' : 'Save QA Entry'}
      </button>
    </div>
  );
}
