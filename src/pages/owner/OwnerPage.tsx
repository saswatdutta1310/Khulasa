import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { OwnerDataControls } from '@/features/owner/OwnerDataControls';
import { OwnerSetupForm } from '@/features/owner/OwnerSetupForm';
import { OwnerStockManager } from '@/features/owner/OwnerStockManager';

export default function OwnerPage() {
  const { t } = useTranslation('owner');
  const [dataRevision, setDataRevision] = useState(0);

  return (
    <div className="w-full">
      <OwnerDataControls
        onDataChanged={() => setDataRevision((prev) => prev + 1)}
      />
      <Tabs defaultValue="setup" className="w-full">
        <div className="mx-auto w-full max-w-6xl px-4 pt-4 sm:px-6 lg:px-8">
          <TabsList>
            <TabsTrigger value="setup">
              {t('stockManager.tabSetup')}
            </TabsTrigger>
            <TabsTrigger value="stock">
              {t('stockManager.tabStock')}
            </TabsTrigger>
          </TabsList>
        </div>
        <TabsContent value="setup">
          <OwnerSetupForm key={`setup-${dataRevision}`} />
        </TabsContent>
        <TabsContent value="stock">
          <OwnerStockManager key={`stock-${dataRevision}`} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
