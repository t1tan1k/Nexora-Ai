# Nexora AI: жаңы Supabase долбоорун жана почта кодун орнотуу

Бардыгы Supabase Dashboard'то жасалат: https://supabase.com/dashboard → өз долбооруңуз.

## 1. Таблицаларды түзүү (бир жолу)

1. **SQL Editor** → **New query**.
2. [setup.sql](setup.sql) файлынын бардык текстин көчүрүп коюп, **Run** басыңыз.
3. «Success. No rows returned» чыкса, даяр.

## 2. Почта кызматы (SMTP)

Supabase'тин өзүнүн почтасы кодду долбоордун командасынын мүчөлөрүнө гана жөнөтөт.
Башка адамдарга кат жетиши үчүн өз почта кызматыңыз керек.

**Resend:** `onboarding@resend.dev` дарегинен кат **сиздин Resend аккаунтуңуздун почтасына гана** барат.
Бардык адамдарга жөнөтүү үчүн Resend'те өз доменди ырастоо керек (Domains → Add domain, DNS жазуулары).
Домен жок болсо, төмөнкү Gmail вариантын колдонуңуз.

**Authentication → Emails → SMTP Settings → Enable custom SMTP:**

| Талаа | Resend (домен менен) | Gmail (домен жок) |
|---|---|---|
| Sender email | `noreply@сиздин-домен.com` | сиздин Gmail дарегиңиз |
| Sender name | `Nexora AI` | `Nexora AI` |
| Host | `smtp.resend.com` | `smtp.gmail.com` |
| Port | `465` | `465` |
| Username | `resend` | сиздин Gmail дарегиңиз |
| Password | Resend API ачкычы (`re_…`) | Google'дун «App password»у (16 тамга) |

Gmail үчүн App password: https://myaccount.google.com/apppasswords
(адегенде Google аккаунтта эки баскычтуу текшерүү күйгүзүлгөн болушу керек).

Андан кийин **Authentication → Rate Limits** бөлүмүндө «Rate limit for sending emails» санын 30 же андан көп кылыңыз.

## 3. Кат шаблондору (код көрүнүшү үчүн)

**Authentication → Emails → Templates.** Ар бир шаблондун ичине `{{ .Token }}` кошуңуз:

**Confirm signup**
```html
<h2>Nexora AI</h2>
<p>Катталууну ырастоо коду / Код подтверждения:</p>
<p style="font-size:28px;font-weight:bold;letter-spacing:6px">{{ .Token }}</p>
<p>Же шилтемени басыңыз: <a href="{{ .ConfirmationURL }}">ырастоо</a></p>
```

**Reset password**
```html
<h2>Nexora AI</h2>
<p>Сырсөздү калыбына келтирүү коду / Код для сброса пароля:</p>
<p style="font-size:28px;font-weight:bold;letter-spacing:6px">{{ .Token }}</p>
<p>Же шилтемени басыңыз: <a href="{{ .ConfirmationURL }}">жаңы сырсөз коюу</a></p>
```

**Magic link** жана **Change email address** шаблондоруна да ушундай эле `{{ .Token }}` кошуңуз.

## 4. Сайттын дареги

**Authentication → URL Configuration:**
- Site URL: `https://nexora-ai-zeta-livid.vercel.app`
- Redirect URLs: `https://nexora-ai-zeta-livid.vercel.app/**` жана `http://localhost:5173/**`

## 5. Vercel

Project → Settings → Environment Variables (Production жана Preview):
- `GEMINI_API_KEY` = Gemini ачкычы (милдеттүү)
- `VITE_SUPABASE_URL` жана `VITE_SUPABASE_PUBLISHABLE_KEY` — милдеттүү эмес: сиздин Supabase долбооруңуз кодго (`src/lib/supabase.js`) жазылып коюлган. Башка долбоорго өтсөңүз гана коюңуз (URL аягында `/rest/v1/` жок).

Андан кийин **Deployments → ⋯ → Redeploy**.

## 6. Өзүңүздү админ кылуу

Сайтта катталгандан кийин SQL Editor'до:
```sql
update public.profiles set is_admin = true where email = 'сиздин@почта.com';
```

## Текшерүү

Сайтта жаңы почта менен катталыңыз. Кат 1 мүнөттүн ичинде келиши керек (Spam папкасын да караңыз).
Кат келбесе: **Authentication → Logs** же **Logs → Auth** бөлүмүндө «error sending» деген катаны караңыз.
