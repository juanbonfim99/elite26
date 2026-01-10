import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Calendar, Link as LinkIcon } from 'lucide-react'

export function GoogleCalendarSettings() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-primary/10 p-3">
            <Calendar className="h-6 w-6 text-primary" />
          </div>
          <div>
            <CardTitle>Integração com Google Calendar</CardTitle>
            <CardDescription>
              Sincronize suas calls automaticamente com seu calendário
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="rounded-lg border-2 border-dashed border-muted p-12 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-muted">
            <LinkIcon className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="mt-4 text-lg font-semibold">Em Desenvolvimento</h3>
          <p className="mt-2 text-sm text-muted-foreground max-w-md mx-auto">
            A integração com Google Calendar estará disponível em breve. 
            Você poderá conectar sua conta e sincronizar automaticamente suas calls.
          </p>
          <Button disabled className="mt-6">
            Conectar Google Calendar
          </Button>
        </div>

        <div className="space-y-3">
          <h4 className="font-medium">O que você poderá fazer:</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li className="flex items-start gap-2">
              <span className="mt-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-primary/10 text-xs font-medium text-primary">
                1
              </span>
              <span>Conectar sua conta do Google de forma segura via OAuth</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-primary/10 text-xs font-medium text-primary">
                2
              </span>
              <span>Suas calls serão criadas automaticamente no Google Calendar</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-primary/10 text-xs font-medium text-primary">
                3
              </span>
              <span>O sistema verificará sua disponibilidade em tempo real</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-primary/10 text-xs font-medium text-primary">
                4
              </span>
              <span>Cancelamentos e remarcações serão sincronizados automaticamente</span>
            </li>
          </ul>
        </div>
      </CardContent>
    </Card>
  )
}
