import { getDatabase } from './database';

export function vectorToBlobPlaceholder(vector) {
  return JSON.stringify(Array.from(vector));
}

export async function vectorSearch({ embedding, limit = 10 }) {
  try {
    const db = getDatabase();
    const serialized = vectorToBlobPlaceholder(embedding);

    const rows = db.execute(
      `
      SELECT id, title, content
      FROM survival_chunks
      ORDER BY id DESC
      LIMIT ?;
      `,
      [limit],
    );

    return (rows?.rows || rows || []).map((row) => ({
      id: String(row.id),
      title: row.title,
      content: `${row.content}\n\n[embedding_size=${embedding.length}] [vector_stub=${serialized.slice(0, 20)}...]`,
    }));
  } catch (error) {
    return [
      {
        id: 'fallback-1',
        title: 'Vector Query Placeholder',
        content:
          `Database/vector runtime not available in this environment. Received embedding size: ${embedding.length}. Error: ${error?.message || 'Unknown error'}`,
      },
    ];
  }
}
