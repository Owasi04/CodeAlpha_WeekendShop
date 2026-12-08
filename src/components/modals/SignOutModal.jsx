import { useState } from 'react';
import {
  Avatar,
  Button,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader
} from '@heroui/react';
import { LogOut, ShoppingBag } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useUI } from '../../context/UIContext';

export default function SignOutModal() {
  const { user, signOut } = useAuth();
  const { cartCount } = useCart();
  const { isSignOutOpen, closeSignOut, notify } = useUI();
  const [signingOut, setSigningOut] = useState(false);

  async function handleConfirmSignOut() {
    setSigningOut(true);
    try {
      await signOut();
      closeSignOut();
      notify('You have been signed out.');
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <Modal
      isOpen={isSignOutOpen}
      onOpenChange={(open) => {
        if (!open && !signingOut) closeSignOut();
      }}
      backdrop="blur"
      size="sm"
      placement="center"
    >
      <ModalContent>
        {(onClose) => (
          <>
            <ModalHeader className="flex items-center gap-2.5 pb-2">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-danger-50 dark:bg-danger-900/30 text-danger">
                <LogOut className="w-4 h-4" />
              </span>
              <div>
                <h2 className="text-lg font-display font-bold leading-tight">Sign out?</h2>
                <p className="text-xs text-default-500 font-normal">
                  End your active studio session
                </p>
              </div>
            </ModalHeader>

            <ModalBody className="py-3 space-y-3">
              {user && (
                <div className="flex items-center gap-3 p-3 rounded-xl bg-content2 border border-divider">
                  <Avatar
                    name={user.name}
                    size="sm"
                    className="bg-primary text-primary-foreground shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-foreground truncate">{user.name}</p>
                    <p className="text-xs text-default-500 truncate">{user.email}</p>
                  </div>
                </div>
              )}

              <p className="text-sm text-default-600 leading-relaxed">
                You can sign back in anytime to view your order history or place new orders.
              </p>

              {cartCount > 0 && (
                <div className="flex items-center gap-2 text-xs text-default-600 bg-content2/70 px-3 py-2 rounded-lg border border-divider">
                  <ShoppingBag className="w-3.5 h-3.5 text-primary shrink-0" />
                  <span>
                    Your {cartCount} {cartCount === 1 ? 'item' : 'items'} in the cart will stay
                    saved on this device.
                  </span>
                </div>
              )}
            </ModalBody>

            <ModalFooter className="pt-2">
              <Button variant="flat" onPress={onClose} isDisabled={signingOut}>
                Stay signed in
              </Button>
              <Button
                color="danger"
                onPress={handleConfirmSignOut}
                isLoading={signingOut}
                startContent={!signingOut && <LogOut className="w-4 h-4" />}
              >
                Sign out
              </Button>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  );
}
