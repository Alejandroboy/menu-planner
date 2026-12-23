import { createFileRoute } from '@tanstack/react-router';
import { FormMenuPlan } from '@/components/form-menu-plan';
import { MutationType } from '@/api/types';
import { BackLink, Card, Page, PageHeader } from '@/components/ui';
import { RequireAuth } from '@/components/require-auth';

export const Route = createFileRoute('/menu-plans/new')({
  component: MenuPlansNewPage,
});

function MenuPlansNewPage() {
  return (
    <RequireAuth>
    <Page>
      <BackLink to="/menu-plans">К планам</BackLink>
      <PageHeader
        title="Новый план"
        description="Задайте название, дату и размер группы. Порции блюд возьмутся из плана, а не из рецепта."
      />
      <Card className="max-w-2xl">
        <FormMenuPlan type={MutationType.CREATE} />
      </Card>
    </Page>
    </RequireAuth>
  );
}
