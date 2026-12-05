# Correos de la academia (español + inglés)

La academia manda dos correos: **confirmar la cuenta** al registrarse y
**recuperar la contraseña**. Supabase los envía con sus propias plantillas, así
que se pegan a mano en:

**Supabase → Authentication → Emails → Templates**

Cada correo va en los dos idiomas (primero español, luego inglés), porque
Supabase no sabe en qué idioma ve la academia cada alumno.

`{{ .ConfirmationURL }}` es el enlace que pone Supabase: no lo cambies.

---

## 1. Confirm signup (confirmar cuenta)

**Subject:**

```text
Confirma tu cuenta · Confirm your account
```

**Message body** (pestaña *Source*):

```html
<div style="font-family: Arial, Helvetica, sans-serif; max-width: 520px; margin: 0 auto; color: #0f172a; line-height: 1.5;">
  <h2 style="margin: 0 0 12px;">Confirma tu cuenta</h2>
  <p style="margin: 0 0 16px;">Gracias por registrarte. Toca el botón para confirmar tu correo y entrar a la academia.</p>
  <p style="margin: 0 0 24px;">
    <a href="{{ .ConfirmationURL }}" style="display: inline-block; background: #0f172a; color: #ffffff; text-decoration: none; padding: 10px 18px; border-radius: 8px; font-weight: bold;">Confirmar mi cuenta</a>
  </p>
  <p style="margin: 0 0 24px; font-size: 13px; color: #64748b;">Si tú no creaste esta cuenta, ignora este correo.</p>

  <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 24px 0;">

  <h2 style="margin: 0 0 12px;">Confirm your account</h2>
  <p style="margin: 0 0 16px;">Thanks for signing up. Tap the button to confirm your email and enter the academy.</p>
  <p style="margin: 0 0 24px;">
    <a href="{{ .ConfirmationURL }}" style="display: inline-block; background: #0f172a; color: #ffffff; text-decoration: none; padding: 10px 18px; border-radius: 8px; font-weight: bold;">Confirm my account</a>
  </p>
  <p style="margin: 0; font-size: 13px; color: #64748b;">If you didn't create this account, you can ignore this email.</p>
</div>
```

---

## 2. Reset password (recuperar contraseña)

**Subject:**

```text
Recupera tu contraseña · Reset your password
```

**Message body** (pestaña *Source*):

```html
<div style="font-family: Arial, Helvetica, sans-serif; max-width: 520px; margin: 0 auto; color: #0f172a; line-height: 1.5;">
  <h2 style="margin: 0 0 12px;">Recupera tu contraseña</h2>
  <p style="margin: 0 0 16px;">Pediste cambiar tu contraseña. Toca el botón y elige una nueva. Ábrelo en el mismo dispositivo donde lo pediste.</p>
  <p style="margin: 0 0 24px;">
    <a href="{{ .ConfirmationURL }}" style="display: inline-block; background: #0f172a; color: #ffffff; text-decoration: none; padding: 10px 18px; border-radius: 8px; font-weight: bold;">Elegir contraseña nueva</a>
  </p>
  <p style="margin: 0 0 24px; font-size: 13px; color: #64748b;">Si no lo pediste tú, ignora este correo: tu contraseña no cambia.</p>

  <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 24px 0;">

  <h2 style="margin: 0 0 12px;">Reset your password</h2>
  <p style="margin: 0 0 16px;">You asked to change your password. Tap the button and choose a new one. Open it on the same device where you requested it.</p>
  <p style="margin: 0 0 24px;">
    <a href="{{ .ConfirmationURL }}" style="display: inline-block; background: #0f172a; color: #ffffff; text-decoration: none; padding: 10px 18px; border-radius: 8px; font-weight: bold;">Choose a new password</a>
  </p>
  <p style="margin: 0; font-size: 13px; color: #64748b;">If you didn't request this, ignore this email: your password won't change.</p>
</div>
```

---

## Antes de abrir la academia a alumnos

El servicio de correo que trae Supabase es solo para pruebas: manda pocos
correos por hora y solo a los correos del equipo del proyecto. Para alumnos
reales configura un proveedor de correo (SMTP) en
**Supabase → Authentication → Emails → SMTP Settings**.
