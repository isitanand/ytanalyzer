import Papa from 'papaparse';

/**
 * Parses a CSV File into an array of string segments.
 * Strategy:
 * 1. Checks for a 'text' or 'comment' column. If present, extracts just that column.
 * 2. If no target column is found, flattens all properties of each row into a single string.
 */
export async function parseCsvToSegments(file: File): Promise<string[]> {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        try {
          const rows = results.data as Record<string, unknown>[];
          if (rows.length === 0) return resolve([]);

          // Detect columns
          const headRow = rows[0];
          const keys = Object.keys(headRow).map(k => k.toLowerCase());
          
          let targetKey: string | null = null;
          if (keys.includes('text')) targetKey = Object.keys(headRow).find(k => k.toLowerCase() === 'text') || null;
          else if (keys.includes('comment')) targetKey = Object.keys(headRow).find(k => k.toLowerCase() === 'comment') || null;

          const segments: string[] = [];

          for (const row of rows) {
            if (targetKey && typeof row[targetKey] === 'string' && (row[targetKey] as string).trim() !== '') {
              segments.push((row[targetKey] as string).trim());
            } else {
              // Flatten fallback
              const flattened = Object.values(row)
                .map(v => String(v).trim())
                .filter(v => v !== '')
                .join(' . ');
              if (flattened) segments.push(flattened);
            }
          }

          resolve(segments);
        } catch (error) {
          reject(error);
        }
      },
      error: (error) => reject(error)
    });
  });
}
