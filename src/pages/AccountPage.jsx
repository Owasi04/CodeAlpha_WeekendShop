import { useEffect, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Avatar, Button, Card, CardBody, Chip, Divider, Input } from '@heroui/react';
import { LogOut, Package, Save, User as UserIcon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useUI } from '../context/UIContext';

export default function AccountPage() {
  const { user, isAuthenticated, updateProfile, refreshUser } = useAuth();
  const { openOrders, openSignOut, notify } = useUI();

  const [name, setName] = useState(user?.name || '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isAuthenticated) {
      refreshUser()
        .then((fresh) => {
          if (fresh?.name) setName(fresh.name);
        })
        .catch(() => {});
    }
  }, [isAuthenticated, refreshUser]);

  useEffect(() => {
    if (user?.name) setName(user.name);
  }, [user?.name]);

  if (!isAuthenticated) {
    return (
      <Card shadow="none" className="max-w-lg mx-auto border border-divider bg-content1 my-8">
        <CardBody className="p-8 text-center space-y-4">
          <UserIcon className="w-10 h-10 mx-auto text-primary" />
          <div className="space-y-1">
            <h1 className="font-display text-2xl font-bold text-foreground">Member Account</h1>
            <p className="text-sm text-default-600">
              Sign in to manage your profile, view saved orders, or update your studio preferences.
            </p>
          </div>
          <div className="flex justify-center gap-3">
            <Button as={RouterLink} to="/login?next=/account" color="primary" radius="full">
              Log in
            </Button>
            <Button as={RouterLink} to="/register?next=/account" variant="bordered" radius="full">
              Register
            </Button>
          </div>
        </CardBody>
      </Card>
    );
  }

  async function handleSaveProfile(e) {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await updateProfile({ name });
      notify('Profile updated.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-8 pb-8">
      <div className="border-b border-divider pb-5">
        <p className="text-xs uppercase tracking-widest font-semibold text-primary">Profile</p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-foreground mt-1">
          Account &amp; Preferences
        </h1>
      </div>

      <Card shadow="none" className="border border-divider bg-content1">
        <CardBody className="p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <Avatar
                name={user.name}
                size="lg"
                className="bg-primary text-primary-foreground text-lg font-bold"
              />
              <div>
                <h2 className="font-display text-xl font-bold text-foreground">{user.name}</h2>
                <p className="text-sm text-default-500">{user.email}</p>
              </div>
            </div>

            <Chip color="primary" variant="flat" size="sm">
              Verified Member
            </Chip>
          </div>

          <Divider className="bg-divider" />

          <form onSubmit={handleSaveProfile} className="space-y-4 max-w-md">
            <Input
              label="Display Name"
              labelPlacement="outside"
              variant="bordered"
              value={name}
              onValueChange={setName}
              isRequired
            />

            <Input
              label="Email Address"
              labelPlacement="outside"
              variant="bordered"
              value={user.email}
              isReadOnly
              description="Email is tied to your order history and cannot be changed here."
            />

            {error && (
              <p role="alert" className="text-sm text-danger">
                {error}
              </p>
            )}

            <Button
              type="submit"
              color="primary"
              radius="full"
              isLoading={saving}
              startContent={!saving && <Save className="w-4 h-4" />}
            >
              Save Changes
            </Button>
          </form>
        </CardBody>
      </Card>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Card shadow="none" className="border border-divider bg-content1">
          <CardBody className="p-5 flex flex-row items-center justify-between gap-4">
            <div>
              <h3 className="font-semibold text-foreground">Quick Orders</h3>
              <p className="text-xs text-default-500">Preview, reorder, or cancel active orders</p>
            </div>
            <Button
              color="primary"
              variant="flat"
              radius="full"
              startContent={<Package className="w-4 h-4" />}
              onPress={openOrders}
            >
              Open Orders
            </Button>
          </CardBody>
        </Card>

        <Card shadow="none" className="border border-divider bg-content1">
          <CardBody className="p-5 flex flex-row items-center justify-between gap-4">
            <div>
              <h3 className="font-semibold text-foreground">Session</h3>
              <p className="text-xs text-default-500">Sign out safely on shared devices</p>
            </div>
            <Button
              color="danger"
              variant="flat"
              radius="full"
              startContent={<LogOut className="w-4 h-4" />}
              onPress={openSignOut}
            >
              Sign Out
            </Button>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
