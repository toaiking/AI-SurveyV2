import type { VercelRequest, VercelResponse } from '@vercel/node';
import nodemailer from 'nodemailer';

let responses: any[] = [];

function buildHtml(s: any): string {
  const techLabel: Record<string,string> = {'1':'Mức 1 – Người mới','2':'Mức 2 – Có kinh nghiệm','3':'Mức 3 – Thành thạo'};
  const engLabel: Record<string,string>  = {none:'Không lo ngại',some:'Hơi khó khăn',hard:'Khó khăn lớn'};
  const toolsHtml = Object.entries(s.aiTools||{}).map(([k,v])=>
    `<li><strong>${k.toUpperCase()}</strong>: ${v==='never'?'Chưa từng':v==='basic'?'Biết qua':'Dùng thường xuyên'}</li>`).join('');
  const devicesHtml = (s.devices||[]).map((d:string)=>`<li>${d}</li>`).join('')||'<li>Không rõ</li>';
  const accountsHtml = (s.accounts||[]).map((a:string)=>`<li>${a}</li>`).join('')||'<li>Chưa có</li>';

  return `<!DOCTYPE html><html lang="vi"><head><meta charset="UTF-8"></head>
<body style="margin:0;padding:0;background:#f1f5f9;font-family:Arial,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="padding:32px 16px;background:#f1f5f9;">
<tr><td align="center">
<table width="600" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:16px;border:1px solid #e2e8f0;overflow:hidden;max-width:100%;">
  <tr><td style="background:linear-gradient(135deg,#4f46e5,#7c3aed);padding:28px 32px;text-align:center;">
    <p style="margin:0 0 6px;color:#c4b5fd;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.1em;">Thông Báo Đăng Ký Mới</p>
    <h1 style="margin:0;color:#fff;font-size:22px;font-weight:800;">🎓 Khảo Sát Khóa Học AI Thực Tế</h1>
    <p style="margin:8px 0 0;color:#c4b5fd;font-size:13px;">${new Date(s.timestamp).toLocaleString('vi-VN')}</p>
  </td></tr>
  <tr><td style="padding:28px 32px;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;margin-bottom:20px;">
      <tr><td style="padding:16px 20px;border-bottom:1px solid #f1f5f9;">
        <span style="font-size:11px;font-weight:700;color:#94a3b8;text-transform:uppercase;">Họ và Tên</span>
        <p style="margin:4px 0 0;font-size:18px;font-weight:800;color:#1e293b;">${s.fullName}</p>
      </td></tr>
      <tr><td style="padding:16px 20px;">
        <span style="font-size:11px;font-weight:700;color:#94a3b8;text-transform:uppercase;">Số Điện Thoại</span>
        <p style="margin:4px 0 0;font-size:16px;font-weight:700;color:#4f46e5;">${s.phoneNumber}</p>
      </td></tr>
    </table>
    <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:20px;">
      <tr>
        <td width="49%" style="background:#eef2ff;border-radius:10px;padding:14px;vertical-align:top;">
          <p style="margin:0 0 4px;font-size:11px;font-weight:700;color:#6366f1;text-transform:uppercase;">Trình độ Công nghệ</p>
          <p style="margin:0;font-size:14px;font-weight:700;color:#312e81;">${techLabel[String(s.techLevel)]||'Không rõ'}</p>
        </td>
        <td width="2%"></td>
        <td width="49%" style="background:#f0fdf4;border-radius:10px;padding:14px;vertical-align:top;">
          <p style="margin:0 0 4px;font-size:11px;font-weight:700;color:#16a34a;text-transform:uppercase;">Tiếng Anh</p>
          <p style="margin:0;font-size:14px;font-weight:700;color:#14532d;">${engLabel[s.englishDifficulty]||'Không rõ'}</p>
        </td>
      </tr>
    </table>
    <div style="margin-bottom:16px;">
      <p style="margin:0 0 6px;font-size:11px;font-weight:700;color:#64748b;text-transform:uppercase;">🤖 Công cụ AI</p>
      <ul style="margin:0;padding-left:20px;color:#475569;font-size:14px;line-height:1.8;">${toolsHtml}</ul>
    </div>
    <div style="margin-bottom:16px;">
      <p style="margin:0 0 6px;font-size:11px;font-weight:700;color:#64748b;text-transform:uppercase;">💻 Thiết bị</p>
      <ul style="margin:0;padding-left:20px;color:#475569;font-size:14px;line-height:1.8;">${devicesHtml}</ul>
    </div>
    <div style="margin-bottom:16px;">
      <p style="margin:0 0 6px;font-size:11px;font-weight:700;color:#64748b;text-transform:uppercase;">🔑 Tài khoản sẵn có</p>
      <ul style="margin:0;padding-left:20px;color:#475569;font-size:14px;line-height:1.8;">${accountsHtml}</ul>
    </div>
    <div style="background:#fefce8;border:1px solid #fef08a;border-radius:12px;padding:18px 20px;">
      <p style="margin:0 0 6px;font-size:11px;font-weight:700;color:#ca8a04;text-transform:uppercase;">💬 Kỳ vọng của học viên</p>
      <p style="margin:0;font-size:14px;color:#713f12;font-style:italic;line-height:1.7;">"${s.expectations||'Không điền'}"</p>
    </div>
  </td></tr>
  <tr><td style="background:#f8fafc;border-top:1px solid #e2e8f0;padding:16px 32px;text-align:center;">
    <p style="margin:0;font-size:11px;color:#94a3b8;">Email tự động • Khảo Sát AI Thực Tế • toaiking@gmail.com</p>
  </td></tr>
</table>
</td></tr>
</table>
</body></html>`;
}

