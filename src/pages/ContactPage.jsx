import { useState } from 'react';
import { Button, Card, CardBody, Chip, Input, Select, SelectItem, Textarea } from '@heroui/react';
import { CheckCircle2, Clock, Mail, MapPin, Send } from 'lucide-react';
import { contactApi } from '../api/services';
import { useAuth } from '../context/AuthContext';
import { useUI } from '../context/UIContext';

const TOPICS = [
  { key: 'Order Support', label: 'Order Support' },
  { key: 'Product Question', label: 'Product Question' },
  { key: 'Team & Studio Orders', label: 'Team & Studio Orders' },
  { key: 'Returns & Warranty', label: 'Returns & Warranty' }
];

export default function ContactPage() {
  const { user } = useAuth();
  const { notify } = useUI();

  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [topic, setTopic] = useState('Order Support');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [ticket, setTicket] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const result = await contactApi.submit({
        name,
        email,
        subject: topic,
        message
      });
      setTicket(result);
      setMessage('');
      notify('Message received by our studio team.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-8 items-start">
      <div className="lg:col-span-5 space-y-6">
        <div className="space-y-3">
          <Chip size="sm" color="primary" variant="flat" className="font-semibold">
            Studio Support
          </Chip>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-foreground">
            Get in Touch
          </h1>
          <p className="text-sm sm:text-base text-default-600 leading-relaxed">
            Questions about sizing, keycap compatibility, order changes, or bulk desk kits? Send us
            a note directly.
          </p>
        </div>

        <Card shadow="none" className="border border-divider bg-content1">
          <CardBody className="p-5 space-y-4 text-sm">
            <div className="flex items-start gap-3">
              <Mail className="w-4 h-4 text-primary mt-0.5 shrink-0" />
              <div>
                <p className="font-semibold text-foreground">Email</p>
                <p className="text-default-600">hello@cornergoods.studio</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="w-4 h-4 text-primary mt-0.5 shrink-0" />
              <div>
                <p className="font-semibold text-foreground">Response Window</p>
                <p className="text-default-600">Mon–Fri, within 1 business day</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-primary mt-0.5 shrink-0" />
              <div>
                <p className="font-semibold text-foreground">Dispatch Studio</p>
                <p className="text-default-600">412 Alder St, Portland, OR</p>
              </div>
            </div>
          </CardBody>
        </Card>
      </div>

      <Card shadow="none" className="lg:col-span-7 border border-divider bg-content1">
        <CardBody className="p-6 sm:p-8">
          {ticket ? (
            <div className="py-8 text-center space-y-4">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-success-50 dark:bg-success-900/30 text-success">
                <CheckCircle2 className="w-6 h-6" />
              </span>
              <div className="space-y-1">
                <p className="font-mono-code text-xs uppercase tracking-widest text-primary font-semibold">
                  Ticket #{ticket.ticketId}
                </p>
                <h2 className="font-display text-2xl font-bold text-foreground">Message Sent</h2>
                <p className="text-sm text-default-600 max-w-md mx-auto">{ticket.message}</p>
              </div>
              <Button variant="flat" color="primary" radius="full" onPress={() => setTicket(null)}>
                Send another message
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Your Name"
                  labelPlacement="outside"
                  placeholder="Alex Morgan"
                  variant="bordered"
                  isRequired
                  value={name}
                  onValueChange={setName}
                />
                <Input
                  type="email"
                  label="Email Address"
                  labelPlacement="outside"
                  placeholder="alex@example.com"
                  variant="bordered"
                  isRequired
                  value={email}
                  onValueChange={setEmail}
                />
              </div>

              <Select
                label="Topic"
                labelPlacement="outside"
                variant="bordered"
                selectedKeys={[topic]}
                onSelectionChange={(keys) => setTopic(Array.from(keys)[0] || 'Order Support')}
              >
                {TOPICS.map((t) => (
                  <SelectItem key={t.key}>{t.label}</SelectItem>
                ))}
              </Select>

              <Textarea
                label="Message"
                labelPlacement="outside"
                placeholder="Tell us how we can help..."
                variant="bordered"
                minRows={4}
                isRequired
                value={message}
                onValueChange={setMessage}
              />

              {error && (
                <p role="alert" className="text-sm text-danger font-medium">
                  {error}
                </p>
              )}

              <Button
                type="submit"
                color="primary"
                size="lg"
                radius="full"
                isLoading={submitting}
                startContent={!submitting && <Send className="w-4 h-4" />}
                className="font-semibold px-8"
              >
                {submitting ? 'Sending...' : 'Send Message'}
              </Button>
            </form>
          )}
        </CardBody>
      </Card>
    </div>
  );
}
