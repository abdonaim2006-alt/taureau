import { type NextRequest, NextResponse } from "next/server"
import { Resend } from "resend"
import { createClient } from "@supabase/supabase-js"

const resend = new Resend(process.env.RESEND_API_KEY)

// Use service role key for admin operations
const supabaseAdmin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
})

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const devisId = formData.get("devisId") as string
    const pdfFile = formData.get("pdfFile") as File
    // const customMessage = formData.get("customMessage") as string // Removed

    if (!devisId || !pdfFile) {
      return NextResponse.json({ error: "Devis ID et fichier PDF requis" }, { status: 400 })
    }

    // Get devis information
    const { data: devis, error: devisError } = await supabaseAdmin
      .from("devis")
      .select(`
      *,
      produits (nom)
    `)
      .eq("id", devisId)
      .single()

    if (devisError || !devis) {
      return NextResponse.json({ error: "Devis non trouvé" }, { status: 404 })
    }

    // Get client email and name
    let clientEmail: string
    let clientName: string

    if (devis.user_id) {
      // Connected user - get from profiles
      const { data: profile, error: profileError } = await supabaseAdmin
        .from("profiles")
        .select("email, nom")
        .eq("id", devis.user_id)
        .single()

      if (profileError || !profile) {
        return NextResponse.json({ error: "Profil client non trouvé" }, { status: 404 })
      }

      clientEmail = profile.email
      clientName = profile.nom || "Client"
    } else {
      // Guest user - get from devis
      if (!devis.email) {
        return NextResponse.json({ error: "Email client non disponible" }, { status: 400 })
      }

      clientEmail = devis.email
      clientName = devis.nom || "Client"
    }

    // Convert file to buffer for attachment
    const pdfBuffer = await pdfFile.arrayBuffer()
    const pdfBase64 = Buffer.from(pdfBuffer).toString("base64")

    // Send email with Resend - using HTML instead of React component
    const { data, error } = await resend.emails.send({
      from: "Taureau Création <devis@taureaucreation.com>",
      to: [clientEmail],
      subject: `Votre devis #${devisId} - Taureau Création`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #dc2626; font-size: 24px; margin-bottom: 10px;">Taureau Création</h1>
            <p style="color: #6b7280; font-size: 16px;">Votre devis personnalisé</p>
          </div>

          <div style="background-color: #f9fafb; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
            <h2 style="color: #111827; font-size: 20px; margin-bottom: 15px;">Bonjour ${clientName},</h2>

            <p style="color: #374151; font-size: 16px; line-height: 1.6; margin-bottom: 15px;">
              Nous avons le plaisir de vous transmettre votre devis <strong>#${devisId}</strong> en pièce jointe.
            </p>

            <p style="color: #374151; font-size: 16px; line-height: 1.6; margin-bottom: 15px;">
              Ce devis a été préparé spécialement selon vos besoins et reste valable pendant 30 jours à compter de la date
              d'émission.
            </p>

            <p style="color: #374151; font-size: 16px; line-height: 1.6; margin-bottom: 15px;">
              N'hésitez pas à nous contacter si vous avez des questions ou si vous souhaitez discuter des détails de votre
              projet.
            </p>
            
            {/* Removed customMessage paragraph */}
          </div>

          <div style="background-color: #fef2f2; padding: 15px; border-radius: 8px; margin-bottom: 20px;">
            <p style="color: #dc2626; font-size: 14px; margin: 0; font-weight: bold;">
              📎 Votre devis est joint à cet email au format PDF
            </p>
          </div>

          <div style="border-top: 1px solid #e5e7eb; padding-top: 20px; text-align: center;">
            <p style="color: #6b7280; font-size: 14px; margin-bottom: 10px;">
              Cordialement,
              <br />
              L'équipe Taureau Création
            </p>

            {/* Removed the "do not reply" paragraph from here */}
          </div>
        </div>
      `,
      attachments: [
        {
          filename: `devis-${devisId}.pdf`,
          content: pdfBase64,
        },
      ],
    })

    if (error) {
      console.error("Resend error:", error)
      return NextResponse.json({ error: "Erreur lors de l'envoi de l'email" }, { status: 500 })
    }

    // Update devis to mark as sent
    await supabaseAdmin
      .from("devis")
      .update({
        statut: "Envoyé",
        updated_at: new Date().toISOString(),
      })
      .eq("id", devisId)

    return NextResponse.json({
      success: true,
      message: `Email envoyé avec succès à ${clientEmail}`,
      emailId: data?.id,
    })
  } catch (error) {
    console.error("Error sending email:", error)
    return NextResponse.json({ error: "Erreur interne du serveur" }, { status: 500 })
  }
}
