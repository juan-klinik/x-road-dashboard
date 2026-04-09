import { CertOverview } from "@/components/certificates/CertOverview";
import { useCertificates } from "@/hooks/useCertificates";

export function CertificatesPage() {
  const { data, isLoading } = useCertificates();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Certificados</h1>
        <p className="text-sm text-muted-foreground">
          Estado de los certificados X-Road de cada clínica, ordenados por
          proximidad de vencimiento.
        </p>
      </div>

      <CertOverview certificates={data} isLoading={isLoading} />
    </div>
  );
}
