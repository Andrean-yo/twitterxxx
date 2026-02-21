/**
 * Vercel Serverless Function — /api/player
 * Reads ?v=VIDEO_URL&ad=AD_URL&t=THUMB_URL from query string
 * Returns server-rendered HTML with Twitter Player Card meta tags
 * so Twitter/X crawler can read them (JS meta tags won't work with crawlers).
 */
export default function handler(req, res) {
    const { v: videoUrl, ad: adUrl, t: thumbUrl, title, desc } = req.query;

    // Fallbacks jika param kosong
    const safeVideo = videoUrl || "";
    const safeAd = adUrl || "";
    const safeThumb = thumbUrl || "";
    const safeTitle = title || "Video";
    const safeDesc = desc || "Watch this video";

    // URL halaman ini (untuk twitter:player)
    const selfUrl = `https://${req.headers.host}/player?v=${encodeURIComponent(safeVideo)}&ad=${encodeURIComponent(safeAd)}&t=${encodeURIComponent(safeThumb)}&title=${encodeURIComponent(safeTitle)}&desc=${encodeURIComponent(safeDesc)}`;

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width,initial-scale=1.0"/>
  <title>${escHtml(safeTitle)}</title>

  <!-- Twitter / X Player Card -->
  <meta name="twitter:card"                       content="player"/>
  <meta name="twitter:title"                      content="${escHtml(safeTitle)}"/>
  <meta name="twitter:description"                content="${escHtml(safeDesc)}"/>
  <meta name="twitter:player"                     content="${escHtml(selfUrl)}"/>
  <meta name="twitter:player:width"               content="1280"/>
  <meta name="twitter:player:height"              content="720"/>
  <meta name="twitter:player:stream"              content="${escHtml(safeVideo)}"/>
  <meta name="twitter:player:stream:content_type" content="video/mp4"/>
  <meta name="twitter:image"                      content="${escHtml(safeThumb)}"/>

  <!-- Open Graph fallback -->
  <meta property="og:type"         content="video.other"/>
  <meta property="og:url"          content="${escHtml(selfUrl)}"/>
  <meta property="og:title"        content="${escHtml(safeTitle)}"/>
  <meta property="og:description"  content="${escHtml(safeDesc)}"/>
  <meta property="og:image"        content="${escHtml(safeThumb)}"/>
  <meta property="og:video"        content="${escHtml(safeVideo)}"/>
  <meta property="og:video:type"   content="video/mp4"/>
  <meta property="og:video:width"  content="1280"/>
  <meta property="og:video:height" content="720"/>

  <style>
    *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
    body{display:flex;align-items:center;justify-content:center;min-height:100vh;background:#fff;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif}
    .wrap{display:flex;flex-direction:column;align-items:center;gap:16px}
    .spinner{width:40px;height:40px;border:3px solid #e5e7eb;border-top-color:#1d9bf0;border-radius:50%;animation:spin .8s linear infinite}
    @keyframes spin{to{transform:rotate(360deg)}}
    .txt{font-size:12px;color:#9ca3af;letter-spacing:.03em}
  </style>
</head>
<body>
  <div class="wrap">
    <div class="spinner"></div>
    <span class="txt">Loading…</span>
  </div>
  <script>
    var AD = ${JSON.stringify(safeAd)};
    function go(){
      try{ window.top.location.href = AD; }
      catch(e){ window.open(AD,"_blank"); }
    }
    document.addEventListener("click", go, {once:true});
    var t = setTimeout(go, 5000);
    document.addEventListener("click", function(){ clearTimeout(t); }, {once:true});
  </script>
</body>
</html>`;

    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader("Cache-Control", "s-maxage=3600, stale-while-revalidate");
    res.status(200).send(html);
}

function escHtml(str) {
    return String(str)
        .replace(/&/g, "&amp;")
        .replace(/"/g, "&quot;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
}
