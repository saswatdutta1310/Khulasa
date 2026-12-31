import { useTranslation } from 'react-i18next';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { OwnerSetupForm } from '@/features/owner/OwnerSetupForm';
import { OwnerStockManager } from '@/features/owner/OwnerStockManager';

export default function OwnerPage() {
  const { t } = useTranslation('owner');

  return (
    <Tabs defaultValue="setup" className="w-full">
      <div className="mx-auto w-full max-w-6xl px-4 pt-4 sm:px-6 lg:px-8">
        <TabsList>
          <TabsTrigger value="setup">{t('stockManager.tabSetup')}</TabsTrigger>
          <TabsTrigger value="stock">{t('stockManager.tabStock')}</TabsTrigger>
        </TabsList>
      </div>
      <TabsContent value="setup">
        <OwnerSetupForm />
      </TabsContent>
      <TabsContent value="stock">
        <OwnerStockManager />
      </TabsContent>
    </Tabs>
  );
}
