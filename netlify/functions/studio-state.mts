import { getStore } from '@netlify/blobs';
import type { Config, Context } from '@netlify/functions';

const STORE_NAME = 'daily-studio-cloud';
const STATE_KEY = 'studio_state_v1';

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store, no-cache, must-revalidate',
    },
  });
}

export default async (req: Request, _context: Context) => {
  const store = getStore(STORE_NAME);

  try {
    if (req.method === 'GET') {
      const saved = await store.get(STATE_KEY, { type: 'json' });
      if (!saved) {
        return jsonResponse({ ok: true, empty: true, data: null });
      }
      return jsonResponse({ ok: true, empty: false, data: saved });
    }

    if (req.method === 'PUT') {
      const payload = await req.json();
      if (!payload || !payload.profile || !Array.isArray(payload.orders)) {
        return jsonResponse({ ok: false, error: 'Invalid studio payload' }, 400);
      }
      await store.setJSON(STATE_KEY, payload);
      return jsonResponse({ ok: true, data: payload });
    }

    if (req.method === 'POST') {
      const body = await req.json();
      const action = body?.action;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      let current: any = await store.get(STATE_KEY, { type: 'json' });
      if (!current && body?.fallbackSeed) {
        current = body.fallbackSeed;
      }
      if (!current) {
        return jsonResponse({ ok: false, error: 'State not initialized yet' }, 404);
      }

      if (action === 'create_order' && body.order) {
        const exists = (current.orders || []).some(
          (o: { id: string }) => o.id === body.order.id
        );
        if (!exists) {
          current.orders = [body.order, ...(current.orders || [])];
        }
        await store.setJSON(STATE_KEY, current);
        return jsonResponse({ ok: true, data: current });
      }

      if (action === 'add_feedback' && body.feedback) {
        current.feedbacks = [body.feedback, ...(current.feedbacks || [])];
        await store.setJSON(STATE_KEY, current);
        return jsonResponse({ ok: true, data: current });
      }

      if (action === 'client_confirm_draft' && body.orderId) {
        current.orders = (current.orders || []).map((o: Record<string, unknown>) =>
          o.id === body.orderId
            ? {
                ...o,
                confirmedLyricVersion: body.chosenVersion,
                draftConfirmedByClient: true,
                status: o.status === 'review' ? 'in_production' : o.status,
              }
            : o
        );
        await store.setJSON(STATE_KEY, current);
        return jsonResponse({ ok: true, data: current });
      }

      if (action === 'client_submit_revision' && body.orderId && body.revision) {
        current.orders = (current.orders || []).map((o: Record<string, unknown>) => {
          if (o.id !== body.orderId) return o;
          const prevLyrics = Number(o.lyricsRevisionsUsed || 0);
          const prevVideo = Number(o.videoRevisionsUsed || 0);
          const nextLyrics = body.revision.target === 'lyrics' ? prevLyrics + 1 : prevLyrics;
          const nextVideo = body.revision.target === 'video' ? prevVideo + 1 : prevVideo;
          const prevRevs = Array.isArray(o.extraRevisions) ? o.extraRevisions : [];
          return {
            ...o,
            lyricsRevisionsUsed: nextLyrics,
            videoRevisionsUsed: nextVideo,
            draftConfirmedByClient: false,
            extraRevisions: [...prevRevs, body.revision],
          };
        });
        await store.setJSON(STATE_KEY, current);
        return jsonResponse({ ok: true, data: current });
      }

      return jsonResponse({ ok: false, error: 'Unknown action' }, 400);
    }

    return jsonResponse({ ok: false, error: 'Method not allowed' }, 405);
  } catch (err) {
    return jsonResponse(
      { ok: false, error: err instanceof Error ? err.message : 'Server error' },
      500
    );
  }
};

export const config: Config = {
  path: '/api/studio-state',
};
