import type * as React from "react"

interface DevisEmailTemplateProps {
  clientName: string
  devisId: number
  companyName?: string
}

export const DevisEmailTemplate: React.FC<Readonly<DevisEmailTemplateProps>> = ({
  clientName,
  devisId,
  companyName = "Taureau Création", // Updated default company name
}) => (
  <div style={{ fontFamily: "Arial, sans-serif", maxWidth: "600px", margin: "0 auto", padding: "20px" }}>
    <div style={{ textAlign: "center", marginBottom: "30px" }}>
      <h1 style={{ color: "#dc2626", fontSize: "24px", marginBottom: "10px" }}>{companyName}</h1>
      <p style={{ color: "#6b7280", fontSize: "16px" }}>Votre devis personnalisé</p>
    </div>

    <div style={{ backgroundColor: "#f9fafb", padding: "20px", borderRadius: "8px", marginBottom: "20px" }}>
      <h2 style={{ color: "#111827", fontSize: "20px", marginBottom: "15px" }}>Bonjour {clientName},</h2>

      <p style={{ color: "#374151", fontSize: "16px", lineHeight: "1.6", marginBottom: "15px" }}>
        Nous avons le plaisir de vous transmettre votre devis <strong>#{devisId}</strong> en pièce jointe.
      </p>

      <p style={{ color: "#374151", fontSize: "16px", lineHeight: "1.6", marginBottom: "15px" }}>
        Ce devis a été préparé spécialement selon vos besoins et reste valable pendant 30 jours à compter de la date
        d'émission.
      </p>

      <p style={{ color: "#374151", fontSize: "16px", lineHeight: "1.6", marginBottom: "15px" }}>
        N'hésitez pas à nous contacter si vous avez des questions ou si vous souhaitez discuter des détails de votre
        projet.
      </p>
    </div>

    <div style={{ backgroundColor: "#fef2f2", padding: "15px", borderRadius: "8px", marginBottom: "20px" }}>
      <p style={{ color: "#dc2626", fontSize: "14px", margin: "0", fontWeight: "bold" }}>
        📎 Votre devis est joint à cet email au format PDF
      </p>
    </div>

    <div style={{ borderTop: "1px solid #e5e7eb", paddingTop: "20px", textAlign: "center" }}>
      <p style={{ color: "#6b7280", fontSize: "14px", marginBottom: "10px" }}>
        Cordialement,
        <br />
        L'équipe {companyName}
      </p>

      <div style={{ marginTop: "20px" }}>
        <p style={{ color: "#9ca3af", fontSize: "12px", margin: "0" }}>
          Cet email a été envoyé automatiquement. Merci de ne pas répondre directement à cet email.
        </p>
      </div>
    </div>
  </div>
)