async function sendEmail(survey: any): Promise<{ success: boolean; reason?: string }> {
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const to   = process.env.RECEIVER_EMAIL || user;
  if (!user || !pass) return { success: false, reason: 'Chưa cấu hình SMTP_USER/SMTP_PASS.' };
  try {
    const t = nodemailer.createTransport({ host:'smtp.gmail.com', port:465, secure:true, auth:{user,pass} });
    await t.sendMail({
      from: `"Khảo Sát AI Thực Tế" <${user}>`,
      to,
      subject: `🎓 [Đăng Ký Mới] ${survey.fullName} – ${survey.phoneNumber}`,
      html: buildHtml(survey),
    });
    return { success: true };
  } catch(e:any) {
    console.error('sendEmail error:', e.message);
    return { success: false, reason: e.message };
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Access-Control-Allow-Origin','*');
  res.setHeader('Access-Control-Allow-Methods','GET,POST,DELETE,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers','Content-Type');
  if (req.method==='OPTIONS') return res.status(200).end();

  const path = (req.url||'').split('?')[0];
  const segs = path.replace(/^\/api\//,'').split('/').filter(Boolean);
  const sub  = segs[1]||'';

  if (req.method==='GET'  && !sub) return res.json({ responses, smtpConfigured: !!(process.env.SMTP_USER&&process.env.SMTP_PASS) });
  if (req.method==='POST' && sub==='clear') { responses=[]; return res.json({success:true}); }
  if (req.method==='POST' && sub==='seed')  { const {seed}=req.body||{}; if(Array.isArray(seed)) responses=[...seed,...responses]; return res.json({success:true}); }
  if (req.method==='DELETE' && sub)         { responses=responses.filter(r=>r.id!==sub); return res.json({success:true}); }
  if (req.method==='POST' && !sub) {
    const survey = req.body;
    if (!survey?.fullName) return res.status(400).json({error:'Dữ liệu không hợp lệ.'});
    responses.unshift(survey);
    const emailResult = await sendEmail(survey);
    return res.json({ success:true, emailResult });
  }
  return res.status(404).json({error:'Not found'});
}
