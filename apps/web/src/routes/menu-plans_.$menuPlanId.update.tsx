import { createFileRoute } from '@tanstack/react-router';
import { useMenuPlan } from '@/api/use-menu-plan.hook';
import { FormMenuPlan } from '@/components/form-menu-plan';
import { MutationType } from '@/api/types';
import { BackLink, Card, Page, PageHeader, StatusMessage } from '@/components/ui';
import { RequireAuth } from '@/components/require-auth';

export const Route = createFileRoute('/menu-plans_/$menuPlanId/update')({
  component: MenuPlanUpdatePage,
});

function MenuPlanUpdatePage() {
  const { menuPlanId } = Route.useParams();

  const { data, isLoading, error } = useMenuPlan(Number(menuPlanId));
  if (isLoading) {
    return <StatusMessage title="Загружаем план…" />;
  }

  if (error) {
    return <StatusMessage title="Не удалось загрузить план" description={error.message} />;
  }
  return (
    <RequireAuth>
    <Page>
      <BackLink to="/menu-plans/$menuPlanId" params={{ menuPlanId }}>
        К плану
      </BackLink>
      <PageHeader title="Изменить план" description={data.name} />
      <Card className="max-w-2xl">
        <FormMenuPlan
          type={MutationType.UPDATE}
          name={data.name}
          date={data.date}
          defaultServings={data.defaultServings ?? 1}
          menuPlanId={Number(menuPlanId)}
        />
      </Card>
    </Page>
    </RequireAuth>
  );
}
