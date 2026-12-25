// Cloudflare Pages Function: Email Login Endpoint & D1 Status
export async function onRequestGet(context) {
  const { env } = context;
  try {
    if (env.DB) {
      const stats = await env.DB.prepare('SELECT count(*) as count FROM users').first();
      return new Response(JSON.stringify({
        connected: true,
        database: 'routine-planner-db',
        userCount: stats ? stats.count : 0
      }), {
        headers: { 'Content-Type': 'application/json' }
      });
    }
    return new Response(JSON.stringify({
      connected: false,
      mode: 'mock',
      message: 'env.DB binding not active'
    }), {
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (err) {
    return new Response(JSON.stringify({ connected: false, error: err.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

export async function onRequestPost(context) {
  const { request, env } = context;

  try {
    const data = await request.json();
    const email = (data.email || '').trim().toLowerCase();

    if (!email || !email.includes('@')) {
      return new Response(JSON.stringify({ error: 'Valid email required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const token = crypto.randomUUID();
    const userId = crypto.randomUUID();

    if (env.DB) {
      await env.DB.prepare(
        `INSERT INTO users (id, email) VALUES (?1, ?2)
         ON CONFLICT(email) DO UPDATE SET email=email`
      ).bind(userId, email).run();

      const userRow = await env.DB.prepare('SELECT id FROM users WHERE email = ?').bind(email).first();
      const resolvedUserId = userRow ? userRow.id : userId;

      await env.DB.prepare(
        `INSERT INTO auth_sessions (token, user_email, expires_at)
         VALUES (?, ?, datetime('now', '+30 days'))`
      ).bind(token, email).run();

      return new Response(JSON.stringify({
        success: true,
        connected: true,
        database: 'routine-planner-db',
        email,
        token,
        userId: resolvedUserId,
        message: 'Signed in with email'
      }), {
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // Fallback if local/mock environment without D1 bound
    return new Response(JSON.stringify({
      success: true,
      connected: false,
      email,
      token,
      userId,
      mode: 'mock'
    }), {
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}
