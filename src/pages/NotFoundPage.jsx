import { Link as RouterLink } from 'react-router-dom';
import { Button, Card, CardBody } from '@heroui/react';
import { Compass } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <Card shadow="none" className="max-w-md mx-auto border border-divider bg-content1 my-10">
      <CardBody className="p-8 text-center space-y-4">
        <Compass className="w-10 h-10 mx-auto text-primary" />
        <div className="space-y-1">
          <p className="font-mono-code text-xs font-semibold text-default-400">404</p>
          <h1 className="font-display text-2xl font-bold text-foreground">Page Not Found</h1>
          <p className="text-sm text-default-600">
            The shelf you are looking for does not exist or has moved.
          </p>
        </div>
        <div className="flex justify-center gap-3">
          <Button as={RouterLink} to="/" color="primary" radius="full">
            Go Home
          </Button>
          <Button as={RouterLink} to="/shop" variant="bordered" radius="full" className="border-divider">
            Browse Shop
          </Button>
        </div>
      </CardBody>
    </Card>
  );
}
