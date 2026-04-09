import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AlertRuleForm } from "@/components/alerts/AlertRuleForm";
import { AlertRulesTable } from "@/components/alerts/AlertRulesTable";
import { useAlertRules } from "@/hooks/useAlertRules";
import { useAuth } from "@/hooks/useAuth";
import { formatDateTime } from "@/lib/formatters";

export function SettingsPage() {
  const rules = useAlertRules();
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Configuración</h1>
        <p className="text-sm text-muted-foreground">
          Administración de reglas de alerta y datos de la cuenta.
        </p>
      </div>

      <Tabs defaultValue="rules">
        <TabsList>
          <TabsTrigger value="rules">Reglas de alertas</TabsTrigger>
          <TabsTrigger value="account">Mi cuenta</TabsTrigger>
        </TabsList>

        <TabsContent value="rules" className="space-y-6">
          <p className="text-xs text-muted-foreground">
            El backend solo expone <code>GET</code> y <code>POST</code> para reglas;
            la edición o el borrado debe hacerse desde la base de datos hasta que
            se exponga la API correspondiente.
          </p>
          <AlertRulesTable rules={rules.data} isLoading={rules.isLoading} />
          <AlertRuleForm />
        </TabsContent>

        <TabsContent value="account">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Datos de la cuenta</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <Row label="Nombre" value={user?.full_name ?? "—"} />
              <Row label="Email" value={user?.email ?? "—"} />
              <Row label="Rol" value={user?.role ?? "—"} />
              <Row
                label="Activo"
                value={user?.is_active ? "Sí" : "No"}
              />
              <Row
                label="Creado"
                value={user?.created_at ? formatDateTime(user.created_at) : "—"}
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-3">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}
